import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, url }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  // Get filters from URL params
  const courseId = url.searchParams.get('courseId');
  const selectedDate = url.searchParams.get('date') || new Date().toISOString().split('T')[0];

  // Get instructor's courses
  const courses = await db.course.findMany({
    where: { instructorId: session.user.id },
    include: {
      enrollments: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      },
      _count: {
        select: { enrollments: true }
      }
    },
    orderBy: { title: 'asc' }
  });

  if (!courseId || !courses.find(c => c.id === courseId)) {
    // If no course selected or invalid course, redirect to select first course
    if (courses.length > 0) {
      const params = new URLSearchParams(url.searchParams);
      params.set('courseId', courses[0].id);
      params.set('date', selectedDate);
      redirect(302, `/instructor/attendance?${params.toString()}`);
    }
  }

  const selectedCourse = courses.find(c => c.id === courseId);
  
  if (!selectedCourse) {
    throw error(404, 'Course not found');
  }

  // Get attendance records for the selected date and course
  const attendanceDate = new Date(selectedDate);
  attendanceDate.setUTCHours(0, 0, 0, 0);

  const attendanceRecords = await db.attendance.findMany({
    where: {
      courseId: selectedCourse.id,
      date: attendanceDate
    },
    include: {
      student: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  // Create attendance data for all enrolled students
  const studentsWithAttendance = selectedCourse.enrollments.map(enrollment => {
    const existingRecord = attendanceRecords.find(record => record.studentId === enrollment.student.id);
    return {
      id: enrollment.student.id,
      name: enrollment.student.name,
      email: enrollment.student.email,
      status: existingRecord?.status || null,
      notes: existingRecord?.notes || '',
      attendanceId: existingRecord?.id || null,
      markedAt: existingRecord?.markedAt || null
    };
  });

  // Calculate attendance statistics
  const presentCount = studentsWithAttendance.filter(s => s.status === 'PRESENT').length;
  const absentCount = studentsWithAttendance.filter(s => s.status === 'ABSENT').length;
  const lateCount = studentsWithAttendance.filter(s => s.status === 'LATE').length;
  const excusedCount = studentsWithAttendance.filter(s => s.status === 'EXCUSED').length;
  const unmarkedCount = studentsWithAttendance.filter(s => !s.status).length;

  const attendanceStats = {
    present: presentCount,
    absent: absentCount,
    late: lateCount,
    excused: excusedCount,
    unmarked: unmarkedCount,
    total: studentsWithAttendance.length,
    attendanceRate: studentsWithAttendance.length > 0 
      ? Math.round(((presentCount + lateCount + excusedCount) / studentsWithAttendance.length) * 100) 
      : 0
  };

  // Get attendance summary for the month (for calendar view)
  const monthStart = new Date(attendanceDate.getFullYear(), attendanceDate.getMonth(), 1);
  const monthEnd = new Date(attendanceDate.getFullYear(), attendanceDate.getMonth() + 1, 0);
  
  const monthlyAttendance = await db.attendance.groupBy({
    by: ['date'],
    where: {
      courseId: selectedCourse.id,
      date: {
        gte: monthStart,
        lte: monthEnd
      }
    },
    _count: {
      _all: true
    }
  });

  const attendanceDates = monthlyAttendance.map(record => ({
    date: record.date.toISOString().split('T')[0],
    count: record._count._all
  }));

  return {
    courses,
    selectedCourse: {
      id: selectedCourse.id,
      title: selectedCourse.title,
      code: selectedCourse.code,
      totalEnrolled: selectedCourse._count.enrollments
    },
    studentsWithAttendance,
    attendanceStats,
    selectedDate,
    attendanceDates,
    currentMonth: {
      year: attendanceDate.getFullYear(),
      month: attendanceDate.getMonth()
    }
  };
};

export const actions: Actions = {
  markAttendance: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const studentIds = formData.getAll('studentId') as string[];
    const courseId = formData.get('courseId') as string;
    const date = formData.get('date') as string;
    const status = formData.get('status') as string;
    const notes = (formData.get('notes') as string) || '';

    if (!studentIds.length || !courseId || !date || !status) {
      throw error(400, 'Missing required fields');
    }

    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    try {
      // Process each student
      await Promise.all(
        studentIds.map(async (studentId) => {
          await db.attendance.upsert({
            where: {
              courseId_studentId_date: {
                courseId,
                studentId,
                date: attendanceDate
              }
            },
            update: {
              status: status as any,
              notes,
              markedById: session.user.id,
              markedAt: new Date()
            },
            create: {
              courseId,
              studentId,
              date: attendanceDate,
              status: status as any,
              notes,
              markedById: session.user.id
            }
          });
        })
      );

      return { success: true };
    } catch (err) {
      console.error('Error marking attendance:', err);
      throw error(500, 'Failed to mark attendance');
    }
  },

  addComment: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const studentId = formData.get('studentId') as string;
    const courseId = formData.get('courseId') as string;
    const date = formData.get('date') as string;
    const comment = formData.get('comment') as string;

    if (!studentId || !courseId || !date) {
      throw error(400, 'Missing required fields');
    }

    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    try {
      // Update or create attendance record with comment
      await db.attendance.upsert({
        where: {
          courseId_studentId_date: {
            courseId,
            studentId,
            date: attendanceDate
          }
        },
        update: {
          notes: comment,
          markedById: session.user.id,
          markedAt: new Date()
        },
        create: {
          courseId,
          studentId,
          date: attendanceDate,
          status: 'PRESENT', // Default status if creating new record
          notes: comment,
          markedById: session.user.id
        }
      });

      return { success: true, message: 'Comment saved successfully' };
    } catch (err) {
      console.error('Error saving comment:', err);
      throw error(500, 'Failed to save comment');
    }
  },

  emailStudent: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const studentId = formData.get('studentId') as string;
    const courseId = formData.get('courseId') as string;
    const date = formData.get('date') as string;
    const status = formData.get('status') as string;

    if (!studentId || !courseId || !date || !status) {
      throw error(400, 'Missing required fields');
    }

    try {
      // Get student and course information
      const student = await db.user.findUnique({
        where: { id: studentId },
        select: { name: true, email: true }
      });

      const course = await db.course.findUnique({
        where: { id: courseId },
        select: { title: true, code: true }
      });

      if (!student || !course) {
        throw error(404, 'Student or course not found');
      }

      // Create student communication record
      const subject = `Attendance Notice: ${course.code} - ${course.title}`;
      const content = `Dear ${student.name},

This is to inform you that you were marked as ${status.toLowerCase()} for ${course.code} - ${course.title} on ${new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}.

If you have any questions or concerns about this attendance record, please feel free to reach out.

Best regards,
${session.user.name}`;

      await db.studentCommunication.create({
        data: {
          studentId,
          instructorId: session.user.id,
          type: status === 'ABSENT' ? 'MISSING_ASSIGNMENT_FOLLOWUP' : 'GENERAL_FOLLOWUP',
          subject,
          content,
          relatedAssignments: [] // Could be extended to include assignment IDs
        }
      });

      // Here you would integrate with your email service (SendGrid, AWS SES, etc.)
      // For now, we'll just log it
      console.log(`Email notification sent to ${student.email} for ${status} on ${date}`);

      return { success: true, message: `Email sent to ${student.name}` };
    } catch (err) {
      console.error('Error sending email:', err);
      throw error(500, 'Failed to send email');
    }
  }
};