import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleLearningResources = [
  // Programming Fundamentals - TS.1.1.x
  {
    title: 'Introduction to Programming - Khan Academy',
    description: 'Learn the basics of programming with interactive exercises and visual examples',
    url: 'https://www.khanacademy.org/computing/intro-to-programming',
    resourceType: 'COURSE',
    competencyCodes: ['TS.1.1.1', 'TS.1.1.2', 'TS.1.1.3'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 180,
    provider: 'Khan Academy',
    rating: 4.5
  },
  {
    title: 'Variables and Data Types - MDN',
    description: 'Comprehensive guide to JavaScript variables, data types, and declarations',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types',
    resourceType: 'DOCUMENTATION',
    competencyCodes: ['TS.1.1.1', 'TS.1.1.2'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 45,
    provider: 'MDN',
    rating: 4.8
  },
  {
    title: 'Operators in JavaScript - W3Schools',
    description: 'Learn about arithmetic, assignment, comparison, and logical operators',
    url: 'https://www.w3schools.com/js/js_operators.asp',
    resourceType: 'TUTORIAL',
    competencyCodes: ['TS.1.1.3'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 30,
    provider: 'W3Schools',
    rating: 4.2
  },

  // Control Structures - TS.1.2.x
  {
    title: 'JavaScript Conditionals - freeCodeCamp',
    description: 'Master if-else statements, switch cases, and ternary operators with practical examples',
    url: 'https://www.freecodecamp.org/news/javascript-if-else-and-if-then-js-conditional-statements/',
    resourceType: 'ARTICLE',
    competencyCodes: ['TS.1.2.1', 'TS.1.2.2'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 25,
    provider: 'freeCodeCamp',
    rating: 4.6
  },
  {
    title: 'Loops in Programming - Codecademy',
    description: 'Interactive lessons on for loops, while loops, and loop control statements',
    url: 'https://www.codecademy.com/learn/introduction-to-javascript',
    resourceType: 'COURSE',
    competencyCodes: ['TS.1.2.2', 'TS.1.2.3'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 120,
    provider: 'Codecademy',
    rating: 4.4
  },

  // Functions - TS.1.3.x
  {
    title: 'JavaScript Functions Deep Dive',
    description: 'Complete guide to function declarations, expressions, arrow functions, and scope',
    url: 'https://javascript.info/function-basics',
    resourceType: 'TUTORIAL',
    competencyCodes: ['TS.1.3.1', 'TS.1.3.2', 'TS.1.3.3'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 60,
    provider: 'JavaScript.info',
    rating: 4.7
  },
  {
    title: 'Function Parameters and Arguments - YouTube',
    description: 'Video tutorial covering parameters, arguments, default values, and rest parameters',
    url: 'https://www.youtube.com/watch?v=function-params-example',
    resourceType: 'VIDEO',
    competencyCodes: ['TS.1.3.2'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 20,
    provider: 'YouTube',
    rating: 4.3
  },

  // Data Structures - TS.1.4.x
  {
    title: 'Arrays in JavaScript - Complete Guide',
    description: 'Everything about JavaScript arrays: creation, manipulation, methods, and iteration',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array',
    resourceType: 'DOCUMENTATION',
    competencyCodes: ['TS.1.4.1', 'TS.1.4.2'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 90,
    provider: 'MDN',
    rating: 4.8
  },
  {
    title: 'Objects and Properties - JavaScript Tutorial',
    description: 'Learn object creation, property access, methods, and object-oriented concepts',
    url: 'https://www.w3schools.com/js/js_objects.asp',
    resourceType: 'TUTORIAL',
    competencyCodes: ['TS.1.4.3'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 45,
    provider: 'W3Schools',
    rating: 4.1
  },

  // Problem Solving - TS.1.5.x
  {
    title: 'Algorithm Thinking and Problem Solving',
    description: 'Develop algorithmic thinking skills with step-by-step problem-solving techniques',
    url: 'https://www.coursera.org/learn/algorithmic-thinking',
    resourceType: 'COURSE',
    competencyCodes: ['TS.1.5.1', 'TS.1.5.2'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 300,
    provider: 'Coursera',
    rating: 4.6
  },
  {
    title: 'Debugging JavaScript Code - Chrome DevTools',
    description: 'Master debugging techniques using browser developer tools and console methods',
    url: 'https://developer.chrome.com/docs/devtools/javascript/',
    resourceType: 'DOCUMENTATION',
    competencyCodes: ['TS.1.5.3'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 75,
    provider: 'Google Chrome',
    rating: 4.5
  },

  // Front-End Technologies - TS.2.x.x
  {
    title: 'HTML & CSS Fundamentals - Mozilla',
    description: 'Complete introduction to HTML structure and CSS styling for beginners',
    url: 'https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web',
    resourceType: 'COURSE',
    competencyCodes: ['TS.2.1.1', 'TS.2.1.2', 'TS.2.1.3'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 240,
    provider: 'Mozilla',
    rating: 4.7
  },
  {
    title: 'Responsive Web Design - freeCodeCamp',
    description: 'Learn to create websites that work on all devices using modern CSS techniques',
    url: 'https://www.freecodecamp.org/learn/responsive-web-design/',
    resourceType: 'COURSE',
    competencyCodes: ['TS.2.2.1', 'TS.2.2.2', 'TS.2.2.3'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 480,
    provider: 'freeCodeCamp',
    rating: 4.8
  },

  // Communication Skills - CCC.1.x.x
  {
    title: 'Critical Thinking in the Digital Age',
    description: 'Develop skills to evaluate information, identify bias, and think critically online',
    url: 'https://www.edx.org/course/critical-thinking-digital-age',
    resourceType: 'COURSE',
    competencyCodes: ['CCC.1.1.1', 'CCC.1.1.2'],
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 180,
    provider: 'edX',
    rating: 4.4
  },
  {
    title: 'Information Literacy Guide',
    description: 'Learn to find, evaluate, and use information effectively in academic and professional contexts',
    url: 'https://guides.library.harvard.edu/information_literacy',
    resourceType: 'ARTICLE',
    competencyCodes: ['CCC.1.2.1', 'CCC.1.2.2', 'CCC.1.2.3'],
    difficulty: 'BEGINNER',
    estimatedMinutes: 60,
    provider: 'Harvard Library',
    rating: 4.6
  }
];

export async function seedLearningResources() {
  console.log('Seeding learning resources...');
  
  for (const resource of sampleLearningResources) {
    await prisma.learningResource.upsert({
      where: { url: resource.url },
      update: resource,
      create: resource
    });
  }
  
  console.log('Learning resources seeding completed!');
}

if (require.main === module) {
  seedLearningResources()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}