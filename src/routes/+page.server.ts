import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  // Load a sample of learning resources to show on homepage
  const learningResources = await db.learningResource.findMany({
    where: { isActive: true },
    orderBy: [
      { rating: 'desc' },
      { usageCount: 'desc' }
    ],
    take: 6 // Show top 6 resources on homepage
  });

  return {
    session,
    learningResources
  };
};