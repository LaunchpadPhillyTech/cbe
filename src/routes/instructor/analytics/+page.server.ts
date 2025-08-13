import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, url }) => {
  
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }
  
  if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
    redirect(302, '/');
  }

  // Get date range filters from URL params
  const timeFilter = url.searchParams.get('timeFilter') || 'all';
  const courseFilter = url.searchParams.get('courseFilter') || 'all';
  
  let dateFilter = {};
  const now = new Date();
  
  switch (timeFilter) {
    case 'week':
      dateFilter = { createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
      break;
    case 'month':
      dateFilter = { createdAt: { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
      break;
    case 'semester':
      dateFilter = { createdAt: { gte: new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000) } };
      break;
    default:
      dateFilter = {};
  }

  // Base where clause for instructor's content
  const baseWhere = {
    createdById: session.user.id,
    ...(courseFilter !== 'all' ? { courseId: courseFilter } : {}),
    ...dateFilter
  };

  // Get all assignments with comprehensive data
  const assignments = await db.assignment.findMany({
    where: baseWhere,
    include: {
      course: {
        select: { 
          id: true,
          title: true, 
          code: true,
          _count: {
            select: { enrollments: true }
          }
        }
      },
      skill: {
        select: {
          code: true,
          title: true,
          level: true,
          competency: {
            select: {
              code: true,
              title: true,
              domain: {
                select: {
                  code: true,
                  title: true
                }
              }
            }
          }
        }
      },
      submissions: {
        include: {
          student: { 
            select: { 
              id: true,
              name: true, 
              email: true 
            } 
          }
        }
      },
      targets: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      },
      quizzes: {
        include: {
          attempts: {
            include: {
              student: { 
                select: { 
                  id: true,
                  name: true, 
                  email: true 
                } 
              }
            }
          },
          _count: {
            select: { attempts: true }
          }
        }
      },
      _count: {
        select: { 
          submissions: true,
          targets: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Get quiz analytics data (legacy support)
  const quizzes = await db.quiz.findMany({
    where: {
      assignment: baseWhere
    },
    include: {
      assignment: {
        select: { 
          title: true, 
          course: { 
            select: { 
              title: true, 
              code: true 
            } 
          } 
        }
      },
      attempts: {
        include: {
          student: { select: { name: true, email: true } }
        }
      },
      _count: {
        select: { attempts: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Calculate comprehensive assignment analytics
  const assignmentAnalytics = assignments.map(assignment => {
    const totalTargeted = assignment.targetingMode === 'ALL_ENROLLED' 
      ? assignment.course?._count?.enrollments || 0 
      : assignment._count.targets;
    
    const submissions = assignment.submissions || [];
    const totalSubmissions = submissions.length;
    const gradedSubmissions = submissions.filter(s => s.score !== null);
    const onTimeSubmissions = assignment.dueDate 
      ? submissions.filter(s => s.submittedAt && new Date(s.submittedAt) <= new Date(assignment.dueDate!))
      : submissions;
    
    // Calculate average score for graded submissions
    const avgScore = gradedSubmissions.length > 0
      ? Math.round(gradedSubmissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / gradedSubmissions.length)
      : 0;
    
    // Calculate pass rate (assuming 70% is passing)
    const passingScore = 70;
    const passedSubmissions = gradedSubmissions.filter(s => (s.score || 0) >= passingScore);
    const passRate = gradedSubmissions.length > 0 
      ? Math.round((passedSubmissions.length / gradedSubmissions.length) * 100) 
      : 0;
    
    // Quiz-specific analytics if available
    let quizAnalytics = null;
    if (assignment.quizzes && assignment.quizzes.length > 0) {
      const quiz = assignment.quizzes[0]; // Assuming one quiz per assignment
      const attempts = quiz.attempts.filter(attempt => attempt.completedAt !== null);
      const quizPassedAttempts = attempts.filter(attempt => attempt.isPassed).length;
      
      quizAnalytics = {
        totalAttempts: attempts.length,
        passedAttempts: quizPassedAttempts,
        avgQuizScore: attempts.length > 0 
          ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.percentage || 0), 0) / attempts.length)
          : 0
      };
    }

    return {
      id: assignment.id,
      title: assignment.title,
      type: assignment.quizzes?.length > 0 ? 'Quiz' : 'Assignment',
      courseTitle: assignment.course?.title || 'Unknown Course',
      courseCode: assignment.course?.code || '',
      competency: assignment.skill?.competency?.code || null,
      skillCode: assignment.skill?.code || null,
      skillLevel: assignment.skill?.level || null,
      targetingMode: assignment.targetingMode,
      totalTargeted,
      totalSubmissions,
      submissionRate: totalTargeted > 0 ? Math.round((totalSubmissions / totalTargeted) * 100) : 0,
      onTimeSubmissions: onTimeSubmissions.length,
      onTimeRate: totalSubmissions > 0 ? Math.round((onTimeSubmissions.length / totalSubmissions) * 100) : 0,
      gradedSubmissions: gradedSubmissions.length,
      avgScore,
      passRate,
      isPublished: assignment.isPublished,
      dueDate: assignment.dueDate,
      createdAt: assignment.createdAt,
      quizAnalytics
    };
  });

  // Legacy quiz analytics for backward compatibility
  const quizAnalyticsData = quizzes.map(quiz => {
    const attempts = quiz.attempts.filter(attempt => attempt.completedAt !== null);
    const totalAttempts = attempts.length;
    const passedAttempts = attempts.filter(attempt => attempt.isPassed).length;
    const avgScore = totalAttempts > 0 
      ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.percentage || 0), 0) / totalAttempts)
      : 0;
    
    // Competency breakdown analysis
    const competencyPerformance = new Map<string, { total: number; passed: number }>();
    
    attempts.forEach(attempt => {
      if (attempt.competencyBreakdown) {
        const breakdown = attempt.competencyBreakdown as Record<string, number>;
        Object.entries(breakdown).forEach(([competency, score]) => {
          if (!competencyPerformance.has(competency)) {
            competencyPerformance.set(competency, { total: 0, passed: 0 });
          }
          const perf = competencyPerformance.get(competency)!;
          perf.total++;
          if (score >= quiz.passingScore) {
            perf.passed++;
          }
        });
      }
    });

    const competencyStats = Array.from(competencyPerformance.entries()).map(([competency, stats]) => ({
      competency,
      passRate: Math.round((stats.passed / stats.total) * 100),
      attempts: stats.total
    })).sort((a, b) => a.passRate - b.passRate);

    return {
      id: quiz.id,
      title: quiz.title,
      assignmentTitle: quiz.assignment?.title || 'Unknown Assignment',
      courseTitle: quiz.assignment?.course?.title || 'Unknown Course',
      courseCode: quiz.assignment?.course?.code || '',
      totalAttempts,
      passedAttempts,
      passRate: totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0,
      avgScore,
      competencyStats: competencyStats.slice(0, 5)
    };
  });

  // Enhanced overall statistics
  const totalAssignments = assignments.length;
  const totalQuizzes = quizzes.length;
  const totalSubmissions = assignments.reduce((sum, assignment) => sum + assignment._count.submissions, 0);
  const totalTargeted = assignments.reduce((sum, assignment) => {
    return sum + (assignment.targetingMode === 'ALL_ENROLLED' 
      ? assignment.course?._count?.enrollments || 0 
      : assignment._count.targets);
  }, 0);
  
  // Quiz-specific stats for legacy compatibility
  const totalQuizAttempts = quizzes.reduce((sum, quiz) => sum + quiz._count.attempts, 0);
  const completedQuizAttempts = quizzes.reduce((sum, quiz) => 
    sum + quiz.attempts.filter(a => a.completedAt !== null).length, 0
  );
  
  // Calculate competency performance across all assignments
  const competencyPerformance = new Map<string, { total: number; passed: number; avgScore: number; scores: number[] }>();
  
  assignmentAnalytics.forEach(assignment => {
    if (assignment.competency && assignment.avgScore > 0) {
      if (!competencyPerformance.has(assignment.competency)) {
        competencyPerformance.set(assignment.competency, { total: 0, passed: 0, avgScore: 0, scores: [] });
      }
      const perf = competencyPerformance.get(assignment.competency)!;
      perf.total++;
      perf.scores.push(assignment.avgScore);
      if (assignment.passRate >= 70) {
        perf.passed++;
      }
    }
  });

  const competencyAnalytics = Array.from(competencyPerformance.entries()).map(([competency, stats]) => ({
    competency,
    totalAssignments: stats.total,
    successRate: Math.round((stats.passed / stats.total) * 100),
    avgScore: Math.round(stats.scores.reduce((sum, score) => sum + score, 0) / stats.scores.length),
    trend: stats.scores.length > 1 ? (stats.scores[stats.scores.length - 1] > stats.scores[0] ? 'improving' : 'declining') : 'stable'
  })).sort((a, b) => a.successRate - b.successRate);

  // Get course list for filters
  const courses = await db.course.findMany({
    where: { instructorId: session.user.id },
    select: { id: true, title: true, code: true },
    orderBy: { title: 'asc' }
  });

  // Student performance analytics
  const studentPerformance = new Map<string, { submissions: number; avgScore: number; onTime: number; total: number }>();
  
  assignments.forEach(assignment => {
    assignment.submissions.forEach(submission => {
      const studentId = submission.student.id;
      if (!studentPerformance.has(studentId)) {
        studentPerformance.set(studentId, { submissions: 0, avgScore: 0, onTime: 0, total: 0 });
      }
      const perf = studentPerformance.get(studentId)!;
      perf.submissions++;
      perf.total += submission.score || 0;
      if (assignment.dueDate && submission.submittedAt && new Date(submission.submittedAt) <= new Date(assignment.dueDate)) {
        perf.onTime++;
      }
    });
  });

  const studentAnalytics = Array.from(studentPerformance.entries()).map(([studentId, stats]) => {
    const student = assignments.flatMap(a => a.submissions).find(s => s.student.id === studentId)?.student;
    return {
      studentId,
      studentName: student?.name || 'Unknown',
      studentEmail: student?.email || '',
      totalSubmissions: stats.submissions,
      avgScore: stats.submissions > 0 ? Math.round(stats.total / stats.submissions) : 0,
      onTimeRate: stats.submissions > 0 ? Math.round((stats.onTime / stats.submissions) * 100) : 0,
      status: stats.submissions > 0 && Math.round(stats.total / stats.submissions) < 60 ? 'at-risk' : 'good'
    };
  }).sort((a, b) => a.avgScore - b.avgScore);

  const overallStats = {
    totalAssignments,
    totalQuizzes,
    totalSubmissions,
    totalTargeted,
    submissionRate: totalTargeted > 0 ? Math.round((totalSubmissions / totalTargeted) * 100) : 0,
    // Legacy quiz stats
    totalQuizAttempts,
    completedQuizAttempts,
    completionRate: totalQuizAttempts > 0 ? Math.round((completedQuizAttempts / totalQuizAttempts) * 100) : 0,
    // Engagement metrics
    avgSubmissionsPerAssignment: totalAssignments > 0 ? Math.round(totalSubmissions / totalAssignments) : 0,
    activeStudents: studentAnalytics.length,
    atRiskStudents: studentAnalytics.filter(s => s.status === 'at-risk').length
  };

  return {
    assignmentAnalytics,
    analyticsData: quizAnalyticsData, // Legacy quiz data
    overallStats,
    competencyAnalytics,
    studentAnalytics: studentAnalytics.slice(0, 10), // Top 10 for dashboard
    courses,
    filters: {
      timeFilter,
      courseFilter
    }
  };
};