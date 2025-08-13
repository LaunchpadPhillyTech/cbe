import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ params, request, locals }) => {
  try {
    const session = await locals.auth?.();
    if (!session?.user?.id) {
      return error(401, 'Unauthorized');
    }

    const { answers, timeSpent } = await request.json();
    const quizId = params.id;

    if (!answers || !quizId) {
      return error(400, 'Missing required fields');
    }

    // Get quiz with questions
    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        },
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
        }
      }
    });

    if (!quiz) {
      return error(404, 'Quiz not found');
    }

    // Check access permissions
    const isInstructor = ['INSTRUCTOR', 'ADMIN'].includes(session.user.role);
    const isEnrolled = quiz.assignment?.course.enrollments.length > 0;
    
    if (!isInstructor && !isEnrolled) {
      return error(403, 'Access denied');
    }

    // Check attempt limits
    const attemptsCount = await db.quizAttempt.count({
      where: {
        quizId: quiz.id,
        studentId: session.user.id
      }
    });

    if (!isInstructor && attemptsCount >= quiz.maxAttempts) {
      return error(403, 'Maximum attempts exceeded');
    }

    // Create quiz attempt
    const startedAt = new Date(Date.now() - (timeSpent || 0) * 1000);
    const completedAt = new Date();

    const attempt = await db.quizAttempt.create({
      data: {
        quizId: quiz.id,
        studentId: session.user.id,
        startedAt,
        completedAt,
        timeSpent: timeSpent || 0
      }
    });

    // Process answers and calculate score
    let totalPoints = 0;
    let earnedPoints = 0;
    const responsePromises: Promise<any>[] = [];

    for (const question of quiz.questions) {
      const answer = answers[question.id] || '';
      let isCorrect = false;
      let pointsEarned = 0;

      totalPoints += question.points;

      // Auto-grade multiple choice and true/false questions
      if (question.questionType === 'MULTIPLE_CHOICE' || question.questionType === 'TRUE_FALSE') {
        isCorrect = question.correctAnswer === answer;
        pointsEarned = isCorrect ? question.points : 0;
      } else {
        // For open-ended questions, mark as needing manual grading
        // For now, we'll give partial credit to encourage completion
        isCorrect = null;
        pointsEarned = answer.trim().length > 0 ? question.points * 0.5 : 0;
      }

      earnedPoints += pointsEarned;

      responsePromises.push(
        db.quizResponse.create({
          data: {
            attemptId: attempt.id,
            questionId: question.id,
            answer,
            isCorrect,
            pointsEarned,
            timeSpent: timeSpent ? Math.floor(timeSpent / quiz.questions.length) : null
          }
        })
      );
    }

    // Save all responses
    await Promise.all(responsePromises);

    // Calculate final score
    const percentage = Math.round((earnedPoints / totalPoints) * 100);
    const isPassed = percentage >= quiz.passingScore;

    // Update attempt with final scores
    const finalAttempt = await db.quizAttempt.update({
      where: { id: attempt.id },
      data: {
        score: earnedPoints,
        maxScore: totalPoints,
        percentage,
        isPassed
      }
    });

    return json({
      success: true,
      attemptId: attempt.id,
      score: earnedPoints,
      maxScore: totalPoints,
      percentage,
      isPassed,
      message: isPassed ? 'Congratulations! You passed the quiz.' : 'Quiz completed. Review the feedback to improve.'
    });

  } catch (err) {
    console.error('Quiz submission error:', err);
    return error(500, 'Failed to submit quiz');
  }
};