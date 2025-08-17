import { redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, url }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'STUDENT') {
    redirect(302, '/');
  }

  // Get filter parameters
  const statusFilter = url.searchParams.get('status') || 'all';
  const typeFilter = url.searchParams.get('type') || 'all';

  // Build notification filters
  const where: any = { userId: session.user.id };

  if (statusFilter === 'unread') {
    where.isRead = false;
  } else if (statusFilter === 'read') {
    where.isRead = true;
  }

  if (typeFilter !== 'all') {
    where.type = typeFilter.toUpperCase();
  }

  // Get notifications with pagination
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  const [notifications, totalCount] = await Promise.all([
    db.notification.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      skip,
      take: limit
    }),
    db.notification.count({ where })
  ]);

  // Get statistics
  const stats = await db.notification.groupBy({
    by: ['type'],
    where: { userId: session.user.id },
    _count: { id: true }
  });

  const unreadCount = await db.notification.count({
    where: { 
      userId: session.user.id,
      isRead: false
    }
  });

  // Process stats
  const typeStats = stats.reduce((acc, stat) => {
    acc[stat.type.toLowerCase()] = stat._count.id;
    return acc;
  }, {} as Record<string, number>);

  const totalNotifications = stats.reduce((sum, stat) => sum + stat._count.id, 0);

  return {
    user: session.user,
    notifications,
    stats: {
      total: totalNotifications,
      unread: unreadCount,
      read: totalNotifications - unreadCount,
      assignment: typeStats.assignment || 0,
      grade: typeStats.grade || 0,
      course: typeStats.course || 0,
      system: typeStats.system || 0
    },
    filters: {
      status: statusFilter,
      type: typeFilter
    },
    pagination: {
      page,
      limit,
      total: totalCount,
      pages: Math.ceil(totalCount / limit)
    }
  };
};

export const actions: Actions = {
  markAsRead: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      return { success: false, error: 'Unauthorized' };
    }

    const formData = await request.formData();
    const notificationId = formData.get('notificationId') as string;

    if (!notificationId) {
      return { success: false, error: 'Notification ID is required' };
    }

    try {
      await db.notification.updateMany({
        where: {
          id: notificationId,
          userId: session.user.id,
          isRead: false
        },
        data: {
          isRead: true
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false, error: 'Failed to mark notification as read' };
    }
  },

  markAllAsRead: async ({ locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      return { success: false, error: 'Unauthorized' };
    }

    try {
      await db.notification.updateMany({
        where: {
          userId: session.user.id,
          isRead: false
        },
        data: {
          isRead: true
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return { success: false, error: 'Failed to mark notifications as read' };
    }
  },

  deleteNotification: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      return { success: false, error: 'Unauthorized' };
    }

    const formData = await request.formData();
    const notificationId = formData.get('notificationId') as string;

    if (!notificationId) {
      return { success: false, error: 'Notification ID is required' };
    }

    try {
      await db.notification.deleteMany({
        where: {
          id: notificationId,
          userId: session.user.id
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting notification:', error);
      return { success: false, error: 'Failed to delete notification' };
    }
  }
};