import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const session = await locals.auth?.();
    
    if (!session?.user) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    if (!['INSTRUCTOR', 'ADMIN'].includes(session.user.role)) {
      return json({ error: 'Forbidden' }, { status: 403 });
    }

    const { studentId, emailContent, subject } = await request.json();
    
    if (!studentId || !emailContent || !subject) {
      return json({ error: 'Student ID, email content, and subject are required' }, { status: 400 });
    }

    // Get student information
    const student = await db.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        email: true,
      }
    });

    if (!student) {
      return json({ error: 'Student not found' }, { status: 404 });
    }

    // Get instructor information
    const instructor = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
      }
    });

    // TODO: Integrate with actual email service (SendGrid, AWS SES, etc.)
    // For now, simulate email sending
    console.log('Simulating email send:', {
      to: student.email,
      from: instructor?.email || 'noreply@cbe-platform.edu',
      subject: subject,
      content: emailContent,
    });

    // Log the communication in the database
    const communication = await db.studentCommunication.create({
      data: {
        studentId: studentId,
        instructorId: session.user.id,
        type: 'MISSING_ASSIGNMENT_FOLLOWUP',
        subject: subject,
        content: emailContent,
        sentAt: new Date(),
        emailDelivered: true, // Assume successful for now
        emailOpened: false,
        studentResponded: false,
      }
    });

    // For development/demo purposes, create a mock email service response
    const mockEmailResponse = {
      messageId: `mock-${Date.now()}`,
      status: 'sent',
      timestamp: new Date().toISOString(),
    };

    // In a real implementation, you would:
    /*
    const emailService = new EmailService(); // e.g., SendGrid, AWS SES
    const emailResponse = await emailService.send({
      to: student.email,
      from: instructor?.email || 'noreply@cbe-platform.edu',
      subject: subject,
      html: `
        <p>Dear ${student.name},</p>
        ${emailContent.split('\n').map(line => `<p>${line}</p>`).join('')}
        <p>Best regards,<br>${instructor?.name || 'Your Instructor'}</p>
      `,
      text: `Dear ${student.name},\n\n${emailContent}\n\nBest regards,\n${instructor?.name || 'Your Instructor'}`,
    });

    // Update communication record with actual email service response
    await db.studentCommunication.update({
      where: { id: communication.id },
      data: {
        emailDelivered: emailResponse.status === 'sent',
        externalMessageId: emailResponse.messageId,
      }
    });
    */

    return json({
      success: true,
      communicationId: communication.id,
      emailResponse: mockEmailResponse,
      message: `Follow-up email sent to ${student.name} (${student.email})`,
    });

  } catch (error) {
    console.error('Error sending follow-up email:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
};