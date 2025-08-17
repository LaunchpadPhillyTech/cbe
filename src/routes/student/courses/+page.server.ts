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

  // Get enrolled courses with detailed information
  const enrollments = await db.courseEnrollment.findMany({
    where: { studentId: session.user.id },
    include: {
      course: {
        include: {
          instructor: {
            select: { id: true, name: true, email: true }
          },
          content: {
            select: { 
              id: true, 
              title: true, 
              type: true, 
              order: true,
              isPublished: true 
            },
            where: { isPublished: true },
            orderBy: { order: 'asc' }
          },
          assignments: {
            select: { 
              id: true, 
              title: true, 
              dueDate: true,
              isPublished: true,
              submissions: {
                where: { studentId: session.user.id },
                select: { id: true, status: true, score: true, maxScore: true }
              }
            },
            where: { isPublished: true },
            orderBy: { createdAt: 'desc' }
          },
          _count: {
            select: { 
              assignments: { where: { isPublished: true } },
              content: { where: { isPublished: true } },
              enrollments: true
            }
          }
        }
      }
    },
    orderBy: { enrolledAt: 'desc' }
  });

  // Calculate progress statistics for each course
  const coursesWithProgress = enrollments.map(enrollment => {
    const course = enrollment.course;
    const totalAssignments = course.assignments.length;
    const completedAssignments = course.assignments.filter(assignment => {
      const submission = assignment.submissions[0];
      return submission && ['SUBMITTED', 'GRADED', 'RETURNED'].includes(submission.status);
    }).length;

    const totalContent = course.content.length;
    const avgScore = course.assignments
      .filter(assignment => {
        const submission = assignment.submissions[0];
        return submission && submission.score !== null;
      })
      .reduce((acc, assignment, index, filteredArray) => {
        const submission = assignment.submissions[0];
        return acc + (submission.score! / submission.maxScore!) / filteredArray.length;
      }, 0) * 100;

    const upcomingAssignments = course.assignments.filter(assignment => {
      if (!assignment.dueDate) return false;
      const submission = assignment.submissions[0];
      if (submission && submission.status !== 'DRAFT') return false;
      return new Date(assignment.dueDate) > new Date();
    }).length;

    return {
      enrollment,
      course,
      progress: {
        totalAssignments,
        completedAssignments,
        totalContent,
        completionRate: totalAssignments > 0 ? (completedAssignments / totalAssignments) * 100 : 0,
        averageScore: isNaN(avgScore) ? 0 : avgScore,
        upcomingAssignments
      }
    };
  });

  return {
    user: session.user,
    courses: coursesWithProgress
  };
};