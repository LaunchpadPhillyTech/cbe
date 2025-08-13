import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ params, locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  const quiz = await db.quiz.findUnique({
    where: { id: params.id },
    include: {
      assignment: {
        include: {
          course: {
            include: {
              enrollments: {
                where: { studentId: session.user.id }
              }
            }
          }
        }
      },
      questions: {
        orderBy: { order: 'asc' }
      },
      attempts: {
        where: { studentId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    }
  });

  if (!quiz) {
    error(404, 'Quiz not found');
  }

  // Check if user has access to this quiz
  const isInstructor = ['INSTRUCTOR', 'ADMIN'].includes(session.user.role);
  const isEnrolled = quiz.assignment?.course.enrollments.length > 0;
  
  if (!isInstructor && !isEnrolled) {
    error(403, 'Access denied');
  }

  // Check if quiz is active
  if (!quiz.isActive) {
    error(403, 'Quiz is not available');
  }

  // For students, check attempt limits
  const attemptsCount = await db.quizAttempt.count({
    where: {
      quizId: quiz.id,
      studentId: session.user.id
    }
  });

  const canTakeQuiz = isInstructor || attemptsCount < quiz.maxAttempts;
  const latestAttempt = quiz.attempts[0];

  return {
    quiz: {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      timeLimit: quiz.timeLimit,
      maxAttempts: quiz.maxAttempts,
      passingScore: quiz.passingScore,
      questionsCount: quiz.questions.length
    },
    questions: quiz.questions.map(q => ({
      id: q.id,
      competencyCode: q.competencyCode,
      questionType: q.questionType,
      prompt: q.prompt,
      options: q.options,
      points: q.points,
      order: q.order
    })),
    userStatus: {
      canTakeQuiz,
      attemptsUsed: attemptsCount,
      maxAttempts: quiz.maxAttempts,
      isInstructor,
      latestAttempt: latestAttempt ? {
        id: latestAttempt.id,
        completedAt: latestAttempt.completedAt,
        score: latestAttempt.score,
        percentage: latestAttempt.percentage,
        isPassed: latestAttempt.isPassed
      } : null
    }
  };
};