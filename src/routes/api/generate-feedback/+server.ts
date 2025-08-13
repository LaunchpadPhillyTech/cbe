import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id) {
      return error(401, 'Unauthorized');
    }

    const { attemptId } = await request.json();

    if (!attemptId) {
      return error(400, 'Attempt ID is required');
    }

    // Fetch the quiz attempt with all related data
    const attempt = await db.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quiz: {
          include: {
            questions: true
          }
        },
        responses: {
          include: {
            question: true
          }
        },
        student: {
          select: { name: true, email: true }
        }
      }
    });

    if (!attempt) {
      return error(404, 'Quiz attempt not found');
    }

    // Ensure user can only access their own feedback or instructor can access their students'
    if (attempt.studentId !== session.user.id && !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(403, 'Access denied');
    }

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
    const updatedAttempt = await db.quizAttempt.update({
      where: { id: attemptId },
      data: {
        aiFeedback: feedback.feedbackText,
        competencyBreakdown: competencyBreakdown,
        recommendedResources: feedback.recommendedResourceUrls,
        studyPlan: feedback.studyPlan
      }
    });

    return json({
      success: true,
      feedback: {
        overall: feedback.feedbackText,
        competencyBreakdown,
        studyPlan: feedback.studyPlan,
        recommendedResources: learningResources,
        score: attempt.percentage,
        passed: attempt.isPassed
      }
    });

  } catch (err) {
    console.error('Feedback generation error:', err);
    return error(500, 'Failed to generate feedback');
  }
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