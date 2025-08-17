import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  // Load all active learning resources
  const learningResources = await db.learningResource.findMany({
    where: { isActive: true },
    orderBy: [
      { rating: 'desc' },
      { usageCount: 'desc' },
      { title: 'asc' }
    ]
  });

  return {
    session,
    learningResources
  };
};