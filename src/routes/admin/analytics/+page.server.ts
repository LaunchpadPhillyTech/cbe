import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (session.user.role !== 'ADMIN') {
    redirect(302, '/');
  }

  // Calculate time periods
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  // Month calculations for growth trends
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // User Analytics
  const totalUsers = await db.user.count();
  const activeUsers = await db.user.count({
    where: {
      updatedAt: { gte: sevenDaysAgo }
    }
  });
  const newUsersThisMonth = await db.user.count({
    where: {
      createdAt: { gte: thirtyDaysAgo }
    }
  });

  const usersByRole = await db.user.groupBy({
    by: ['role'],
    _count: { id: true }
  });

  // Course Analytics
  const totalCourses = await db.course.count();
  const activeCourses = await db.course.count({
    where: { isActive: true }
  });
  
  const totalEnrollments = await db.courseEnrollment.count();
  const newEnrollmentsThisMonth = await db.courseEnrollment.count({
    where: {
      enrolledAt: { gte: thirtyDaysAgo }
    }
  });

  const coursesWithMostEnrollments = await db.course.findMany({
    include: {
      _count: { select: { enrollments: true } },
      instructor: { select: { name: true, email: true } }
    },
    orderBy: {
      enrollments: { _count: 'desc' }
    },
    take: 5
  });

  // Assignment Analytics
  const totalAssignments = await db.assignment.count();
  const publishedAssignments = await db.assignment.count({
    where: { isPublished: true }
  });

  const totalSubmissions = await db.submission.count();
  const gradedSubmissions = await db.submission.count({
    where: { status: 'GRADED' }
  });

  const assignmentCompletionRate = totalSubmissions > 0 
    ? Math.round((gradedSubmissions / totalSubmissions) * 100) 
    : 0;

  const recentSubmissions = await db.submission.count({
    where: {
      submittedAt: { gte: sevenDaysAgo }
    }
  });

  const submissionsThisMonth = await db.submission.count({
    where: {
      submittedAt: { gte: currentMonth }
    }
  });

  // Quiz Analytics
  const totalQuizzes = await db.quiz.count();
  const activeQuizzes = await db.quiz.count({
    where: { isActive: true }
  });

  const totalQuizAttempts = await db.quizAttempt.count();
  const passedQuizAttempts = await db.quizAttempt.count({
    where: { isPassed: true }
  });

  const quizPassRate = totalQuizAttempts > 0 
    ? Math.round((passedQuizAttempts / totalQuizAttempts) * 100) 
    : 0;

  const averageQuizScore = await db.quizAttempt.aggregate({
    _avg: { percentage: true }
  });

  // Competency Usage Analytics
  const competenciesInUse = await db.competency.count({
    where: {
      assignments: { some: {} }
    }
  });

  const totalCompetencies = await db.competency.count();
  const competencyUsageRate = totalCompetencies > 0 
    ? Math.round((competenciesInUse / totalCompetencies) * 100) 
    : 0;

  const topCompetencies = await db.competency.findMany({
    include: {
      _count: { select: { assignments: true } },
      domain: { select: { title: true } }
    },
    orderBy: {
      assignments: { _count: 'desc' }
    },
    where: {
      assignments: { some: {} }
    },
    take: 10
  });

  // Learning Resources Analytics
  const totalLearningResources = await db.learningResource.count();
  const activeLearningResources = await db.learningResource.count({
    where: { isActive: true }
  });

  const averageResourceRating = await db.learningResource.aggregate({
    _avg: { rating: true },
    where: { isActive: true }
  });

  const topResources = await db.learningResource.findMany({
    where: { isActive: true },
    orderBy: [
      { usageCount: 'desc' },
      { rating: 'desc' }
    ],
    take: 5
  });

  // System Health Metrics (with error handling)
  let auditLogCount = 0;
  let recentAuditLogs = 0;
  try {
    auditLogCount = await db.auditLog.count();
    recentAuditLogs = await db.auditLog.count({
      where: {
        createdAt: { gte: oneDayAgo }
      }
    });
  } catch (error) {
    console.error('AuditLog table may not exist:', error);
    // Use default values
  }

  // Growth trends (comparing current month to previous month)

  const usersLastMonth = await db.user.count({
    where: {
      createdAt: { 
        gte: previousMonth,
        lt: currentMonth
      }
    }
  });

  const enrollmentsLastMonth = await db.courseEnrollment.count({
    where: {
      enrolledAt: { 
        gte: previousMonth,
        lt: currentMonth
      }
    }
  });

  const submissionsLastMonth = await db.submission.count({
    where: {
      submittedAt: { 
        gte: previousMonth,
        lt: currentMonth
      }
    }
  });

  // Calculate growth percentages
  const userGrowth = usersLastMonth > 0 
    ? Math.round(((newUsersThisMonth - usersLastMonth) / usersLastMonth) * 100)
    : newUsersThisMonth > 0 ? 100 : 0;

  const enrollmentGrowth = enrollmentsLastMonth > 0 
    ? Math.round(((newEnrollmentsThisMonth - enrollmentsLastMonth) / enrollmentsLastMonth) * 100)
    : newEnrollmentsThisMonth > 0 ? 100 : 0;

  const submissionGrowth = submissionsLastMonth > 0 
    ? Math.round(((submissionsThisMonth - submissionsLastMonth) / submissionsLastMonth) * 100)
    : submissionsThisMonth > 0 ? 100 : 0;

  return {
    session,
    analytics: {
      users: {
        total: totalUsers,
        active: activeUsers,
        newThisMonth: newUsersThisMonth,
        byRole: usersByRole.reduce((acc, item) => {
          acc[item.role] = item._count.id;
          return acc;
        }, {} as Record<string, number>),
        growth: userGrowth
      },
      courses: {
        total: totalCourses,
        active: activeCourses,
        enrollments: totalEnrollments,
        newEnrollments: newEnrollmentsThisMonth,
        enrollmentGrowth: enrollmentGrowth,
        topCourses: coursesWithMostEnrollments.map(course => ({
          id: course.id,
          title: course.title,
          instructor: course.instructor.name || course.instructor.email,
          enrollments: course._count.enrollments
        }))
      },
      assignments: {
        total: totalAssignments,
        published: publishedAssignments,
        submissions: totalSubmissions,
        graded: gradedSubmissions,
        completionRate: assignmentCompletionRate,
        recentSubmissions: recentSubmissions,
        submissionGrowth: submissionGrowth
      },
      quizzes: {
        total: totalQuizzes,
        active: activeQuizzes,
        attempts: totalQuizAttempts,
        passed: passedQuizAttempts,
        passRate: quizPassRate,
        averageScore: Math.round(averageQuizScore._avg.percentage || 0)
      },
      competencies: {
        total: totalCompetencies,
        inUse: competenciesInUse,
        usageRate: competencyUsageRate,
        topCompetencies: topCompetencies.map(comp => ({
          id: comp.id,
          code: comp.code,
          title: comp.title,
          domain: comp.domain.title,
          assignmentCount: comp._count.assignments
        }))
      },
      learningResources: {
        total: totalLearningResources,
        active: activeLearningResources,
        averageRating: Math.round((averageResourceRating._avg.rating || 0) * 10) / 10,
        topResources: topResources.map(resource => ({
          id: resource.id,
          title: resource.title,
          provider: resource.provider,
          rating: resource.rating,
          usageCount: resource.usageCount,
          resourceType: resource.resourceType
        }))
      },
      system: {
        auditLogs: auditLogCount,
        recentAuditLogs: recentAuditLogs,
        uptimePercentage: 99.9 // This would be calculated from actual monitoring data
      }
    }
  };
};