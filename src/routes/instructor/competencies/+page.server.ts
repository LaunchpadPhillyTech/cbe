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
  
  // Load complete competency framework
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: {
            orderBy: {
              code: 'asc'
            }
          },
          _count: {
            select: {
              assignments: true
            }
          }
        },
        orderBy: {
          code: 'asc'
        }
      }
    },
    orderBy: {
      code: 'asc'
    }
  });
  
  // Calculate stats
  const stats = {
    totalDomains: domains.length,
    totalCompetencies: domains.reduce((acc, domain) => acc + domain.competencies.length, 0),
    totalSkills: domains.reduce((acc, domain) => 
      acc + domain.competencies.reduce((compAcc, comp) => compAcc + comp.skills.length, 0), 0),
    totalAssignments: domains.reduce((acc, domain) => 
      acc + domain.competencies.reduce((compAcc, comp) => compAcc + comp._count.assignments, 0), 0)
  };
  
  return {
    user: session.user,
    domains,
    stats
  };
};