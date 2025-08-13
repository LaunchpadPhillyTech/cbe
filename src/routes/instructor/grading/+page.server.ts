import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load = async ({ locals, url }: Parameters<PageServerLoad>[0]) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  // Get filter parameters from URL
  const courseFilter = url.searchParams.get('course') || '';
  const statusFilter = url.searchParams.get('status') || '';
  const assignmentFilter = url.searchParams.get('assignment') || '';

  // Build filter conditions
  const whereConditions: any = {
    assignment: {
      createdById: session.user.id, // Only show submissions for this instructor's assignments
    }
  };

  if (courseFilter) {
    whereConditions.assignment.courseId = courseFilter;
  }

  if (assignmentFilter) {
    whereConditions.assignmentId = assignmentFilter;
  }

  if (statusFilter) {
    whereConditions.status = statusFilter;
  }

  // Get submissions needing attention
  const submissions = await db.submission.findMany({
    where: whereConditions,
    include: {
      student: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      },
      assignment: {
        include: {
          course: {
            select: {
              id: true,
              title: true,
              code: true,
            }
          },
          skill: {
            select: {
              code: true,
              title: true,
              level: true,
            }
          }
        }
      }
    },
    orderBy: [
      { status: 'asc' }, // SUBMITTED submissions first
      { submittedAt: 'asc' }, // Oldest first within each status
    ]
  });

  // Get instructor's courses for filtering
  const courses = await db.course.findMany({
    where: {
      instructorId: session.user.id,
      isActive: true,
    },
    select: {
      id: true,
      title: true,
      code: true,
    },
    orderBy: {
      code: 'asc',
    }
  });

  // Get instructor's assignments for filtering
  const assignments = await db.assignment.findMany({
    where: {
      createdById: session.user.id,
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      course: {
        select: {
          code: true,
        }
      }
    },
    orderBy: {
      createdAt: 'desc',
    }
  });

  // Calculate summary statistics
  const submissionStats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status === 'SUBMITTED').length,
    graded: submissions.filter(s => s.status === 'GRADED').length,
    returned: submissions.filter(s => s.status === 'RETURNED').length,
    draft: submissions.filter(s => s.status === 'DRAFT').length,
  };

  // Recent activity - submissions from last 7 days
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const recentSubmissions = submissions.filter(s => 
    s.submittedAt && new Date(s.submittedAt) >= oneWeekAgo
  ).length;

  const overallStats = {
    ...submissionStats,
    recentSubmissions,
    avgGradingTime: null, // TODO: Calculate average time from submission to grading
  };

  // Get students with missing assignments for follow-up
  const now = new Date();
  
  // Find overdue assignments (past due date)
  const overdueAssignments = await db.assignment.findMany({
    where: {
      createdById: session.user.id,
      isPublished: true,
      dueDate: {
        lt: now, // Past due date
      }
    },
    include: {
      course: {
        include: {
          enrollments: {
            include: {
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                }
              }
            }
          }
        }
      },
      submissions: {
        select: {
          studentId: true,
          status: true,
          submittedAt: true,
        }
      },
      skill: {
        select: {
          code: true,
          title: true,
          level: true,
        }
      }
    },
    orderBy: {
      dueDate: 'desc',
    }
  });

  // Build missing assignments data grouped by student
  const studentsWithMissingWork = new Map();

  overdueAssignments.forEach(assignment => {
    // Get all students who should have submitted
    const targetStudents = assignment.targetingMode === 'ALL_ENROLLED' 
      ? assignment.course.enrollments.map(e => e.student)
      : []; // TODO: Add specific targeting support

    targetStudents.forEach(student => {
      // Check if student has submitted
      const hasSubmitted = assignment.submissions.some(sub => 
        sub.studentId === student.id && sub.submittedAt
      );

      if (!hasSubmitted) {
        // Calculate days overdue
        const daysOverdue = Math.floor((now.getTime() - new Date(assignment.dueDate!).getTime()) / (1000 * 60 * 60 * 24));

        // Initialize student entry if not exists
        if (!studentsWithMissingWork.has(student.id)) {
          studentsWithMissingWork.set(student.id, {
            student,
            missingAssignments: [],
            totalMissing: 0,
            oldestOverdue: 0,
            courses: new Set(),
          });
        }

        const studentData = studentsWithMissingWork.get(student.id);
        studentData.missingAssignments.push({
          id: assignment.id,
          title: assignment.title,
          courseCode: assignment.course.code,
          courseTitle: assignment.course.title,
          dueDate: assignment.dueDate,
          daysOverdue,
          skill: assignment.skill,
        });
        studentData.totalMissing++;
        studentData.oldestOverdue = Math.max(studentData.oldestOverdue, daysOverdue);
        studentData.courses.add(assignment.course.code);
      }
    });
  });

  // Convert Map to Array and add recent communications and attendance data
  const studentsWithMissingWorkArray = [];
  for (const [studentId, studentData] of studentsWithMissingWork) {
    // Get recent communications to this student
    const recentCommunications = await db.studentCommunication.findMany({
      where: {
        studentId,
        instructorId: session.user.id,
        type: 'MISSING_ASSIGNMENT_FOLLOWUP',
        sentAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        }
      },
      orderBy: {
        sentAt: 'desc',
      },
      take: 1,
    });

    // Get attendance data for this student in instructor's courses
    const attendanceRecords = await db.attendance.findMany({
      where: {
        studentId,
        course: {
          instructorId: session.user.id
        },
        date: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        }
      },
      include: {
        course: {
          select: {
            code: true,
            title: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    // Calculate attendance metrics
    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(r => r.status === 'PRESENT').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'ABSENT').length;
    const lateCount = attendanceRecords.filter(r => r.status === 'LATE').length;
    const excusedCount = attendanceRecords.filter(r => r.status === 'EXCUSED').length;
    
    const attendanceRate = totalClasses > 0 ? Math.round(((presentCount + lateCount + excusedCount) / totalClasses) * 100) : 100;
    
    // Get most recent attendance record for "last seen"
    const lastAttendance = attendanceRecords.find(r => r.status === 'PRESENT' || r.status === 'LATE');
    const lastSeenDate = lastAttendance ? lastAttendance.date : null;
    const daysSinceLastSeen = lastSeenDate 
      ? Math.floor((now.getTime() - new Date(lastSeenDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Get recent attendance comments
    const recentAttendanceComments = attendanceRecords
      .filter(r => r.notes && r.notes.trim() !== '')
      .slice(0, 3)
      .map(r => ({
        date: r.date,
        status: r.status,
        notes: r.notes,
        courseCode: r.course.code
      }));

    studentsWithMissingWorkArray.push({
      ...studentData,
      courses: Array.from(studentData.courses),
      lastCommunication: recentCommunications[0] || null,
      daysSinceLastCommunication: recentCommunications[0] 
        ? Math.floor((now.getTime() - new Date(recentCommunications[0].sentAt).getTime()) / (1000 * 60 * 60 * 24))
        : null,
      // Attendance data
      attendanceMetrics: {
        totalClasses,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        attendanceRate,
        lastSeenDate,
        daysSinceLastSeen
      },
      recentAttendanceComments
    });
  }

  // Sort by priority: most overdue first, then by total missing assignments
  studentsWithMissingWorkArray.sort((a, b) => {
    if (a.oldestOverdue !== b.oldestOverdue) {
      return b.oldestOverdue - a.oldestOverdue;
    }
    return b.totalMissing - a.totalMissing;
  });

  return {
    user: session.user,
    submissions,
    courses,
    assignments,
    submissionStats,
    overallStats,
    studentsWithMissingWork: studentsWithMissingWorkArray,
    filters: {
      course: courseFilter,
      status: statusFilter,
      assignment: assignmentFilter,
    }
  };
};