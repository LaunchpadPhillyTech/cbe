import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const { 
      title,
      description,
      content,
      courseId,
      dueDate,
      isPublished,
      assessmentType,
      selectedIndicators,
      hasQuiz,
      targetingMode,
      selectedStudents
    } = await request.json();

    // Validate required fields
    if (!title || !content || !courseId) {
      return error(400, 'Missing required fields: title, content, and courseId are required');
    }

    // Validate targeting data
    if (targetingMode === 'SPECIFIC' && (!selectedStudents || selectedStudents.length === 0)) {
      return error(400, 'Specific targeting requires at least one selected student');
    }

    // Check if course exists and user has access
    const course = await db.course.findFirst({
      where: {
        id: courseId,
        instructorId: session.user.id
      }
    });

    if (!course) {
      return error(403, 'Course not found or access denied');
    }

    // Get the first selected indicator to link the assignment to a competency/skill
    let competencyId = null;
    let skillId = null;

    if (selectedIndicators && selectedIndicators.length > 0) {
      const skill = await db.skill.findFirst({
        where: {
          code: { in: selectedIndicators }
        },
        include: {
          competency: true
        }
      });

      if (skill) {
        skillId = skill.id;
        competencyId = skill.competency.id;
      }
    }

    // Create the assignment with targeting mode
    const assignment = await db.assignment.create({
      data: {
        title,
        description: description || '',
        instructions: content,
        courseId,
        createdById: session.user.id,
        dueDate: dueDate ? new Date(dueDate) : null,
        isPublished: isPublished || false,
        allowLateSubmissions: true,
        competencyId,
        skillId,
        targetingMode: targetingMode || 'ALL_ENROLLED'
      },
      include: {
        course: {
          select: { title: true, code: true }
        },
        competency: {
          select: { code: true, title: true }
        },
        skill: {
          select: { code: true, title: true, level: true }
        },
        _count: {
          select: { submissions: true }
        }
      }
    });

    // Create assignment targets for specific students if targeting mode is SPECIFIC
    if (targetingMode === 'SPECIFIC' && selectedStudents && selectedStudents.length > 0) {
      // Verify that the selected students are enrolled in the course
      const enrolledStudents = await db.courseEnrollment.findMany({
        where: {
          courseId,
          studentId: { in: selectedStudents }
        },
        select: { studentId: true }
      });

      const enrolledStudentIds = enrolledStudents.map(e => e.studentId);
      
      // Create assignment targets only for enrolled students
      if (enrolledStudentIds.length > 0) {
        await db.assignmentTarget.createMany({
          data: enrolledStudentIds.map(studentId => ({
            assignmentId: assignment.id,
            studentId
          }))
        });
      }
    }

    return json({
      success: true,
      assignment,
      message: `Assignment "${title}" saved successfully${isPublished ? ' and published' : ''}`
    });

  } catch (err) {
    console.error('Assignment save error:', err);
    return error(500, 'Failed to save assignment');
  }
};