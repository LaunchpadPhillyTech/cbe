You are a parser that reads quiz content written in markdown and converts it into structured JSON for use in an interactive quiz application.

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
      "type": "multiple_choice" | "short_answer",
      "prompt": string,
      "options": [string],   // only if multiple_choice
      "correct_answer": string | null,
      "evaluation_criteria": string | null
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
- Keep question `id` unique (can be generated as "q1", "q2", etc.).
- Use `null` for fields that are not applicable.
- Return **only JSON**, no extra text.

### Example
(Markdown Input)
# Title
## Description
Some text...
...

(Output JSON)
{
  "title": "Example Title",
  "description": "...",
  "assessment_type": "Quiz",
  ...
}


## Example AI Call
```javascript
import OpenAI from "openai";
import { db } from "$lib/server/db"; // Your Prisma or pg client

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST({ request }) {
    const { markdown } = await request.json();

    const prompt = `<INSERT THE ABOVE PROMPT HERE>\n\n---\n\n${markdown}`;

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini", // or your preferred model
        messages: [{ role: "user", content: prompt }],
        temperature: 0
    });

    const jsonOutput = JSON.parse(completion.choices[0].message.content);

    // Save to DB
    const quiz = await db.quiz.create({
        data: {
            title: jsonOutput.title,
            description: jsonOutput.description,
            markdown_content: markdown,
            json_content: jsonOutput
        }
    });

    return new Response(JSON.stringify(quiz), { status: 200 });
}

```

## Retrieve & Render 
```javascript
// src/routes/quizzes/[id]/+page.server.ts
import { db } from "$lib/server/db";

export async function load({ params }) {
    const quiz = await db.quiz.findUnique({
        where: { id: params.id }
    });
    return quiz;
}
<!-- src/routes/quizzes/[id]/+page.svelte -->
<script>
    export let data;
</script>

<h1>{data.title}</h1>
<p>{data.description}</p>

{#each data.json_content.questions as q}
    <div class="question">
        <h3>{q.prompt}</h3>

        {#if q.type === 'multiple_choice'}
            {#each q.options as option}
                <label>
                    <input type="radio" name={q.id} value={option} />
                    {option}
                </label>
            {/each}
        {:else if q.type === 'short_answer'}
            <textarea name={q.id}></textarea>
        {/if}
    </div>
{/each}
```

