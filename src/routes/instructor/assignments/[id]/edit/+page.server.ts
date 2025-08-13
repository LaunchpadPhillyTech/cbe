import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, params }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  const assignmentId = params.id;

  // Load assignment details with all relationships
  const assignment = await db.assignment.findFirst({
    where: {
      id: assignmentId,
      createdById: session.user.id // Ensure instructor owns the assignment
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          code: true,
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
        }
      },
      competency: {
        select: {
          id: true,
          code: true,
          title: true,
          domain: {
            select: {
              code: true,
              title: true
            }
          }
        }
      },
      skill: {
        select: {
          id: true,
          code: true,
          title: true,
          level: true,
          indicator: true,
          assessment: true
        }
      },
      targets: {
        select: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      },
      quizzes: {
        select: {
          id: true,
          title: true,
          description: true,
          isActive: true
        }
      }
    }
  });

  if (!assignment) {
    error(404, 'Assignment not found or access denied');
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

  // Load instructor's courses for course selection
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
    assignment,
    domains,
    courses
  };
};