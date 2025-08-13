import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ params, locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    throw error(401, 'Unauthorized');
  }

  try {
    const content = await db.courseContent.findUnique({
      where: { id: params.id },
      include: {
        course: {
          include: {
            instructor: {
              select: { name: true, email: true }
            },
            enrollments: {
              where: { studentId: session.user.id },
              select: { id: true }
            }
          }
        },
        createdBy: {
          select: { name: true }
        }
      }
    });

    if (!content) {
      throw error(404, 'Content not found');
    }

    // Check if user has access to this content
    const hasAccess = 
      session.user.role === 'ADMIN' ||
      content.course.instructorId === session.user.id ||
      content.course.enrollments.length > 0; // Student is enrolled

    if (!hasAccess) {
      throw error(403, 'Access denied');
    }

    // Only show published content to students
    if (session.user.role === 'STUDENT' && !content.isPublished) {
      throw error(404, 'Content not available');
    }

    return {
      content: {
        id: content.id,
        title: content.title,
        description: content.description,
        type: content.type,
        jsonContent: content.jsonContent,
        markdownContent: content.markdownContent,
        createdAt: content.createdAt,
        createdBy: content.createdBy.name
      },
      course: {
        title: content.course.title,
        code: content.course.code,
        instructor: content.course.instructor.name
      },
      userRole: session.user.role
    };
  } catch (err) {
    console.error('Error loading content:', err);
    throw error(500, 'Failed to load content');
  }
};