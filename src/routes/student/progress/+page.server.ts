import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'STUDENT') {
    redirect(302, '/');
  }

  // Get all domains with competencies and skills
  const domains = await db.domain.findMany({
    include: {
      competencies: {
        include: {
          skills: {
            orderBy: { code: 'asc' }
          },
          assignments: {
            where: {
              isPublished: true,
              course: {
                enrollments: {
                  some: { studentId: session.user.id }
                }
              }
            },
            include: {
              submissions: {
                where: { studentId: session.user.id },
                select: {
                  id: true,
                  status: true,
                  score: true,
                  maxScore: true,
                  gradedAt: true
                }
              },
              course: {
                select: { id: true, title: true, code: true }
              }
            }
          }
        },
        orderBy: { code: 'asc' }
      }
    },
    orderBy: { code: 'asc' }
  });

  // Get student's enrolled courses for context
  const enrolledCourses = await db.courseEnrollment.findMany({
    where: { studentId: session.user.id },
    include: {
      course: {
        select: { id: true, title: true, code: true }
      }
    }
  });

  // Calculate competency progress
  const competencyProgress = domains.map(domain => {
    const competencies = domain.competencies.map(competency => {
      // Get all assignments for this competency
      const assignments = competency.assignments;
      const totalAssignments = assignments.length;
      
      // Calculate completion and performance
      const completedAssignments = assignments.filter(assignment => {
        const submission = assignment.submissions[0];
        return submission && submission.status === 'GRADED' && submission.score !== null;
      });

      const averageScore = completedAssignments.length > 0
        ? completedAssignments.reduce((acc, assignment) => {
            const submission = assignment.submissions[0];
            return acc + (submission.score! / submission.maxScore!);
          }, 0) / completedAssignments.length * 100
        : 0;

      // Determine skill level based on performance
      let skillLevel = 0;
      if (averageScore >= 90 && completedAssignments.length >= 3) skillLevel = 3; // Advanced
      else if (averageScore >= 80 && completedAssignments.length >= 2) skillLevel = 2; // Proficient  
      else if (averageScore >= 70 && completedAssignments.length >= 1) skillLevel = 1; // Developing
      // else skillLevel = 0; // Not demonstrated

      // Calculate individual skill progress
      const skillProgress = competency.skills.map(skill => {
        const skillAssignments = assignments.filter(a => a.skillId === skill.id);
        const skillCompleted = skillAssignments.filter(assignment => {
          const submission = assignment.submissions[0];
          return submission && submission.status === 'GRADED' && submission.score !== null;
        });

        const skillScore = skillCompleted.length > 0
          ? skillCompleted.reduce((acc, assignment) => {
              const submission = assignment.submissions[0];
              return acc + (submission.score! / submission.maxScore!);
            }, 0) / skillCompleted.length * 100
          : 0;

        return {
          skill,
          totalAssignments: skillAssignments.length,
          completedAssignments: skillCompleted.length,
          averageScore: skillScore,
          assignments: skillAssignments
        };
      });

      return {
        competency,
        totalAssignments,
        completedAssignments: completedAssignments.length,
        averageScore,
        skillLevel,
        skillProgress,
        recentAssignments: assignments.slice(0, 3) // Most recent assignments
      };
    });

    const domainProgress = competencies.reduce((acc, comp) => ({
      totalAssignments: acc.totalAssignments + comp.totalAssignments,
      completedAssignments: acc.completedAssignments + comp.completedAssignments,
      totalScore: acc.totalScore + (comp.averageScore || 0),
      competencyCount: acc.competencyCount + 1
    }), { totalAssignments: 0, completedAssignments: 0, totalScore: 0, competencyCount: 0 });

    const domainAverageScore = domainProgress.competencyCount > 0 
      ? domainProgress.totalScore / domainProgress.competencyCount 
      : 0;

    return {
      domain,
      competencies,
      progress: {
        ...domainProgress,
        averageScore: domainAverageScore,
        completionRate: domainProgress.totalAssignments > 0 
          ? (domainProgress.completedAssignments / domainProgress.totalAssignments) * 100 
          : 0
      }
    };
  });

  // Calculate overall statistics
  const overallStats = competencyProgress.reduce((acc, domain) => ({
    totalDomains: acc.totalDomains + 1,
    totalCompetencies: acc.totalCompetencies + domain.competencies.length,
    totalAssignments: acc.totalAssignments + domain.progress.totalAssignments,
    completedAssignments: acc.completedAssignments + domain.progress.completedAssignments,
    totalScore: acc.totalScore + domain.progress.averageScore
  }), { totalDomains: 0, totalCompetencies: 0, totalAssignments: 0, completedAssignments: 0, totalScore: 0 });

  const overallAverageScore = overallStats.totalDomains > 0 
    ? overallStats.totalScore / overallStats.totalDomains 
    : 0;

  return {
    user: session.user,
    domains: competencyProgress,
    enrolledCourses: enrolledCourses.map(e => e.course),
    stats: {
      ...overallStats,
      overallAverageScore,
      completionRate: overallStats.totalAssignments > 0 
        ? (overallStats.completedAssignments / overallStats.totalAssignments) * 100 
        : 0
    }
  };
};