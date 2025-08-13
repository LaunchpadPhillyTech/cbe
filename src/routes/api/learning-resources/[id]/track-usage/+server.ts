import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ params, locals }) => {
  try {
    const session = await locals.auth?.();
    if (!session?.user?.id) {
      return error(401, 'Unauthorized');
    }

    const resourceId = params.id;

    if (!resourceId) {
      return error(400, 'Resource ID is required');
    }

    // Increment usage count
    await db.learningResource.update({
      where: { id: resourceId },
      data: {
        usageCount: { increment: 1 }
      }
    });

    return json({ success: true });

  } catch (err) {
    console.error('Resource tracking error:', err);
    return error(500, 'Failed to track resource usage');
  }
};