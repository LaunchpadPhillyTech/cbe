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

  // Load the complete competency framework
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: {
            orderBy: { level: 'asc' }
          },
          assignments: {
            select: { id: true }
          }
        },
        orderBy: { code: 'asc' }
      }
    },
    orderBy: { code: 'asc' }
  });

  // Calculate usage statistics
  const totalDomains = domains.length;
  const totalCompetencies = domains.reduce((sum, domain) => sum + domain.competencies.length, 0);
  const totalSkills = domains.reduce((sum, domain) => 
    sum + domain.competencies.reduce((compSum, comp) => compSum + comp.skills.length, 0), 0
  );
  
  // Get competencies with assignment usage
  const competenciesWithAssignments = domains.reduce((count, domain) =>
    count + domain.competencies.filter(comp => comp.assignments.length > 0).length, 0
  );

  return {
    session,
    domains: domains.map(domain => ({
      ...domain,
      competencies: domain.competencies.map(comp => ({
        ...comp,
        assignmentCount: comp.assignments.length
      }))
    })),
    statistics: {
      totalDomains,
      totalCompetencies,
      totalSkills,
      competenciesWithAssignments,
      usagePercentage: totalCompetencies > 0 ? Math.round((competenciesWithAssignments / totalCompetencies) * 100) : 0
    }
  };
};

export const actions: Actions = {
  createDomain: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const code = formData.get('code') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;

    if (!code || !title || !description) {
      return fail(400, { error: 'Code, title, and description are required' });
    }

    try {
      // Check if code already exists
      const existingDomain = await db.domain.findUnique({
        where: { code }
      });

      if (existingDomain) {
        return fail(400, { error: 'Domain code already exists' });
      }

      const newDomain = await db.domain.create({
        data: { code, title, description }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
          data: {
            userId: session.user.id,
            userEmail: session.user.email!,
            action: 'domain_created',
            entityType: 'Domain',
            entityId: newDomain.id,
            oldValues: null,
            newValues: { code, title, description },
            details: {
              createdBy: session.user.email
            }
          }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Domain created successfully' };
    } catch (err) {
      console.error('Failed to create domain:', err);
      return fail(500, { error: 'Failed to create domain' });
    }
  },

  updateDomain: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const domainId = formData.get('domainId') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;

    if (!domainId || !title || !description) {
      return fail(400, { error: 'Domain ID, title, and description are required' });
    }

    try {
      // Get current domain for audit log
      const currentDomain = await db.domain.findUnique({
        where: { id: domainId }
      });

      if (!currentDomain) {
        return fail(404, { error: 'Domain not found' });
      }

      await db.domain.update({
        where: { id: domainId },
        data: { title, description }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'domain_updated',
          entityType: 'Domain',
          entityId: domainId,
          oldValues: { title: currentDomain.title, description: currentDomain.description },
          newValues: { title, description },
          details: {
            domainCode: currentDomain.code,
            updatedBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Domain updated successfully' };
    } catch (err) {
      console.error('Failed to update domain:', err);
      return fail(500, { error: 'Failed to update domain' });
    }
  },

  createCompetency: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const domainId = formData.get('domainId') as string;
    const code = formData.get('code') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;

    if (!domainId || !code || !title || !description) {
      return fail(400, { error: 'All fields are required' });
    }

    try {
      // Check if code already exists
      const existingCompetency = await db.competency.findUnique({
        where: { code }
      });

      if (existingCompetency) {
        return fail(400, { error: 'Competency code already exists' });
      }

      const newCompetency = await db.competency.create({
        data: { domainId, code, title, description }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'competency_created',
          entityType: 'Competency',
          entityId: newCompetency.id,
          oldValues: null,
          newValues: { domainId, code, title, description },
          details: {
            createdBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Competency created successfully' };
    } catch (err) {
      console.error('Failed to create competency:', err);
      return fail(500, { error: 'Failed to create competency' });
    }
  },

  createSkill: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const competencyId = formData.get('competencyId') as string;
    const code = formData.get('code') as string;
    const title = formData.get('title') as string;
    const indicator = formData.get('indicator') as string;
    const assessment = formData.get('assessment') as string;
    const level = parseInt(formData.get('level') as string);

    if (!competencyId || !code || !title || !indicator || !assessment || !level) {
      return fail(400, { error: 'All fields are required' });
    }

    if (level < 1 || level > 3) {
      return fail(400, { error: 'Level must be 1, 2, or 3' });
    }

    try {
      // Check if code already exists
      const existingSkill = await db.skill.findUnique({
        where: { code }
      });

      if (existingSkill) {
        return fail(400, { error: 'Skill code already exists' });
      }

      const newSkill = await db.skill.create({
        data: { competencyId, code, title, indicator, assessment, level }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'skill_created',
          entityType: 'Skill',
          entityId: newSkill.id,
          oldValues: null,
          newValues: { competencyId, code, title, indicator, assessment, level },
          details: {
            createdBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { success: true, message: 'Skill created successfully' };
    } catch (err) {
      console.error('Failed to create skill:', err);
      return fail(500, { error: 'Failed to create skill' });
    }
  },

  deleteEntity: async ({ request, locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    const formData = await request.formData();
    const entityType = formData.get('entityType') as 'domain' | 'competency' | 'skill';
    const entityId = formData.get('entityId') as string;

    if (!entityType || !entityId) {
      return fail(400, { error: 'Entity type and ID are required' });
    }

    try {
      let deletedEntity;
      let entityData;

      switch (entityType) {
        case 'domain':
          // Check if domain has competencies
          const domainWithCompetencies = await db.domain.findUnique({
            where: { id: entityId },
            include: { competencies: true }
          });

          if (!domainWithCompetencies) {
            return fail(404, { error: 'Domain not found' });
          }

          if (domainWithCompetencies.competencies.length > 0) {
            return fail(400, { error: 'Cannot delete domain with existing competencies' });
          }

          entityData = domainWithCompetencies;
          deletedEntity = await db.domain.delete({ where: { id: entityId } });
          break;

        case 'competency':
          // Check if competency has skills or assignments
          const competencyWithRelations = await db.competency.findUnique({
            where: { id: entityId },
            include: { skills: true, assignments: true }
          });

          if (!competencyWithRelations) {
            return fail(404, { error: 'Competency not found' });
          }

          if (competencyWithRelations.skills.length > 0 || competencyWithRelations.assignments.length > 0) {
            return fail(400, { error: 'Cannot delete competency with existing skills or assignments' });
          }

          entityData = competencyWithRelations;
          deletedEntity = await db.competency.delete({ where: { id: entityId } });
          break;

        case 'skill':
          // Check if skill has assignments
          const skillWithAssignments = await db.skill.findUnique({
            where: { id: entityId },
            include: { assignments: true }
          });

          if (!skillWithAssignments) {
            return fail(404, { error: 'Skill not found' });
          }

          if (skillWithAssignments.assignments.length > 0) {
            return fail(400, { error: 'Cannot delete skill with existing assignments' });
          }

          entityData = skillWithAssignments;
          deletedEntity = await db.skill.delete({ where: { id: entityId } });
          break;

        default:
          return fail(400, { error: 'Invalid entity type' });
      }

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: `${entityType}_deleted`,
          entityType: entityType.charAt(0).toUpperCase() + entityType.slice(1),
          entityId,
          oldValues: entityData,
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

      return { success: true, message: `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} deleted successfully` };
    } catch (err) {
      console.error(`Failed to delete ${entityType}:`, err);
      return fail(500, { error: `Failed to delete ${entityType}` });
    }
  },

  exportFramework: async ({ locals }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return fail(403, { error: 'Unauthorized' });
    }

    try {
      // Export the complete framework
      const domains = await db.domain.findMany({
        include: {
          competencies: {
            include: {
              skills: {
                orderBy: { level: 'asc' }
              }
            },
            orderBy: { code: 'asc' }
          }
        },
        orderBy: { code: 'asc' }
      });

      // Create audit log entry (with error handling)
      try {
        await db.auditLog.create({
        data: {
          userId: session.user.id,
          userEmail: session.user.email!,
          action: 'framework_exported',
          entityType: 'CompetencyFramework',
          entityId: null,
          oldValues: null,
          newValues: { exportedDomainsCount: domains.length },
          details: {
            exportedBy: session.user.email
          }
        }
        });
      } catch (error) {
        console.error('Failed to create audit log:', error);
        // Continue without audit log if table doesn't exist
      }

      return { 
        success: true, 
        message: 'Framework exported successfully',
        export: JSON.stringify(domains, null, 2)
      };
    } catch (err) {
      console.error('Failed to export framework:', err);
      return fail(500, { error: 'Failed to export framework' });
    }
  }
};