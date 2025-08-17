import { db } from './db.js';

interface AuditLogData {
  userId: string;
  userEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: any;
  newValues?: any;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(data: AuditLogData): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: data.userId,
        userEmail: data.userEmail,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        oldValues: data.oldValues,
        newValues: data.newValues,
        details: data.details,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent
      }
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw error to avoid breaking the main operation
  }
}

export async function getAuditLogs(options: {
  userId?: string;
  action?: string;
  entityType?: string;
  limit?: number;
  offset?: number;
} = {}) {
  const { userId, action, entityType, limit = 50, offset = 0 } = options;

  const where: any = {};
  if (userId) where.userId = userId;
  if (action) where.action = action;
  if (entityType) where.entityType = entityType;

  return await db.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
}

export async function getAuditLogStats() {
  const totalLogs = await db.auditLog.count();
  
  const actionCounts = await db.auditLog.groupBy({
    by: ['action'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10
  });

  const recentActivity = await db.auditLog.count({
    where: {
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    }
  });

  return {
    totalLogs,
    recentActivity,
    topActions: actionCounts.map(item => ({
      action: item.action,
      count: item._count.id
    }))
  };
}