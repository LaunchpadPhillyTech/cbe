import { error, redirect } from '@sveltejs/kit';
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

  // Load learning resources with usage statistics
  const resources = await db.learningResource.findMany({
    where: { isActive: true },
    orderBy: [
      { rating: 'desc' },
      { usageCount: 'desc' }
    ]
  });

  // Get all competency codes for the dropdown
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: true
        }
      }
    },
    orderBy: { code: 'asc' }
  });

  const allCompetencies = domains.flatMap(domain => 
    domain.competencies.flatMap(competency => 
      competency.skills.map(skill => ({
        code: skill.code,
        title: `${skill.code} - ${skill.title}`,
        domain: domain.title,
        competency: competency.title
      }))
    )
  );

  return {
    resources,
    learningResources: resources,
    competencies: allCompetencies
  };
};