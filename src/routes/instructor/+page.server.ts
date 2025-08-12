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
  
  // Load competency framework overview
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: true,
          _count: {
            select: {
              assignments: true
            }
          }
        }
      }
    },
    orderBy: {
      code: 'asc'
    }
  });
  
  return {
    user: session.user,
    domains
  };
};