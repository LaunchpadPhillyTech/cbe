import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with TS.1 competency framework...');

  // Create the Core Programming domain
  const domain = await prisma.domain.upsert({
    where: { code: 'TS.1' },
    update: {},
    create: {
      code: 'TS.1',
      title: 'Core Programming',
      description: 'I can apply core programming principles',
    },
  });

  console.log('✅ Created domain:', domain.title);

  // Create competencies
  const competencies = [
    {
      code: 'TS.1.1',
      title: 'Create and manipulate variables',
      description: 'I can store values as variables and promptly use them',
    },
    {
      code: 'TS.1.2',
      title: 'Understand statements',
      description: 'I can create statements to programmatically perform tasks',
    },
    {
      code: 'TS.1.3',
      title: 'Utilize conditionals',
      description: 'I can use conditionals to check for and parse different outcomes',
    },
    {
      code: 'TS.1.4',
      title: 'Optimize statements',
      description: 'I can use loops and user-defined functions to optimize my code',
    },
  ];

  const createdCompetencies = [];
  for (const comp of competencies) {
    const competency = await prisma.competency.upsert({
      where: { code: comp.code },
      update: {},
      create: {
        ...comp,
        domainId: domain.id,
      },
    });
    createdCompetencies.push(competency);
    console.log('✅ Created competency:', competency.title);
  }

  // Create skills for each competency
  const skills = [
    // TS.1.1 skills
    {
      code: 'TS.1.1.1',
      title: 'Declare variables',
      indicator: 'Can declare variables with appropriate data types',
      assessment: 'Student can create variables using correct syntax for strings, integers, floats, and booleans',
      level: 1,
      competencyCode: 'TS.1.1',
    },
    {
      code: 'TS.1.1.2',
      title: 'Assign variable values',
      indicator: 'Can assign and reassign variable values correctly',
      assessment: 'Student can initialize variables and update their values throughout a program',
      level: 1,
      competencyCode: 'TS.1.1',
    },
    {
      code: 'TS.1.1.3',
      title: 'Use variables in operations',
      indicator: 'Can use variables in calculations and operations',
      assessment: 'Student can perform mathematical operations, string concatenation, and logical operations using variables',
      level: 2,
      competencyCode: 'TS.1.1',
    },
    // TS.1.2 skills
    {
      code: 'TS.1.2.1',
      title: 'Write sequential statements',
      indicator: 'Can create statements that execute in logical sequence',
      assessment: 'Student can write code where statements execute line-by-line in proper order',
      level: 1,
      competencyCode: 'TS.1.2',
    },
    {
      code: 'TS.1.2.2',
      title: 'Implement program flow',
      indicator: 'Can create statements that control program execution',
      assessment: 'Student can structure code with proper indentation and control flow understanding',
      level: 2,
      competencyCode: 'TS.1.2',
    },
    {
      code: 'TS.1.2.3',
      title: 'Debug statements',
      indicator: 'Can identify and fix errors in program statements',
      assessment: 'Student can locate syntax errors, logic errors, and runtime errors in code',
      level: 2,
      competencyCode: 'TS.1.2',
    },
    // TS.1.3 skills
    {
      code: 'TS.1.3.1',
      title: 'Create if/else statements',
      indicator: 'Can implement basic conditional logic with if/else',
      assessment: 'Student can write simple decision-making code using if, elif, and else statements',
      level: 2,
      competencyCode: 'TS.1.3',
    },
    {
      code: 'TS.1.3.2',
      title: 'Use comparison operators',
      indicator: 'Can apply comparison and logical operators effectively',
      assessment: 'Student can use ==, !=, <, >, <=, >=, and, or, not in conditional statements',
      level: 2,
      competencyCode: 'TS.1.3',
    },
    {
      code: 'TS.1.3.3',
      title: 'Build complex conditionals',
      indicator: 'Can create nested and compound conditional statements',
      assessment: 'Student can build multi-layered decision trees and complex boolean logic',
      level: 3,
      competencyCode: 'TS.1.3',
    },
    // TS.1.4 skills
    {
      code: 'TS.1.4.1',
      title: 'Implement loops',
      indicator: 'Can create and use for/while loops to reduce code repetition',
      assessment: 'Student can identify repetitive tasks and implement appropriate loop structures',
      level: 2,
      competencyCode: 'TS.1.4',
    },
    {
      code: 'TS.1.4.2',
      title: 'Create functions',
      indicator: 'Can define and call user-defined functions with parameters',
      assessment: 'Student can write reusable code blocks with parameters and return values',
      level: 2,
      competencyCode: 'TS.1.4',
    },
    {
      code: 'TS.1.4.3',
      title: 'Apply optimization principles',
      indicator: 'Can identify and eliminate redundant code using DRY principles',
      assessment: 'Student can refactor code to improve efficiency and maintainability',
      level: 3,
      competencyCode: 'TS.1.4',
    },
  ];

  for (const skill of skills) {
    const competency = createdCompetencies.find(c => c.code === skill.competencyCode);
    if (competency) {
      const createdSkill = await prisma.skill.upsert({
        where: { code: skill.code },
        update: {},
        create: {
          code: skill.code,
          title: skill.title,
          indicator: skill.indicator,
          assessment: skill.assessment,
          level: skill.level,
          competencyId: competency.id,
        },
      });
      console.log(`✅ Created skill: ${createdSkill.title} (Level ${createdSkill.level})`);
    }
  }

  // Seed learning resources
  console.log('🌱 Seeding learning resources...');
  
  const sampleLearningResources = [
    {
      title: 'JavaScript Fundamentals - MDN',
      description: 'Complete guide to JavaScript basics including variables, functions, and control flow',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      resourceType: 'DOCUMENTATION',
      competencyCodes: ['TS.1.1.1', 'TS.1.1.2', 'TS.1.2.1'],
      difficulty: 'BEGINNER',
      estimatedMinutes: 120,
      provider: 'MDN',
      rating: 4.8
    },
    {
      title: 'Programming Logic and Flow Control',
      description: 'Interactive tutorial on conditional statements and loops',
      url: 'https://www.codecademy.com/learn/introduction-to-javascript',
      resourceType: 'COURSE',
      competencyCodes: ['TS.1.3.1', 'TS.1.3.2', 'TS.1.4.1'],
      difficulty: 'BEGINNER',
      estimatedMinutes: 180,
      provider: 'Codecademy',
      rating: 4.5
    },
    {
      title: 'Functions and Code Organization',
      description: 'Learn to write clean, reusable code with functions',
      url: 'https://javascript.info/function-basics',
      resourceType: 'TUTORIAL',
      competencyCodes: ['TS.1.4.2', 'TS.1.4.3'],
      difficulty: 'INTERMEDIATE',
      estimatedMinutes: 90,
      provider: 'JavaScript.info',
      rating: 4.7
    }
  ];

  for (const resource of sampleLearningResources) {
    // Check if resource already exists
    const existingResource = await prisma.learningResource.findFirst({
      where: { url: resource.url }
    });

    if (!existingResource) {
      await prisma.learningResource.create({
        data: resource
      });
      console.log('✅ Created learning resource:', resource.title);
    } else {
      console.log('⏭️  Learning resource already exists:', resource.title);
    }
  }

  console.log('🎉 Database seeded successfully!');
  console.log(`
📊 Summary:
- 1 Domain: ${domain.title}
- ${createdCompetencies.length} Competencies
- ${skills.length} Skills
  - Level 1: ${skills.filter(s => s.level === 1).length} skills
  - Level 2: ${skills.filter(s => s.level === 2).length} skills
  - Level 3: ${skills.filter(s => s.level === 3).length} skills
- ${sampleLearningResources.length} Learning Resources
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });