import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }
  
  // Load all competency framework data for indicator selection
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: {
            orderBy: { code: 'asc' }
          }
        },
        orderBy: { code: 'asc' }
      }
    },
    orderBy: { code: 'asc' }
  });
  
  // Load existing assignments for this instructor
  const assignments = await db.assignment.findMany({
    where: {
      createdById: session.user.id
    },
    include: {
      course: {
        select: {
          title: true,
          code: true
        }
      },
      competency: {
        select: {
          code: true,
          title: true
        }
      },
      skill: {
        select: {
          code: true,
          title: true,
          level: true
        }
      },
      _count: {
        select: {
          submissions: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  // Load instructor's courses for assignment creation with enrolled students
  const courses = await db.course.findMany({
    where: {
      instructorId: session.user.id
    },
    select: {
      id: true,
      title: true,
      code: true,
      isActive: true,
      enrollments: {
        select: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          student: {
            name: 'asc'
          }
        }
      }
    },
    orderBy: {
      title: 'asc'
    }
  });
  
  return {
    user: session.user,
    domains,
    assignments,
    courses
  };
};