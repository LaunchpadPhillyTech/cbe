import { error, redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (session.user.role !== 'ADMIN') {
    redirect(302, '/');
  }

  // Load all users with their statistics
  const users = await db.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          coursesOwned: true,
          enrollments: true,
          assignments: true,
          submissions: true,
          quizAttempts: true
        }
      }
    },
    orderBy: [
      { role: 'asc' },
      { createdAt: 'desc' }
    ]
  });

  // Get user statistics
  const totalUsers = users.length;
  const usersByRole = users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Recent user registrations (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentUsers = users.filter(user => user.createdAt > thirtyDaysAgo).length;

  return {
    session,
    users: users.map(user => ({
      ...user,
      stats: {
        coursesOwned: user._count.coursesOwned,
        enrollments: user._count.enrollments,
        assignments: user._count.assignments,
        submissions: user._count.submissions,
        quizAttempts: user._count.quizAttempts
      }
    })),
    statistics: {
      total: totalUsers,
      admins: usersByRole.ADMIN || 0,
      instructors: usersByRole.INSTRUCTOR || 0,
      students: usersByRole.STUDENT || 0,
      recentRegistrations: recentUsers
    }
  };
};

export const actions: Actions = {
  updateUserRole: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const userId = formData.get('userId') as string;
    const newRole = formData.get('role') as 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';

    if (!userId || !newRole || !['ADMIN', 'INSTRUCTOR', 'STUDENT'].includes(newRole)) {
      return fail(400, { error: 'Invalid user ID or role' });
    }

    // Prevent admin from demoting themselves
    if (userId === session.user.id && newRole !== 'ADMIN') {
      return fail(400, { error: 'Cannot change your own admin role' });
    }

    try {
      // Get current user data for audit log
      const currentUser = await db.user.findUnique({
        where: { id: userId },
        select: { email: true, role: true }
      });

      if (!currentUser) {
        return fail(404, { error: 'User not found' });
      }

      // Update user role
      await db.user.update({
        where: { id: userId },
        data: { role: newRole }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'user_role_changed',
          entityType: 'User',
          entityId: userId,
          oldValues: { role: currentUser.role },
          newValues: { role: newRole },
          details: {
            targetUserEmail: currentUser.email,
            changedBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: `User role updated to ${newRole}` };
    } catch (err) {
      console.error('Failed to update user role:', err);
      return fail(500, { error: 'Failed to update user role' });
    }
  },

  deleteUser: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const userId = formData.get('userId') as string;

    if (!userId) {
      return fail(400, { error: 'Invalid user ID' });
    }

    // Prevent admin from deleting themselves
    if (userId === session.user.id) {
      return fail(400, { error: 'Cannot delete your own account' });
    }

    try {
      // Get user data for audit log
      const userToDelete = await db.user.findUnique({
        where: { id: userId },
        select: { email: true, role: true, name: true }
      });

      if (!userToDelete) {
        return fail(404, { error: 'User not found' });
      }

      // Delete user (this will cascade to related records)
      await db.user.delete({
        where: { id: userId }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'user_deleted',
          entityType: 'User',
          entityId: userId,
          oldValues: {
            email: userToDelete.email,
            role: userToDelete.role,
            name: userToDelete.name
          },
          newValues: null,
          details: {
            deletedBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'User deleted successfully' };
    } catch (err) {
      console.error('Failed to delete user:', err);
      return fail(500, { error: 'Failed to delete user' });
    }
  },

  bulkUpdateRoles: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const userIds = formData.getAll('userIds') as string[];
    const newRole = formData.get('role') as 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';

    if (!userIds.length || !newRole || !['ADMIN', 'INSTRUCTOR', 'STUDENT'].includes(newRole)) {
      return fail(400, { error: 'Invalid user IDs or role' });
    }

    // Prevent admin from changing their own role in bulk operation
    if (userIds.includes(session.user.id) && newRole !== 'ADMIN') {
      return fail(400, { error: 'Cannot change your own admin role' });
    }

    try {
      // Get current user data for audit logs
      const currentUsers = await db.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true, role: true }
      });

      // Update all users
      await db.user.updateMany({
        where: { id: { in: userIds } },
        data: { role: newRole }
      });

      // Create audit log entries
      const auditLogs = currentUsers.map(user => ({
        userId: session.user.id,
        userEmail: session.user.email!,
        action: 'bulk_role_update',
        entityType: 'User',
        entityId: user.id,
        oldValues: { role: user.role },
        newValues: { role: newRole },
        details: {
          targetUserEmail: user.email,
          bulkOperation: true,
          changedBy: session.user.email
        }
      }));

      await db.auditLog.createMany({
        data: auditLogs
      });

      return { success: true, message: `Updated ${userIds.length} users to ${newRole}` };
    } catch (err) {
      console.error('Failed to bulk update user roles:', err);
      return fail(500, { error: 'Failed to update user roles' });
    }
  }
};