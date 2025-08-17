import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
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
  const courseFilter = url.searchParams.get('course');
  const statusFilter = url.searchParams.get('status') || 'all';

  // Build where clause for assignments
  const whereClause: any = {
    isPublished: true,
    course: {
      enrollments: {
        some: { studentId: session.user.id }
      }
    }
  };

  if (courseFilter) {
    whereClause.courseId = courseFilter;
  }

  // Get assignments with submissions
  const assignments = await db.assignment.findMany({
    where: whereClause,
    include: {
      course: {
        select: { id: true, title: true, code: true }
      },
      submissions: {
        where: { studentId: session.user.id },
        select: { 
          id: true, 
          status: true, 
          score: true, 
          maxScore: true,
          submittedAt: true,
          gradedAt: true,
          feedback: true,
          createdAt: true,
          updatedAt: true
        }
      },
      competency: {
        select: { id: true, code: true, title: true }
      },
      skill: {
        select: { id: true, code: true, title: true }
      }
    },
    orderBy: { dueDate: 'asc' }
  });

  // Get enrolled courses for filter dropdown
  const enrollments = await db.courseEnrollment.findMany({
    where: { studentId: session.user.id },
    include: {
      course: {
        select: { id: true, title: true, code: true }
      }
    },
    orderBy: { course: { title: 'asc' } }
  });

  // Categorize assignments
  const now = new Date();
  
  const categorizedAssignments = {
    all: assignments,
    pending: assignments.filter(assignment => {
      const submission = assignment.submissions[0];
      return !submission || submission.status === 'DRAFT';
    }),
    submitted: assignments.filter(assignment => {
      const submission = assignment.submissions[0];
      return submission && ['SUBMITTED', 'GRADED', 'RETURNED'].includes(submission.status);
    }),
    graded: assignments.filter(assignment => {
      const submission = assignment.submissions[0];
      return submission && submission.status === 'GRADED';
    }),
    overdue: assignments.filter(assignment => {
      if (!assignment.dueDate) return false;
      const submission = assignment.submissions[0];
      if (submission && submission.status !== 'DRAFT') return false;
      return new Date(assignment.dueDate) < now;
    }),
    upcoming: assignments.filter(assignment => {
      if (!assignment.dueDate) return false;
      const submission = assignment.submissions[0];
      if (submission && submission.status !== 'DRAFT') return false;
      const dueDate = new Date(assignment.dueDate);
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return dueDate > now && dueDate <= weekFromNow;
    })
  };

  // Apply status filter
  const filteredAssignments = statusFilter === 'all' 
    ? categorizedAssignments.all 
    : categorizedAssignments[statusFilter as keyof typeof categorizedAssignments] || [];

  // Calculate statistics
  const stats = {
    total: assignments.length,
    pending: categorizedAssignments.pending.length,
    submitted: categorizedAssignments.submitted.length,
    graded: categorizedAssignments.graded.length,
    overdue: categorizedAssignments.overdue.length,
    upcoming: categorizedAssignments.upcoming.length
  };

  return {
    user: session.user,
    assignments: filteredAssignments,
    courses: enrollments.map(e => e.course),
    stats,
    filters: {
      course: courseFilter,
      status: statusFilter
    }
  };
};