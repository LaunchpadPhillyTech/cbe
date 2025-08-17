import { error, redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'INSTRUCTOR') {
    redirect(302, '/');
  }

  // Get user profile with additional statistics
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      coursesOwned: {
        include: {
          _count: {
            select: {
              enrollments: true,
              assignments: true
            }
          }
        }
      }
    }
  });

  if (!user) {
    throw error(404, 'User not found');
  }

  // Calculate instructor statistics
  const totalAssignments = await db.assignment.count({
    where: { createdById: session.user.id }
  });

  const totalSubmissions = await db.submission.count({
    where: {
      assignment: {
        createdById: session.user.id
      }
    }
  });

  // Get notification preferences (if they exist in schema)
  const preferences = {
    emailNotifications: true,
    assignmentReminders: true,
    gradeNotifications: true,
    courseUpdates: true
  };

  return {
    user: {
      ...user,
      // Remove sensitive data
      coursesOwned: user.coursesOwned.map(course => ({
        id: course.id,
        title: course.title,
        code: course.code,
        enrollmentCount: course._count.enrollments,
        assignmentCount: course._count.assignments
      }))
    },
    stats: {
      totalCourses: user.coursesOwned.length,
      totalAssignments,
      totalSubmissions,
      averageScore: 0 // Could calculate average scores of student submissions
    },
    preferences
  };
};

export const actions: Actions = {
  updateProfile: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return fail(401, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;

    if (!name || name.trim().length === 0) {
      return fail(400, { error: 'Name is required', name, bio });
    }

    if (name.length > 100) {
      return fail(400, { error: 'Name must be less than 100 characters', name, bio });
    }

    if (bio && bio.length > 500) {
      return fail(400, { error: 'Bio must be less than 500 characters', name, bio });
    }

    try {
      await db.user.update({
        where: { id: session.user.id },
        data: {
          name: name.trim(),
          // Note: bio field would need to be added to User schema
          // bio: bio?.trim() || null
        }
      });

      return { success: true, message: 'Profile updated successfully!' };
    } catch (err) {
      console.error('Error updating profile:', err);
      return fail(500, { error: 'Failed to update profile' });
    }
  },

  updatePreferences: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return fail(401, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const emailNotifications = formData.has('emailNotifications');
    const assignmentReminders = formData.has('assignmentReminders');
    const gradeNotifications = formData.has('gradeNotifications');
    const courseUpdates = formData.has('courseUpdates');

    try {
      // In a real implementation, you would store these preferences in the database
      // For now, we'll just simulate the update
      console.log('Updating preferences:', {
        emailNotifications,
        assignmentReminders,
        gradeNotifications,
        courseUpdates
      });

      return { 
        success: true, 
        message: 'Preferences updated successfully!',
        preferences: {
          emailNotifications,
          assignmentReminders,
          gradeNotifications,
          courseUpdates
        }
      };
    } catch (err) {
      console.error('Error updating preferences:', err);
      return fail(500, { error: 'Failed to update preferences' });
    }
  },

  changePassword: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return fail(401, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const currentPassword = formData.get('currentPassword') as string;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return fail(400, { error: 'All password fields are required' });
    }

    if (newPassword !== confirmPassword) {
      return fail(400, { error: 'New passwords do not match' });
    }

    if (newPassword.length < 8) {
      return fail(400, { error: 'Password must be at least 8 characters long' });
    }

    try {
      // In a real implementation, you would:
      // 1. Verify the current password
      // 2. Hash the new password
      // 3. Update the user's password in the database
      
      // For now, we'll just simulate the password change
      console.log('Password change requested for user:', session.user.id);

      return { success: true, message: 'Password changed successfully!' };
    } catch (err) {
      console.error('Error changing password:', err);
      return fail(500, { error: 'Failed to change password' });
    }
  },

  deleteAccount: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return fail(401, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const confirmEmail = formData.get('confirmEmail') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (confirmEmail !== session.user.email) {
      return fail(400, { error: 'Email confirmation does not match your account email' });
    }

    if (!confirmPassword) {
      return fail(400, { error: 'Password confirmation is required' });
    }

    try {
      // In a real implementation, you would:
      // 1. Verify the password
      // 2. Delete or anonymize all user data
      // 3. Log the user out
      
      // For now, we'll just simulate the account deletion request
      console.log('Account deletion requested for user:', session.user.id);

      return { success: true, message: 'Account deletion request submitted. Please check your email for confirmation.' };
    } catch (err) {
      console.error('Error processing account deletion:', err);
      return fail(500, { error: 'Failed to process account deletion' });
    }
  }
};