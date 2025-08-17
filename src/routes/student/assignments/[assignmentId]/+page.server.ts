import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals, params }) => {
  const session = await locals.auth?.();
  
  if (!session?.user) {
    redirect(302, '/auth/signin');
  }

  if (session.user.role !== 'STUDENT') {
    redirect(302, '/');
  }

  const assignmentId = params.assignmentId;

  // Get assignment with course enrollment check
  const assignment = await db.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      course: {
        include: {
          instructor: {
            select: { id: true, name: true, email: true }
          },
          enrollments: {
            where: { studentId: session.user.id },
            select: { id: true }
          }
        }
      },
      competency: {
        select: { id: true, code: true, title: true, description: true }
      },
      skill: {
        select: { id: true, code: true, title: true, description: true }
      },
      submissions: {
        where: { studentId: session.user.id },
        include: {
          student: {
            select: { id: true, name: true, email: true }
          }
        }
      }
    }
  });

  if (!assignment) {
    throw error(404, 'Assignment not found');
  }

  if (!assignment.isPublished) {
    throw error(404, 'Assignment not available');
  }

  // Check if student is enrolled in the course
  if (assignment.course.enrollments.length === 0) {
    throw error(403, 'You are not enrolled in this course');
  }

  // Get or create submission
  let submission = assignment.submissions[0];
  
  if (!submission) {
    submission = await db.submission.create({
      data: {
        assignmentId: assignmentId,
        studentId: session.user.id,
        content: '',
        fileUrls: [],
        status: 'DRAFT'
      },
      include: {
        student: {
          select: { id: true, name: true, email: true }
        }
      }
    });
  }

  return {
    user: session.user,
    assignment,
    submission
  };
};

export const actions: Actions = {
  saveSubmission: async ({ request, locals, params }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      throw error(401, 'Unauthorized');
    }

    const assignmentId = params.assignmentId!;
    const formData = await request.formData();
    const content = formData.get('content') as string;
    const action = formData.get('action') as string; // 'save' or 'submit'

    if (!content) {
      throw error(400, 'Content is required');
    }

    try {
      // Verify assignment exists and student is enrolled
      const assignment = await db.assignment.findUnique({
        where: { id: assignmentId },
        include: {
          course: {
            include: {
              enrollments: {
                where: { studentId: session.user.id }
              }
            }
          }
        }
      });

      if (!assignment || assignment.course.enrollments.length === 0) {
        throw error(404, 'Assignment not found or access denied');
      }

      // Update or create submission
      const submissionData = {
        content,
        status: action === 'submit' ? 'SUBMITTED' : 'DRAFT',
        submittedAt: action === 'submit' ? new Date() : null,
        updatedAt: new Date()
      };

      const submission = await db.submission.upsert({
        where: {
          assignmentId_studentId: {
            assignmentId: assignmentId,
            studentId: session.user.id
          }
        },
        update: submissionData,
        create: {
          ...submissionData,
          assignmentId: assignmentId,
          studentId: session.user.id,
          fileUrls: []
        }
      });

      return { 
        success: true, 
        message: action === 'submit' ? 'Assignment submitted successfully!' : 'Draft saved successfully!',
        submission
      };
    } catch (err) {
      console.error('Error saving submission:', err);
      throw error(500, 'Failed to save submission');
    }
  },

  uploadFile: async ({ request, locals, params }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      throw error(401, 'Unauthorized');
    }

    const assignmentId = params.assignmentId!;
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file || file.size === 0) {
      throw error(400, 'No file provided');
    }

    // File validation
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ];

    if (file.size > maxSize) {
      throw error(400, 'File size must be less than 10MB');
    }

    if (!allowedTypes.includes(file.type)) {
      throw error(400, 'File type not allowed');
    }

    try {
      // In a real implementation, you would upload to a file storage service
      // For now, we'll just simulate the upload and return a mock URL
      const fileName = `${Date.now()}-${file.name}`;
      const fileUrl = `/uploads/assignments/${assignmentId}/${fileName}`;

      // Update submission with new file URL
      const submission = await db.submission.findUnique({
        where: {
          assignmentId_studentId: {
            assignmentId: assignmentId,
            studentId: session.user.id
          }
        }
      });

      if (submission) {
        const updatedFileUrls = [...submission.fileUrls, fileUrl];
        
        await db.submission.update({
          where: { id: submission.id },
          data: { fileUrls: updatedFileUrls }
        });
      }

      return { 
        success: true, 
        message: 'File uploaded successfully!',
        fileUrl,
        fileName: file.name
      };
    } catch (err) {
      console.error('Error uploading file:', err);
      throw error(500, 'Failed to upload file');
    }
  },

  removeFile: async ({ request, locals, params }) => {
    const session = await locals.auth?.();
    
    if (!session?.user || session.user.role !== 'STUDENT') {
      throw error(401, 'Unauthorized');
    }

    const assignmentId = params.assignmentId!;
    const formData = await request.formData();
    const fileUrl = formData.get('fileUrl') as string;

    if (!fileUrl) {
      throw error(400, 'File URL is required');
    }

    try {
      const submission = await db.submission.findUnique({
        where: {
          assignmentId_studentId: {
            assignmentId: assignmentId,
            studentId: session.user.id
          }
        }
      });

      if (submission) {
        const updatedFileUrls = submission.fileUrls.filter(url => url !== fileUrl);
        
        await db.submission.update({
          where: { id: submission.id },
          data: { fileUrls: updatedFileUrls }
        });
      }

      return { 
        success: true, 
        message: 'File removed successfully!'
      };
    } catch (err) {
      console.error('Error removing file:', err);
      throw error(500, 'Failed to remove file');
    }
  }
};