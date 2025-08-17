import { error, redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

// Default system configurations
const DEFAULT_CONFIGS = [
  // Authentication Settings
  { key: 'auth.session_timeout', value: 30, category: 'auth', description: 'Session timeout in days' },
  { key: 'auth.require_email_verification', value: false, category: 'auth', description: 'Require email verification for new accounts' },
  { key: 'auth.google_oauth_enabled', value: true, category: 'auth', description: 'Enable Google OAuth login' },
  
  // Email Settings
  { key: 'email.smtp_host', value: '', category: 'email', description: 'SMTP server hostname' },
  { key: 'email.smtp_port', value: 587, category: 'email', description: 'SMTP server port' },
  { key: 'email.smtp_secure', value: false, category: 'email', description: 'Use secure SMTP connection (TLS)' },
  { key: 'email.from_address', value: 'noreply@cbe-platform.com', category: 'email', description: 'Default sender email address' },
  
  // Assignment Settings
  { key: 'assignments.default_due_days', value: 7, category: 'assignment', description: 'Default assignment due date (days from creation)' },
  { key: 'assignments.allow_late_submissions', value: true, category: 'assignment', description: 'Allow late submissions by default' },
  { key: 'assignments.max_file_size_mb', value: 10, category: 'assignment', description: 'Maximum file upload size in MB' },
  
  // Platform Branding
  { key: 'branding.platform_name', value: 'CBE Platform', category: 'branding', description: 'Platform display name', isPublic: true },
  { key: 'branding.primary_color', value: '#3B82F6', category: 'branding', description: 'Primary brand color', isPublic: true },
  { key: 'branding.logo_url', value: '', category: 'branding', description: 'Platform logo URL', isPublic: true },
  
  // Security Settings
  { key: 'security.password_min_length', value: 8, category: 'security', description: 'Minimum password length' },
  { key: 'security.require_password_symbols', value: false, category: 'security', description: 'Require symbols in passwords' },
  { key: 'security.max_login_attempts', value: 5, category: 'security', description: 'Maximum failed login attempts before lockout' },
  
  // Feature Toggles
  { key: 'features.quiz_system_enabled', value: true, category: 'features', description: 'Enable quiz and assessment features', isPublic: true },
  { key: 'features.attendance_tracking', value: true, category: 'features', description: 'Enable attendance tracking', isPublic: true },
  { key: 'features.ai_feedback', value: true, category: 'features', description: 'Enable AI-powered feedback', isPublic: true },
  { key: 'features.learning_resources', value: true, category: 'features', description: 'Enable learning resources module', isPublic: true }
];

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (session.user.role !== 'ADMIN') {
    redirect(302, '/');
  }

  // Load all system configurations (with error handling)
  let configs = [];
  try {
    configs = await db.systemConfiguration.findMany({
      orderBy: [
        { category: 'asc' },
        { key: 'asc' }
      ]
    });
  } catch (error) {
    console.error('SystemConfiguration table may not exist:', error);
    configs = [];
  }

  // If no configs exist, create defaults (with error handling)
  if (configs.length === 0) {
    try {
      await db.systemConfiguration.createMany({
        data: DEFAULT_CONFIGS.map(config => ({
          key: config.key,
          value: config.value,
          category: config.category,
          description: config.description,
          isPublic: config.isPublic || false
        }))
      });

      // Reload configs after creating defaults
      configs = await db.systemConfiguration.findMany({
        orderBy: [
          { category: 'asc' },
          { key: 'asc' }
        ]
      });
    } catch (error) {
      console.error('Failed to create default configurations:', error);
      // Return empty config array with warning
      return {
        session,
        configurations: [],
        error: 'Database not migrated - SystemConfiguration table missing'
      };
    }
  }

  return {
    session,
    configurations: configs
  };
};

export const actions: Actions = {
  updateConfiguration: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const configId = formData.get('configId') as string;
    const value = formData.get('value');

    if (!configId || value === null) {
      return fail(400, { error: 'Invalid configuration ID or value' });
    }

    try {
      // Get current configuration for audit log
      const currentConfig = await db.systemConfiguration.findUnique({
        where: { id: configId }
      });

      if (!currentConfig) {
        return fail(404, { error: 'Configuration not found' });
      }

      // Parse value based on current type
      let parsedValue;
      const currentValue = currentConfig.value;
      
      if (typeof currentValue === 'boolean') {
        parsedValue = value === 'true';
      } else if (typeof currentValue === 'number') {
        parsedValue = Number(value);
        if (isNaN(parsedValue)) {
          return fail(400, { error: 'Invalid numeric value' });
        }
      } else {
        parsedValue = value.toString();
      }

      // Update configuration
      await db.systemConfiguration.update({
        where: { id: configId },
        data: { value: parsedValue }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
          data: {
            userId: session.user.id,
            userEmail: session.user.email!,
            action: 'configuration_updated',
            entityType: 'SystemConfiguration',
            entityId: configId,
            oldValues: { value: currentValue },
            newValues: { value: parsedValue },
            details: {
              configKey: currentConfig.key,
              category: currentConfig.category,
              updatedBy: session.user.email
            }
          }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Configuration updated successfully' };
    } catch (err) {
      console.error('Failed to update configuration:', err);
      return fail(500, { error: 'Failed to update configuration' });
    }
  },

  addConfiguration: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const key = formData.get('key') as string;
    const value = formData.get('value') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const isPublic = formData.get('isPublic') === 'on';

    if (!key || !value || !category) {
      return fail(400, { error: 'Key, value, and category are required' });
    }

    try {
      // Check if key already exists
      const existingConfig = await db.systemConfiguration.findUnique({
        where: { key }
      });

      if (existingConfig) {
        return fail(400, { error: 'Configuration key already exists' });
      }

      // Parse value based on type hints
      let parsedValue: any = value;
      if (value === 'true' || value === 'false') {
        parsedValue = value === 'true';
      } else if (!isNaN(Number(value)) && value.trim() !== '') {
        parsedValue = Number(value);
      }

      // Create new configuration
      const newConfig = await db.systemConfiguration.create({
        data: {
          key,
          value: parsedValue,
          category,
          description: description || null,
          isPublic
        }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
          data: {
            userId: session.user.id,
            userEmail: session.user.email!,
            action: 'configuration_created',
            entityType: 'SystemConfiguration',
            entityId: newConfig.id,
            oldValues: null,
            newValues: {
              key,
              value: parsedValue,
              category,
              description,
              isPublic
            },
            details: {
              createdBy: session.user.email
            }
          }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Configuration added successfully' };
    } catch (err) {
      console.error('Failed to add configuration:', err);
      return fail(500, { error: 'Failed to add configuration' });
    }
  },

  deleteConfiguration: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const configId = formData.get('configId') as string;

    if (!configId) {
      return fail(400, { error: 'Invalid configuration ID' });
    }

    try {
      // Get configuration data for audit log
      const configToDelete = await db.systemConfiguration.findUnique({
        where: { id: configId }
      });

      if (!configToDelete) {
        return fail(404, { error: 'Configuration not found' });
      }

      // Delete configuration
      await db.systemConfiguration.delete({
        where: { id: configId }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
          data: {
            userId: session.user.id,
            userEmail: session.user.email!,
            action: 'configuration_deleted',
            entityType: 'SystemConfiguration',
            entityId: configId,
            oldValues: {
              key: configToDelete.key,
              value: configToDelete.value,
              category: configToDelete.category,
              description: configToDelete.description,
              isPublic: configToDelete.isPublic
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

      return { success: true, message: 'Configuration deleted successfully' };
    } catch (err) {
      console.error('Failed to delete configuration:', err);
      return fail(500, { error: 'Failed to delete configuration' });
    }
  },

  resetToDefaults: async ({ locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    try {
      // Delete all existing configurations
      await db.systemConfiguration.deleteMany({});

      // Create default configurations
      await db.systemConfiguration.createMany({
        data: DEFAULT_CONFIGS.map(config => ({
          key: config.key,
          value: config.value,
          category: config.category,
          description: config.description,
          isPublic: config.isPublic || false
        }))
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
          data: {
            userId: session.user.id,
            userEmail: session.user.email!,
            action: 'configurations_reset',
            entityType: 'SystemConfiguration',
            entityId: null,
            oldValues: null,
            newValues: { resetToDefaults: true },
            details: {
              resetBy: session.user.email,
              defaultConfigCount: DEFAULT_CONFIGS.length
            }
          }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Configurations reset to defaults successfully' };
    } catch (err) {
      console.error('Failed to reset configurations:', err);
      return fail(500, { error: 'Failed to reset configurations' });
    }
  }
};