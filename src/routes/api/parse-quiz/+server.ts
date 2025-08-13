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
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const { markdown } = await request.json();

    if (!markdown) {
      return error(400, 'Markdown content is required');
    }

    // Create the prompt for parsing quiz content
    const prompt = `You are a parser that reads quiz content written in markdown and converts it into structured JSON for use in an interactive quiz application.

### Input
The input will be markdown that contains:
- Title
- Description
- Assessment Type
- Competency Indicators
- Questions (multiple choice, short answer, etc.)
- Rubric / scoring criteria

### Output
Produce **valid JSON** in the following schema:

{
  "title": string,
  "description": string,
  "assessment_type": string,
  "competency_indicators": [
    {
      "code": string,
      "level": number,
      "name": string,
      "domain": string,
      "competency": string,
      "indicator": string,
      "assessment_criteria": string
    }
  ],
  "questions": [
    {
      "id": string,
      "code": string,        // links to competency code
      "type": "multiple_choice" | "short_answer" | "essay" | "true_false" | "fill_blank",
      "prompt": string,
      "options": [string],   // only if multiple_choice or true_false
      "correct_answer": string | null,
      "evaluation_criteria": string | null,
      "points": number
    }
  ],
  "rubric": [
    {
      "competency_code": string,
      "criteria": {
        "exemplary": string,
        "proficient": string,
        "developing": string,
        "beginning": string
      }
    }
  ]
}

### Rules
- Ensure the indicators and questions are linked by competency codes.
- Use the competency codes from the markdown headings.
- Maintain the structure of competencies, skills, and indicators as provided.   
- All text from markdown should be preserved exactly, except markdown formatting markers.
- Extract competency codes (like "CCC.1.1.1") from headings and link them to relevant questions.
- Keep question \`id\` unique (can be generated as "q1", "q2", etc.).
- Use \`null\` for fields that are not applicable.
- Return **only JSON**, no extra text.
- Assign appropriate point values based on question complexity (1-5 points).

---

${markdown}`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0
    });

    const responseContent = completion.choices[0].message.content;
    
    if (!responseContent) {
      throw new Error('No response from OpenAI');
    }

    // Parse the JSON response
    const jsonOutput = JSON.parse(responseContent);

    // Validate required fields
    if (!jsonOutput.title || !jsonOutput.questions || !Array.isArray(jsonOutput.questions)) {
      return error(400, 'Invalid quiz format: missing required fields');
    }

    // Return the parsed quiz structure
    return json({
      success: true,
      parsedQuiz: jsonOutput,
      originalMarkdown: markdown
    });

  } catch (err) {
    console.error('Quiz parsing error:', err);
    
    // Handle JSON parsing errors specifically
    if (err instanceof SyntaxError) {
      return error(500, 'Failed to parse AI response as JSON');
    }
    
    return error(500, 'Failed to parse quiz content');
  }
};