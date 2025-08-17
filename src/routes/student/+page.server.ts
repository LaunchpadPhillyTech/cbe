import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'STUDENT') {
    redirect(302, '/');
  }

  // Get comprehensive student data
  const [enrollments, assignments, notifications] = await Promise.all([
    // Get enrolled courses with instructor info
    db.courseEnrollment.findMany({
      where: { studentId: session.user.id },
      include: {
        course: {
          include: {
            instructor: {
              select: { name: true, email: true }
            },
            _count: {
              select: { 
                assignments: { where: { isPublished: true } },
                content: true 
              }
            }
          }
        }
      }
    }),

    // Get assignments from enrolled courses
    db.assignment.findMany({
      where: {
        isPublished: true,
        course: {
          enrollments: {
            some: { studentId: session.user.id }
          }
        }
      },
      include: {
        course: {
          select: { id: true, title: true, code: true }
        },
        submissions: {
          where: { studentId: session.user.id },
          select: { 
            id: true, 
            status: true, 
            score: true, 
            maxScore: true,
            submittedAt: true,
            gradedAt: true 
          }
        },
        competency: {
          select: { id: true, code: true, title: true }
        },
        skill: {
          select: { id: true, code: true, title: true }
        }
      }
    }),

    // Get recent notifications
    db.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { sentAt: 'desc' },
      take: 10
    })
  ]);

  // Calculate statistics
  const enrolledCourses = enrollments.map(e => e.course);
  const pendingAssignments = assignments.filter(assignment => {
    const submission = assignment.submissions[0];
    return !submission || submission.status === 'DRAFT';
  });

  const submittedAssignments = assignments.filter(assignment => {
    const submission = assignment.submissions[0];
    return submission && ['SUBMITTED', 'GRADED', 'RETURNED'].includes(submission.status);
  });

  const gradedAssignments = assignments.filter(assignment => {
    const submission = assignment.submissions[0];
    return submission && submission.status === 'GRADED';
  });

  const upcomingAssignments = assignments.filter(assignment => {
    if (!assignment.dueDate) return false;
    const submission = assignment.submissions[0];
    if (submission && submission.status !== 'DRAFT') return false;
    return new Date(assignment.dueDate) > new Date();
  }).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

  const overdueAssignments = assignments.filter(assignment => {
    if (!assignment.dueDate) return false;
    const submission = assignment.submissions[0];
    if (submission && submission.status !== 'DRAFT') return false;
    return new Date(assignment.dueDate) < new Date();
  });

  const unreadNotifications = notifications.filter(n => !n.isRead);

  return {
    user: session.user,
    enrollments,
    assignments,
    notifications,
    stats: {
      totalCourses: enrolledCourses.length,
      pendingAssignments: pendingAssignments.length,
      submittedAssignments: submittedAssignments.length,
      gradedAssignments: gradedAssignments.length,
      upcomingAssignments: upcomingAssignments.length,
      overdueAssignments: overdueAssignments.length,
      unreadNotifications: unreadNotifications.length,
      totalNotifications: notifications.length
    },
    recentActivity: {
      upcomingAssignments: upcomingAssignments.slice(0, 3),
      recentNotifications: notifications.slice(0, 5),
      enrolledCourses: enrolledCourses.slice(0, 6)
    }
  };
};