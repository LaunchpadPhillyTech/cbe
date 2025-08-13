import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, params }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  const assignmentId = params.id;

  // Load assignment details with all relationships
  const assignment = await db.assignment.findFirst({
    where: {
      id: assignmentId,
      createdById: session.user.id // Ensure instructor owns the assignment
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          code: true,
          enrollments: {
            select: {
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            },
            orderBy: {
              student: {
                name: 'asc'
              }
            }
          }
        }
      },
      competency: {
        select: {
          id: true,
          code: true,
          title: true,
          domain: {
            select: {
              code: true,
              title: true
            }
          }
        }
      },
      skill: {
        select: {
          id: true,
          code: true,
          title: true,
          level: true,
          indicator: true,
          assessment: true
        }
      },
      targets: {
        select: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          student: {
            name: 'asc'
          }
        }
      },
      submissions: {
        select: {
          id: true,
          status: true,
          submittedAt: true,
          score: true,
          maxScore: true,
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          submittedAt: 'desc'
        }
      },
      quizzes: {
        select: {
          id: true,
          title: true,
          isActive: true,
          attempts: {
            select: {
              id: true,
              score: true,
              percentage: true,
              completedAt: true,
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          }
        }
      },
      createdBy: {
        select: {
          name: true,
          email: true
        }
      }
    }
  });

  if (!assignment) {
    error(404, 'Assignment not found or access denied');
  }

  // Calculate submission statistics
  const totalStudents = assignment.targetingMode === 'ALL_ENROLLED' 
    ? assignment.course.enrollments.length
    : assignment.targets.length;

  const submissionStats = {
    total: assignment.submissions.length,
    submitted: assignment.submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'GRADED').length,
    graded: assignment.submissions.filter(s => s.status === 'GRADED').length,
    totalStudents,
    submissionRate: totalStudents > 0 ? (assignment.submissions.length / totalStudents) * 100 : 0
  };

  // Quiz statistics if applicable
  let quizStats = null;
  if (assignment.quizzes.length > 0) {
    const quiz = assignment.quizzes[0];
    const totalAttempts = quiz.attempts.length;
    const completedAttempts = quiz.attempts.filter(a => a.completedAt).length;
    const averageScore = completedAttempts > 0 
      ? quiz.attempts.filter(a => a.score !== null).reduce((sum, a) => sum + (a.score || 0), 0) / completedAttempts
      : 0;

    quizStats = {
      totalAttempts,
      completedAttempts,
      averageScore: Math.round(averageScore * 100) / 100,
      averagePercentage: completedAttempts > 0 
        ? quiz.attempts.filter(a => a.percentage !== null).reduce((sum, a) => sum + (a.percentage || 0), 0) / completedAttempts
        : 0
    };
  }

  return {
    user: session.user,
    assignment,
    submissionStats,
    quizStats
  };
};