import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load = async ({ locals, params }: Parameters<PageServerLoad>[0]) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  const submissionId = params.submissionId;

  // Get the submission with all related data
  const submission = await db.submission.findUnique({
    where: {
      id: submissionId,
    },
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
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            }
          },
          skill: {
            select: {
              id: true,
              code: true,
              title: true,
              indicator: true,
              assessment: true,
              level: true,
            }
          },
          competency: {
            select: {
              id: true,
              code: true,
              title: true,
              description: true,
            }
          }
        }
      }
    }
  });

  if (!submission) {
    throw error(404, 'Submission not found');
  }

  // Verify that this instructor owns the assignment
  if (submission.assignment.createdBy.id !== session.user.id) {
    throw error(403, 'You can only grade submissions for your own assignments');
  }

  // Get other submissions for this assignment from the same student (for context)
  const studentSubmissionHistory = await db.submission.findMany({
    where: {
      studentId: submission.student.id,
      assignment: {
        createdById: session.user.id, // Only submissions for this instructor's assignments
      }
    },
    include: {
      assignment: {
        select: {
          id: true,
          title: true,
          course: {
            select: {
              code: true,
            }
          }
        }
      }
    },
    orderBy: {
      submittedAt: 'desc',
    },
    take: 10, // Last 10 submissions
  });

  // Get assignment-level stats for context
  const assignmentStats = await db.submission.findMany({
    where: {
      assignmentId: submission.assignment.id,
    },
    select: {
      id: true,
      status: true,
      score: true,
      maxScore: true,
      submittedAt: true,
    }
  });

  const stats = {
    total: assignmentStats.length,
    submitted: assignmentStats.filter(s => s.submittedAt).length,
    graded: assignmentStats.filter(s => s.status === 'GRADED' || s.status === 'RETURNED').length,
    avgScore: assignmentStats.filter(s => s.score !== null && s.maxScore !== null)
      .reduce((acc, s, _, arr) => {
        const percentage = s.score! / s.maxScore! * 100;
        return acc + percentage / arr.length;
      }, 0) || 0,
  };

  return {
    user: session.user,
    submission,
    studentSubmissionHistory: studentSubmissionHistory.filter(s => s.id !== submissionId),
    assignmentStats: stats,
  };
};

export const actions: Actions = {
  updateGrade: async ({ request, locals, params }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(403, 'Unauthorized');
    }

    const formData = await request.formData();
    const submissionId = params.submissionId;
    const score = parseFloat(formData.get('score')?.toString() || '0');
    const maxScore = parseFloat(formData.get('maxScore')?.toString() || '100');
    const feedback = formData.get('feedback')?.toString() || '';
    const status = formData.get('status')?.toString() as 'GRADED' | 'RETURNED' || 'GRADED';

    // Verify ownership
    const submission = await db.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          select: {
            createdById: true,
          }
        }
      }
    });

    if (!submission || submission.assignment.createdById !== session.user.id) {
      throw error(403, 'You can only grade submissions for your own assignments');
    }

    // Update the submission
    await db.submission.update({
      where: {
        id: submissionId,
      },
      data: {
        score,
        maxScore,
        feedback,
        status,
        gradedAt: new Date(),
      }
    });

    return {
      success: true,
      message: 'Grade updated successfully',
    };
  },

  updateStatus: async ({ request, locals, params }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(403, 'Unauthorized');
    }

    const formData = await request.formData();
    const submissionId = params.submissionId;
    const status = formData.get('status')?.toString() as 'SUBMITTED' | 'GRADED' | 'RETURNED' | 'DRAFT';

    // Verify ownership
    const submission = await db.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          select: {
            createdById: true,
          }
        }
      }
    });

    if (!submission || submission.assignment.createdById !== session.user.id) {
      throw error(403, 'You can only modify submissions for your own assignments');
    }

    // Update the submission status
    await db.submission.update({
      where: {
        id: submissionId,
      },
      data: {
        status,
      }
    });

    return {
      success: true,
      message: 'Status updated successfully',
    };
  }
};