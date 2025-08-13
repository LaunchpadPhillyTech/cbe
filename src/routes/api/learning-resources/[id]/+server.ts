import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const PUT: RequestHandler = async ({ params, request, locals }) => {
  try {
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const resourceId = params.id;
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

    const resource = await db.learningResource.update({
      where: { id: resourceId },
      data: {
        title,
        description,
        url,
        resourceType,
        competencyCodes: competencyCodes || [],
        difficulty,
        estimatedMinutes,
        provider,
        updatedAt: new Date()
      }
    });

    return json({
      success: true,
      resource
    });

  } catch (err) {
    console.error('Learning resource update error:', err);
    return error(500, 'Failed to update learning resource');
  }
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  try {
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const resourceId = params.id;

    // Soft delete by setting isActive to false
    await db.learningResource.update({
      where: { id: resourceId },
      data: { isActive: false }
    });

    return json({ success: true });

  } catch (err) {
    console.error('Learning resource deletion error:', err);
    return error(500, 'Failed to delete learning resource');
  }
};