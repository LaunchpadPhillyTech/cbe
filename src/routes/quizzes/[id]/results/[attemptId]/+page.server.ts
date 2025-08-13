import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export const load: PageServerLoad = async ({ params, locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  const attempt = await db.quizAttempt.findUnique({
    where: { id: params.attemptId },
    include: {
      quiz: {
        include: {
          assignment: {
            include: {
              course: true
            }
          }
        }
      },
      responses: {
        include: {
          question: true
        },
        orderBy: {
          question: {
            order: 'asc'
          }
        }
      },
      student: {
        select: { name: true, email: true }
      }
    }
  });

  if (!attempt) {
    error(404, 'Quiz attempt not found');
  }

  // Check if user can view this attempt
  const isOwnAttempt = attempt.studentId === session.user.id;
  const isInstructor = ['INSTRUCTOR', 'ADMIN'].includes(session.user.role);
  
  if (!isOwnAttempt && !isInstructor) {
    error(403, 'Access denied');
  }

  // Generate AI feedback if not already generated and quiz is completed
  if (attempt.completedAt && !attempt.aiFeedback && isOwnAttempt) {
    try {
      // Calculate competency breakdown
      const competencyBreakdown = calculateCompetencyBreakdown(attempt.responses, attempt.quiz.questions);
      
      // Get learning resources for areas needing improvement
      const weakCompetencies = Object.entries(competencyBreakdown)
        .filter(([, score]) => (score as number) < 70) // Areas scoring below 70%
        .map(([code]) => code);

      const learningResources = await db.learningResource.findMany({
        where: {
          competencyCodes: { hasSome: weakCompetencies },
          isActive: true
        },
        orderBy: [
          { rating: 'desc' },
          { usageCount: 'desc' }
        ],
        take: 10
      });

      // Generate AI feedback
      const feedback = await generatePersonalizedFeedback(attempt, competencyBreakdown, learningResources);

      // Update the attempt with AI-generated feedback
      await db.quizAttempt.update({
        where: { id: attempt.id },
        data: {
          aiFeedback: feedback.feedbackText,
          competencyBreakdown: competencyBreakdown,
          recommendedResources: feedback.recommendedResourceUrls,
          studyPlan: feedback.studyPlan
        }
      });

      // Update the current attempt object
      attempt.aiFeedback = feedback.feedbackText;
      attempt.competencyBreakdown = competencyBreakdown;
      attempt.recommendedResources = feedback.recommendedResourceUrls;
      attempt.studyPlan = feedback.studyPlan;
    } catch (err) {
      console.warn('Failed to generate AI feedback:', err);
    }
  }

  // Get learning resources for weak competencies
  let learningResources: any[] = [];
  if (attempt.competencyBreakdown) {
    const weakCompetencies = Object.entries(attempt.competencyBreakdown as Record<string, number>)
      .filter(([, score]) => score < 70)
      .map(([code]) => code);
    
    if (weakCompetencies.length > 0) {
      learningResources = await db.learningResource.findMany({
        where: {
          competencyCodes: { hasSome: weakCompetencies },
          isActive: true
        },
        orderBy: [
          { rating: 'desc' },
          { usageCount: 'desc' }
        ],
        take: 10
      });
    }
  }

  return {
    attempt: {
      id: attempt.id,
      quizTitle: attempt.quiz.title,
      courseName: attempt.quiz.assignment?.course?.title || 'Unknown Course',
      completedAt: attempt.completedAt,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      isPassed: attempt.isPassed,
      passingScore: attempt.quiz.passingScore,
      timeSpent: attempt.timeSpent,
      aiFeedback: attempt.aiFeedback,
      competencyBreakdown: attempt.competencyBreakdown as Record<string, number> | null,
      studyPlan: attempt.studyPlan,
      studentName: attempt.student.name
    },
    responses: attempt.responses.map(r => ({
      id: r.id,
      question: {
        id: r.question.id,
        prompt: r.question.prompt,
        questionType: r.question.questionType,
        options: r.question.options,
        correctAnswer: r.question.correctAnswer,
        competencyCode: r.question.competencyCode,
        points: r.question.points
      },
      answer: r.answer,
      isCorrect: r.isCorrect,
      pointsEarned: r.pointsEarned
    })),
    learningResources,
    isInstructor
  };
};

function calculateCompetencyBreakdown(responses: any[], questions: any[]): Record<string, number> {
  const competencyScores: Record<string, { correct: number; total: number }> = {};

  responses.forEach(response => {
    const question = questions.find(q => q.id === response.questionId);
    if (!question) return;

    const code = question.competencyCode;
    if (!competencyScores[code]) {
      competencyScores[code] = { correct: 0, total: 0 };
    }

    competencyScores[code].total++;
    if (response.isCorrect) {
      competencyScores[code].correct++;
    }
  });

  // Convert to percentages
  const percentages: Record<string, number> = {};
  Object.entries(competencyScores).forEach(([code, score]) => {
    percentages[code] = Math.round((score.correct / score.total) * 100);
  });

  return percentages;
}

async function generatePersonalizedFeedback(
  attempt: any, 
  competencyBreakdown: Record<string, number>,
  learningResources: any[]
): Promise<{
  feedbackText: string;
  studyPlan: string;
  recommendedResourceUrls: string[];
}> {
  
  const incorrectAnswers = attempt.responses
    .filter((r: any) => !r.isCorrect)
    .map((r: any) => ({
      question: r.question.prompt,
      competency: r.question.competencyCode,
      studentAnswer: r.answer,
      correctAnswer: r.question.correctAnswer
    }));

  const strongAreas = Object.entries(competencyBreakdown)
    .filter(([, score]) => (score as number) >= 80)
    .map(([code]) => code);

  const improvementAreas = Object.entries(competencyBreakdown)
    .filter(([, score]) => (score as number) < 70)
    .map(([code, score]) => ({ code, score }));

  const prompt = `You are an AI tutor providing personalized feedback for a student who just completed a competency-based quiz.

**Quiz Results:**
- Overall Score: ${attempt.percentage}%
- Passed: ${attempt.isPassed ? 'Yes' : 'No'}
- Strong Areas (80%+): ${strongAreas.join(', ') || 'None'}
- Improvement Areas (<70%): ${improvementAreas.map(a => `${a.code} (${a.score}%)`).join(', ') || 'None'}

**Incorrect Answers:**
${incorrectAnswers.map(ans => `
- Competency: ${ans.competency}
- Question: ${ans.question}
- Your Answer: ${ans.studentAnswer}
- Correct Answer: ${ans.correctAnswer}
`).join('')}

**Available Learning Resources:**
${learningResources.map(resource => `
- ${resource.title} (${resource.resourceType}) - ${resource.url}
  Competencies: ${resource.competencyCodes.join(', ')}
  Difficulty: ${resource.difficulty}
`).join('')}

Please provide:

1. **Encouraging Feedback** (2-3 paragraphs): 
   - Acknowledge their strengths and areas for improvement
   - Be supportive and motivational
   - Explain what the competency gaps mean in practical terms

2. **Study Plan** (structured recommendations):
   - Specific action items for improvement areas
   - Recommended sequence of learning
   - Time estimates for study activities
   - Practice suggestions

3. **Resource Recommendations**: 
   - List the most relevant resource URLs from the available resources
   - Prioritize based on the student's specific gaps

Format your response as JSON:
{
  "feedbackText": "encouraging feedback here...",
  "studyPlan": "structured study plan here...",
  "recommendedResourceUrls": ["url1", "url2", ...]
}`;

  // Validate OpenAI API key
  if (!process.env.OPENAI_API_KEY) {
    // Fallback if no API key
    return {
      feedbackText: `You completed the quiz with a score of ${attempt.percentage}%. ${attempt.isPassed ? 'Congratulations on passing!' : 'Keep practicing to improve your understanding.'} Focus on areas where you scored below 70% and review the learning materials provided.`,
      studyPlan: "Review the areas where you scored below 70% and focus on practicing those competencies. Use the recommended learning resources to strengthen your understanding.",
      recommendedResourceUrls: learningResources.slice(0, 5).map(r => r.url)
    };
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7
  });

  const responseContent = completion.choices[0].message.content;
  
  if (!responseContent) {
    throw new Error('No response from OpenAI');
  }

  try {
    const feedbackData = JSON.parse(responseContent);
    return {
      feedbackText: feedbackData.feedbackText,
      studyPlan: feedbackData.studyPlan,
      recommendedResourceUrls: feedbackData.recommendedResourceUrls || []
    };
  } catch (parseError) {
    // Fallback if JSON parsing fails
    return {
      feedbackText: responseContent,
      studyPlan: "Review the areas where you scored below 70% and focus on practicing those competencies.",
      recommendedResourceUrls: learningResources.slice(0, 5).map(r => r.url)
    };
  }
}