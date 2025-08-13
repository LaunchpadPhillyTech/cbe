import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const {
      title,
      description,
      url,
      resourceType,
      competencyCodes,
      difficulty,
      estimatedMinutes,
      provider
    } = await request.json();

    if (!title || !description || !url) {
      return error(400, 'Missing required fields');
    }

    const resource = await db.learningResource.create({
      data: {
        title,
        description,
        url,
        resourceType,
        competencyCodes: competencyCodes || [],
        difficulty,
        estimatedMinutes,
        provider
      }
    });

    return json({
      success: true,
      resource
    });

  } catch (err) {
    console.error('Learning resource creation error:', err);
    return error(500, 'Failed to create learning resource');
  }
};