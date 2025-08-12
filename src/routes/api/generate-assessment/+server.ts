import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const { 
      assignmentTitle, 
      assignmentDescription, 
      assessmentType, 
      selectedIndicators, 
      courseId,
      dueDate 
    } = await request.json();

    // Validate required fields
    if (!assignmentTitle || !assessmentType || !selectedIndicators?.length || !courseId) {
      return error(400, 'Missing required fields');
    }

    // Fetch skill details for selected indicators
    const skills = await db.skill.findMany({
      where: {
        code: { in: selectedIndicators }
      },
      include: {
        competency: {
          include: {
            domain: true
          }
        }
      },
      orderBy: { code: 'asc' }
    });

    if (skills.length === 0) {
      return error(400, 'No valid skills found');
    }

    // Generate AI-powered assessment content
    const assessmentContent = await generateAssessmentWithAI(
      assignmentTitle,
      assignmentDescription || '',
      assessmentType,
      skills
    );

    // Create the assignment record
    const assignment = await db.assignment.create({
      data: {
        title: assignmentTitle,
        description: assignmentDescription || '',
        instructions: assessmentContent,
        courseId,
        createdById: session.user.id,
        dueDate: dueDate ? new Date(dueDate) : null,
        isPublished: false,
        allowLateSubmissions: true,
        // For now, we'll link to the first skill's competency
        // In a more advanced implementation, you might handle multiple competencies
        competencyId: skills[0]?.competency?.id,
        skillId: skills[0]?.id
      },
      include: {
        course: {
          select: { title: true, code: true }
        },
        competency: {
          select: { code: true, title: true }
        },
        skill: {
          select: { code: true, title: true, level: true }
        }
      }
    });

    return json({
      success: true,
      assignment,
      assessmentContent
    });

  } catch (err) {
    console.error('Assessment generation error:', err);
    return error(500, 'Failed to generate assessment');
  }
};

async function generateAssessmentWithAI(
  title: string,
  description: string,
  type: string,
  skills: any[]
): Promise<string> {
  // In a production environment, you would integrate with a real AI service
  // like OpenAI GPT-4, Claude, or another LLM API
  // For now, I'll create an intelligent template-based generator
  
  const skillDetails = skills.map(skill => ({
    code: skill.code,
    title: skill.title,
    indicator: skill.indicator,
    assessment: skill.assessment,
    level: skill.level,
    competencyTitle: skill.competency.title,
    domainTitle: skill.competency.domain.title
  }));

  const skillsByLevel = skillDetails.reduce((acc, skill) => {
    acc[skill.level] = acc[skill.level] || [];
    acc[skill.level].push(skill);
    return acc;
  }, {} as Record<number, typeof skillDetails>);

  let content = `# ${title}\n\n`;
  
  if (description) {
    content += `## Description\n${description}\n\n`;
  }

  content += `## Assessment Type: ${type.charAt(0).toUpperCase() + type.slice(1)}\n\n`;

  // Add competency mapping
  content += `## Competency Indicators Assessed\n\n`;
  skillDetails.forEach(skill => {
    content += `**${skill.code} (Level ${skill.level})** - ${skill.title}\n`;
    content += `- **Domain**: ${skill.domainTitle}\n`;
    content += `- **Competency**: ${skill.competencyTitle}\n`;
    content += `- **Indicator**: ${skill.indicator}\n`;
    content += `- **Assessment Criteria**: ${skill.assessment}\n\n`;
  });

  content += `---\n\n`;

  // Generate content based on assessment type
  if (type === 'quiz') {
    content += generateQuizContent(skillDetails, skillsByLevel);
  } else if (type === 'assignment') {
    content += generateProjectContent(skillDetails, skillsByLevel);
  } else if (type === 'practical') {
    content += generatePracticalContent(skillDetails, skillsByLevel);
  }

  // Add assessment rubric
  content += generateAssessmentRubric(skillDetails);

  content += `\n---\n\n*This assessment was generated with AI assistance and mapped to specific competency indicators for outcome-based evaluation.*`;

  return content;
}

function generateQuizContent(skills: any[], skillsByLevel: Record<number, any[]>): string {
  let content = `## Quiz Questions\n\n`;
  
  skills.forEach((skill, index) => {
    content += `### Question ${index + 1}: ${skill.code} - ${skill.title} (Level ${skill.level})\n\n`;
    
    if (skill.level === 1) {
      // Level 1: Multiple choice or basic recall
      content += `**Multiple Choice** - Select the best answer:\n\n`;
      content += `Which of the following best demonstrates "${skill.indicator}"?\n\n`;
      content += `A) [Option demonstrating basic understanding]\n`;
      content += `B) [Option demonstrating correct approach]\n`;
      content += `C) [Option showing misconception]\n`;
      content += `D) [Option showing incomplete understanding]\n\n`;
      content += `**Correct Answer**: B\n\n`;
    } else if (skill.level === 2) {
      // Level 2: Short answer or application
      content += `**Short Answer** (4-6 sentences):\n\n`;
      content += `Describe how you would "${skill.indicator.toLowerCase()}" in a practical scenario. `;
      content += `Provide specific examples and explain your reasoning.\n\n`;
      content += `**Evaluation Criteria**: ${skill.assessment}\n\n`;
    } else {
      // Level 3: Essay or analysis
      content += `**Extended Response** (1-2 paragraphs):\n\n`;
      content += `Analyze and evaluate different approaches to "${skill.indicator.toLowerCase()}". `;
      content += `Compare methods, justify your preferred approach, and discuss potential challenges and solutions.\n\n`;
      content += `**Evaluation Criteria**: ${skill.assessment}\n\n`;
    }
    
    content += `---\n\n`;
  });
  
  return content;
}

function generateProjectContent(skills: any[], skillsByLevel: Record<number, any[]>): string {
  let content = `## Project Assignment\n\n`;
  
  content += `### Overview\n`;
  content += `This project-based assignment requires you to demonstrate mastery of the selected competency indicators through practical application.\n\n`;
  
  content += `### Project Requirements\n\n`;
  
  skills.forEach((skill, index) => {
    content += `#### Requirement ${index + 1}: ${skill.code} - ${skill.title}\n`;
    content += `**Competency Level**: ${skill.level}\n\n`;
    
    if (skill.level === 1) {
      content += `Create a basic implementation that demonstrates "${skill.indicator.toLowerCase()}". `;
      content += `Document your approach and explain the fundamental concepts involved.\n\n`;
    } else if (skill.level === 2) {
      content += `Develop a functional solution that shows "${skill.indicator.toLowerCase()}". `;
      content += `Include comprehensive documentation explaining your design decisions and implementation details.\n\n`;
    } else {
      content += `Design and implement an advanced solution that exemplifies "${skill.indicator.toLowerCase()}". `;
      content += `Analyze alternative approaches, justify your methodology, and evaluate the effectiveness of your solution.\n\n`;
    }
    
    content += `**Assessment Focus**: ${skill.assessment}\n\n`;
  });
  
  content += `### Deliverables\n`;
  content += `1. **Implementation**: Working code/solution addressing all requirements\n`;
  content += `2. **Documentation**: Technical documentation explaining your approach\n`;
  content += `3. **Reflection**: Analysis of your learning and problem-solving process\n`;
  content += `4. **Presentation**: Brief demonstration of your solution\n\n`;
  
  return content;
}

function generatePracticalContent(skills: any[], skillsByLevel: Record<number, any[]>): string {
  let content = `## Practical Exercise\n\n`;
  
  content += `### Exercise Overview\n`;
  content += `Complete the following practical tasks that demonstrate your competency in the selected indicators.\n\n`;
  
  skills.forEach((skill, index) => {
    content += `### Task ${index + 1}: ${skill.code} - ${skill.title}\n`;
    content += `**Skill Level**: ${skill.level} | **Time Estimate**: ${skill.level * 15-20} minutes\n\n`;
    
    content += `**Objective**: ${skill.indicator}\n\n`;
    
    if (skill.level === 1) {
      content += `**Instructions**: Follow these steps to demonstrate basic proficiency:\n`;
      content += `1. [Step-by-step instructions for fundamental task]\n`;
      content += `2. [Verification step]\n`;
      content += `3. [Documentation requirement]\n\n`;
    } else if (skill.level === 2) {
      content += `**Instructions**: Complete this applied task:\n`;
      content += `1. [Complex task requiring application of knowledge]\n`;
      content += `2. [Problem-solving component]\n`;
      content += `3. [Analysis and explanation requirement]\n\n`;
    } else {
      content += `**Instructions**: Solve this advanced challenge:\n`;
      content += `1. [Open-ended problem requiring synthesis]\n`;
      content += `2. [Multiple solution approaches to consider]\n`;
      content += `3. [Critical evaluation and optimization requirement]\n\n`;
    }
    
    content += `**Success Criteria**: ${skill.assessment}\n\n`;
    content += `---\n\n`;
  });
  
  return content;
}

function generateAssessmentRubric(skills: any[]): string {
  let content = `## Assessment Rubric\n\n`;
  
  content += `### Competency-Based Evaluation\n\n`;
  content += `Each indicator will be evaluated on a 4-point scale:\n\n`;
  content += `- **4 - Exemplary**: Exceeds competency expectations\n`;
  content += `- **3 - Proficient**: Meets competency expectations\n`;
  content += `- **2 - Developing**: Approaches competency expectations\n`;
  content += `- **1 - Beginning**: Below competency expectations\n\n`;
  
  content += `### Indicator-Specific Criteria\n\n`;
  
  skills.forEach(skill => {
    content += `**${skill.code} - ${skill.title} (Level ${skill.level})**\n`;
    content += `- **Proficient (3)**: ${skill.assessment}\n`;
    content += `- **Exemplary (4)**: Exceeds the above with additional depth, creativity, or application\n`;
    content += `- **Developing (2)**: Partially meets the above criteria with some gaps\n`;
    content += `- **Beginning (1)**: Minimal evidence of meeting the criteria\n\n`;
  });
  
  return content;
}