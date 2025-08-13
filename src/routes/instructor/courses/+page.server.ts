import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, url }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  // Get selected course from URL
  const selectedCourseId = url.searchParams.get('courseId');
  const activeTab = url.searchParams.get('tab') || 'content';

  // Get instructor's courses with comprehensive data
  const courses = await db.course.findMany({
    where: { instructorId: session.user.id },
    include: {
      enrollments: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      },
      content: {
        orderBy: { order: 'asc' },
        include: {
          createdBy: {
            select: { name: true }
          }
        }
      },
      modules: {
        orderBy: { order: 'asc' },
        include: {
          contents: {
            orderBy: { order: 'asc' },
            include: {
              content: {
                include: {
                  createdBy: {
                    select: { name: true }
                  }
                }
              }
            }
          }
        }
      },
      assignments: {
        select: {
          id: true,
          title: true,
          isPublished: true,
          createdAt: true
        }
      },
      _count: {
        select: {
          enrollments: true,
          assignments: true,
          content: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // If no courses exist, return empty state
  if (courses.length === 0) {
    return {
      courses: [],
      selectedCourse: null,
      activeTab,
      stats: {
        totalCourses: 0,
        totalStudents: 0,
        totalContent: 0,
        totalAssignments: 0
      }
    };
  }

  // Select the first course if none is selected or if selected course not found
  const selectedCourse = selectedCourseId 
    ? courses.find(c => c.id === selectedCourseId) || courses[0]
    : courses[0];

  // Calculate overall statistics
  const stats = {
    totalCourses: courses.length,
    totalStudents: courses.reduce((sum, course) => sum + course._count.enrollments, 0),
    totalContent: courses.reduce((sum, course) => sum + course._count.content, 0),
    totalAssignments: courses.reduce((sum, course) => sum + course._count.assignments, 0)
  };

  return {
    courses,
    selectedCourse,
    activeTab,
    stats
  };
};

export const actions: Actions = {
  createCourse: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const code = formData.get('code') as string;

    if (!title || !code) {
      throw error(400, 'Title and course code are required');
    }

    try {
      const course = await db.course.create({
        data: {
          title,
          description: description || '',
          code,
          instructorId: session.user.id
        }
      });

      return { success: true, courseId: course.id };
    } catch (err) {
      console.error('Error creating course:', err);
      throw error(500, 'Failed to create course');
    }
  },

  createContent: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const courseId = formData.get('courseId') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const type = formData.get('type') as string;
    const markdownContent = formData.get('markdownContent') as string;

    if (!courseId || !title || !type || !markdownContent) {
      throw error(400, 'Missing required fields');
    }

    try {
      // Get next order number for this course
      const lastContent = await db.courseContent.findFirst({
        where: { courseId },
        orderBy: { order: 'desc' }
      });

      const nextOrder = (lastContent?.order || 0) + 1;

      // Parse markdown content to JSON structure (similar to quiz parsing)
      const jsonContent = {
        title,
        description,
        type,
        sections: parseMarkdownToSections(markdownContent)
      };

      const content = await db.courseContent.create({
        data: {
          courseId,
          title,
          description,
          type: type as any,
          order: nextOrder,
          markdownContent,
          jsonContent,
          createdById: session.user.id,
          isPublished: true
        }
      });

      return { success: true, contentId: content.id };
    } catch (err) {
      console.error('Error creating content:', err);
      throw error(500, 'Failed to create content');
    }
  },

  addStudents: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const courseId = formData.get('courseId') as string;
    const studentEmails = formData.get('studentEmails') as string;

    if (!courseId || !studentEmails) {
      throw error(400, 'Course ID and student emails are required');
    }

    try {
      const emails = studentEmails.split('\n').map(email => email.trim()).filter(email => email);
      const results = [];

      for (const email of emails) {
        try {
          // Find or create user
          let student = await db.user.findUnique({ where: { email } });
          
          if (!student) {
            // Create new student user
            student = await db.user.create({
              data: {
                email,
                name: email.split('@')[0], // Use email prefix as default name
                role: 'STUDENT'
              }
            });
          }

          // Check if already enrolled
          const existingEnrollment = await db.courseEnrollment.findUnique({
            where: {
              courseId_studentId: {
                courseId,
                studentId: student.id
              }
            }
          });

          if (!existingEnrollment) {
            await db.courseEnrollment.create({
              data: {
                courseId,
                studentId: student.id
              }
            });
            results.push({ email, status: 'added', name: student.name });
          } else {
            results.push({ email, status: 'already_enrolled', name: student.name });
          }
        } catch (studentError) {
          console.error(`Error processing student ${email}:`, studentError);
          results.push({ email, status: 'error', error: 'Failed to process' });
        }
      }

      return { success: true, results };
    } catch (err) {
      console.error('Error adding students:', err);
      throw error(500, 'Failed to add students');
    }
  },

  removeStudent: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const courseId = formData.get('courseId') as string;
    const studentId = formData.get('studentId') as string;

    if (!courseId || !studentId) {
      throw error(400, 'Course ID and student ID are required');
    }

    try {
      await db.courseEnrollment.delete({
        where: {
          courseId_studentId: {
            courseId,
            studentId
          }
        }
      });

      return { success: true };
    } catch (err) {
      console.error('Error removing student:', err);
      throw error(500, 'Failed to remove student');
    }
  },

  generateContent: async ({ request, locals, fetch }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      throw error(401, 'Unauthorized');
    }

    const formData = await request.formData();
    const topic = formData.get('topic') as string;
    const contentType = formData.get('contentType') as string;
    const level = formData.get('level') as string;

    if (!topic || !contentType) {
      throw error(400, 'Topic and content type are required');
    }

    try {
      // Call the AI content generation API
      const response = await fetch('/api/generate-course-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ topic, contentType, level })
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      const result = await response.json();
      
      return { success: true, content: result.content };
    } catch (err) {
      console.error('Error generating content:', err);
      throw error(500, 'Failed to generate content');
    }
  }
};

// Helper function to parse markdown into structured sections
function parseMarkdownToSections(markdown: string) {
  const sections = [];
  const lines = markdown.split('\n');
  let currentSection = null;
  let currentContent = [];

  for (const line of lines) {
    if (line.startsWith('#')) {
      // Save previous section
      if (currentSection) {
        sections.push({
          ...currentSection,
          content: currentContent.join('\n')
        });
      }
      
      // Start new section
      const level = line.match(/^#+/)?.[0].length || 1;
      const title = line.replace(/^#+\s*/, '');
      currentSection = { level, title, type: 'heading' };
      currentContent = [];
    } else if (line.trim() !== '') {
      currentContent.push(line);
    }
  }

  // Save final section
  if (currentSection) {
    sections.push({
      ...currentSection,
      content: currentContent.join('\n')
    });
  }

  return sections;
}

// Placeholder for AI content generation
async function generateAIContent(topic: string, contentType: string, level: string) {
  // This would integrate with OpenAI API
  return {
    title: `${contentType}: ${topic}`,
    markdown: `# ${topic}\n\n## Introduction\n\nThis is AI-generated content about ${topic} at ${level} level.\n\n## Key Concepts\n\n- Concept 1\n- Concept 2\n- Concept 3\n\n## Summary\n\nSummary of the key points covered.`,
    type: contentType
  };
}