import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

// GET /api/assignments/[id] - Fetch assignment details
export const GET: RequestHandler = async ({ params, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const assignmentId = params.id;

    // Load assignment details with all relationships
    const assignment = await db.assignment.findFirst({
      where: {
        id: assignmentId,
        createdById: session.user.id // Ensure instructor owns the assignment
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            code: true,
            enrollments: {
              select: {
                student: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              },
              orderBy: {
                student: {
                  name: 'asc'
                }
              }
            }
          }
        },
        competency: {
          select: {
            id: true,
            code: true,
            title: true,
            domain: {
              select: {
                code: true,
                title: true
              }
            }
          }
        },
        skill: {
          select: {
            id: true,
            code: true,
            title: true,
            level: true,
            indicator: true,
            assessment: true
          }
        },
        targets: {
          select: {
            student: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: {
            student: {
              name: 'asc'
            }
          }
        },
        submissions: {
          select: {
            id: true,
            status: true,
            submittedAt: true,
            score: true,
            maxScore: true,
            student: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: {
            submittedAt: 'desc'
          }
        },
        quizzes: {
          select: {
            id: true,
            title: true,
            isActive: true,
            attempts: {
              select: {
                id: true,
                score: true,
                percentage: true,
                completedAt: true,
                student: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!assignment) {
      return error(404, 'Assignment not found or access denied');
    }

    return json({
      success: true,
      assignment
    });

  } catch (err) {
    console.error('Assignment fetch error:', err);
    return error(500, 'Failed to fetch assignment');
  }
};

// PUT /api/assignments/[id] - Update assignment
export const PUT: RequestHandler = async ({ params, request, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const assignmentId = params.id;
    const { 
      title,
      description,
      instructions,
      courseId,
      dueDate,
      isPublished,
      allowLateSubmissions,
      selectedIndicators,
      targetingMode,
      selectedStudents
    } = await request.json();

    // Validate required fields
    if (!title || !instructions || !courseId) {
      return error(400, 'Missing required fields: title, instructions, and courseId are required');
    }

    // Validate targeting data
    if (targetingMode === 'SPECIFIC' && (!selectedStudents || selectedStudents.length === 0)) {
      return error(400, 'Specific targeting requires at least one selected student');
    }

    // Check if assignment exists and user has access
    const existingAssignment = await db.assignment.findFirst({
      where: {
        id: assignmentId,
        createdById: session.user.id
      }
    });

    if (!existingAssignment) {
      return error(404, 'Assignment not found or access denied');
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

    // Update the assignment using a transaction
    const updatedAssignment = await db.$transaction(async (prisma) => {
      // Update the assignment
      const assignment = await prisma.assignment.update({
        where: { id: assignmentId },
        data: {
          title,
          description: description || '',
          instructions,
          courseId,
          dueDate: dueDate ? new Date(dueDate) : null,
          isPublished: isPublished || false,
          allowLateSubmissions: allowLateSubmissions !== undefined ? allowLateSubmissions : true,
          competencyId,
          skillId,
          targetingMode: targetingMode || 'ALL_ENROLLED',
          updatedAt: new Date()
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

      // Delete existing assignment targets
      await prisma.assignmentTarget.deleteMany({
        where: { assignmentId }
      });

      // Create new assignment targets for specific students if targeting mode is SPECIFIC
      if (targetingMode === 'SPECIFIC' && selectedStudents && selectedStudents.length > 0) {
        // Verify that the selected students are enrolled in the course
        const enrolledStudents = await prisma.courseEnrollment.findMany({
          where: {
            courseId,
            studentId: { in: selectedStudents }
          },
          select: { studentId: true }
        });

        const enrolledStudentIds = enrolledStudents.map(e => e.studentId);
        
        // Create assignment targets only for enrolled students
        if (enrolledStudentIds.length > 0) {
          await prisma.assignmentTarget.createMany({
            data: enrolledStudentIds.map(studentId => ({
              assignmentId,
              studentId
            }))
          });
        }
      }

      return assignment;
    });

    return json({
      success: true,
      assignment: updatedAssignment,
      message: `Assignment "${title}" updated successfully`
    });

  } catch (err) {
    console.error('Assignment update error:', err);
    return error(500, 'Failed to update assignment');
  }
};

// DELETE /api/assignments/[id] - Delete assignment with proper cleanup
export const DELETE: RequestHandler = async ({ params, locals }) => {
  try {
    // Check authentication
    const session = await locals.auth?.();
    if (!session?.user?.id || !['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return error(401, 'Unauthorized');
    }

    const assignmentId = params.id;

    // Check if assignment exists and user has access
    const assignment = await db.assignment.findFirst({
      where: {
        id: assignmentId,
        createdById: session.user.id
      },
      include: {
        quizzes: {
          select: { id: true }
        },
        _count: {
          select: {
            submissions: true,
            targets: true
          }
        }
      }
    });

    if (!assignment) {
      return error(404, 'Assignment not found or access denied');
    }

    // Delete in proper order to avoid foreign key constraints
    await db.$transaction(async (prisma) => {
      // 1. Delete assignment targets
      await prisma.assignmentTarget.deleteMany({
        where: { assignmentId }
      });
      
      // 2. Handle quiz-related deletions if there are quizzes
      for (const quiz of assignment.quizzes) {
        // Delete quiz responses first
        const attempts = await prisma.quizAttempt.findMany({
          where: { quizId: quiz.id },
          select: { id: true }
        });
        
        for (const attempt of attempts) {
          await prisma.quizResponse.deleteMany({
            where: { attemptId: attempt.id }
          });
        }
        
        // Delete quiz attempts
        await prisma.quizAttempt.deleteMany({
          where: { quizId: quiz.id }
        });
        
        // Delete quiz questions
        await prisma.quizQuestion.deleteMany({
          where: { quizId: quiz.id }
        });
        
        // Delete the quiz
        await prisma.quiz.delete({
          where: { id: quiz.id }
        });
      }
      
      // 3. Delete submissions
      await prisma.submission.deleteMany({
        where: { assignmentId }
      });
      
      // 4. Finally delete the assignment
      await prisma.assignment.delete({
        where: { id: assignmentId }
      });
    });

    return json({
      success: true,
      message: 'Assignment deleted successfully'
    });

  } catch (err) {
    console.error('Assignment delete error:', err);
    return error(500, 'Failed to delete assignment');
  }
};