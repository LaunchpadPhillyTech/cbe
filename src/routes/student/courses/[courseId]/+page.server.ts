import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, params }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'STUDENT') {
    redirect(302, '/');
  }

  const courseId = params.courseId;

  // Verify student is enrolled in this course
  const enrollment = await db.courseEnrollment.findUnique({
    where: {
      courseId_studentId: {
        courseId: courseId,
        studentId: session.user.id
      }
    }
  });

  if (!enrollment) {
    throw error(404, 'Course not found or you are not enrolled');
  }

  // Get comprehensive course data
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      instructor: {
        select: { id: true, name: true, email: true }
      },
      content: {
        where: { isPublished: true },
        orderBy: { order: 'asc' },
        include: {
          createdBy: {
            select: { name: true }
          }
        }
      },
      assignments: {
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        include: {
          submissions: {
            where: { studentId: session.user.id },
            select: { 
              id: true, 
              status: true, 
              score: true, 
              maxScore: true,
              submittedAt: true,
              gradedAt: true,
              feedback: true 
            }
          },
          competency: {
            select: { id: true, code: true, title: true }
          },
          skill: {
            select: { id: true, code: true, title: true }
          }
        }
      },
      modules: {
        orderBy: { order: 'asc' },
        include: {
          contents: {
            orderBy: { order: 'asc' },
            include: {
              content: {
                where: { isPublished: true },
                include: {
                  createdBy: {
                    select: { name: true }
                  }
                }
              }
            }
          }
        }
      },
      _count: {
        select: {
          enrollments: true,
          assignments: { where: { isPublished: true } },
          content: { where: { isPublished: true } }
        }
      }
    }
  });

  if (!course) {
    throw error(404, 'Course not found');
  }

  // Calculate progress statistics
  const totalAssignments = course.assignments.length;
  const completedAssignments = course.assignments.filter(assignment => {
    const submission = assignment.submissions[0];
    return submission && ['SUBMITTED', 'GRADED', 'RETURNED'].includes(submission.status);
  }).length;

  const gradedAssignments = course.assignments.filter(assignment => {
    const submission = assignment.submissions[0];
    return submission && submission.status === 'GRADED' && submission.score !== null;
  });

  const averageScore = gradedAssignments.length > 0
    ? gradedAssignments.reduce((acc, assignment) => {
        const submission = assignment.submissions[0];
        return acc + (submission.score! / submission.maxScore!);
      }, 0) / gradedAssignments.length * 100
    : 0;

  const upcomingAssignments = course.assignments.filter(assignment => {
    if (!assignment.dueDate) return false;
    const submission = assignment.submissions[0];
    if (submission && submission.status !== 'DRAFT') return false;
    return new Date(assignment.dueDate) > new Date();
  }).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

  const recentFeedback = course.assignments
    .filter(assignment => {
      const submission = assignment.submissions[0];
      return submission && submission.feedback && submission.gradedAt;
    })
    .sort((a, b) => {
      const submissionA = a.submissions[0];
      const submissionB = b.submissions[0];
      return new Date(submissionB.gradedAt!).getTime() - new Date(submissionA.gradedAt!).getTime();
    })
    .slice(0, 3);

  return {
    user: session.user,
    course,
    enrollment,
    stats: {
      totalAssignments,
      completedAssignments,
      completionRate: totalAssignments > 0 ? (completedAssignments / totalAssignments) * 100 : 0,
      averageScore: isNaN(averageScore) ? 0 : averageScore,
      gradedCount: gradedAssignments.length
    },
    upcomingAssignments: upcomingAssignments.slice(0, 3),
    recentFeedback
  };
};