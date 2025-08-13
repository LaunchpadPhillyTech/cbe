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

    const { studentId } = await request.json();
    
    if (!studentId) {
      return json({ error: 'Student ID is required' }, { status: 400 });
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

    // Get missing assignments for this student from this instructor
    const now = new Date();
    const overdueAssignments = await db.assignment.findMany({
      where: {
        createdById: session.user.id,
        isPublished: true,
        dueDate: {
          lt: now,
        },
        OR: [
          {
            targetingMode: 'ALL_ENROLLED',
            course: {
              enrollments: {
                some: {
                  studentId: studentId,
                }
              }
            }
          }
          // TODO: Add specific targeting support when implemented
        ]
      },
      include: {
        course: {
          select: {
            code: true,
            title: true,
          }
        },
        skill: {
          select: {
            code: true,
            title: true,
            level: true,
          }
        },
        submissions: {
          where: {
            studentId: studentId,
          },
          select: {
            submittedAt: true,
            status: true,
          }
        }
      },
      orderBy: {
        dueDate: 'asc',
      }
    });

    // Filter to only missing assignments
    const missingAssignments = overdueAssignments.filter(assignment => 
      assignment.submissions.length === 0 || 
      !assignment.submissions.some(sub => sub.submittedAt)
    );

    if (missingAssignments.length === 0) {
      return json({ error: 'No missing assignments found for this student' }, { status: 400 });
    }

    // Prepare assignment details for email generation
    const assignmentsList = missingAssignments.map(assignment => {
      const daysOverdue = Math.floor((now.getTime() - new Date(assignment.dueDate!).getTime()) / (1000 * 60 * 60 * 24));
      return {
        title: assignment.title,
        course: `${assignment.course.code} - ${assignment.course.title}`,
        skill: assignment.skill ? `${assignment.skill.code}: ${assignment.skill.title} (Level ${assignment.skill.level})` : 'General Assignment',
        dueDate: assignment.dueDate!.toLocaleDateString(),
        daysOverdue: daysOverdue,
      };
    });

    // Create prompt for AI email generation
    const prompt = `Write a professional, encouraging follow-up email from an instructor to a student about missing assignments. 

Instructor: ${instructor?.name || 'Instructor'}
Student: ${student.name}
Course Context: Competency-Based Education Platform

Missing Assignments:
${assignmentsList.map(a => 
  `- ${a.title} (${a.course})
    Skill: ${a.skill}
    Due Date: ${a.dueDate} (${a.daysOverdue} days overdue)`
).join('\n')}

Email Requirements:
- Professional but warm and supportive tone
- Express concern for student success
- List the specific missing assignments clearly
- Encourage prompt submission
- Offer help if needed
- Include a clear call to action
- Keep it concise (under 200 words)
- Do not include subject line, greeting, or signature - just the email body

The email should focus on helping the student get back on track rather than being punitive.`;

    // For now, return a mock response - replace with actual OpenAI call when API key is available
    const mockEmailContent = `I hope this message finds you well. I'm reaching out regarding some assignments that are currently past due in your coursework.

Missing assignments requiring your attention:
${assignmentsList.map(a => 
  `• ${a.title} (${a.course}) - Due ${a.dueDate}`
).join('\n')}

I understand that sometimes circumstances can make it challenging to keep up with coursework. These assignments are important for demonstrating your mastery of key competencies, and I want to ensure you have every opportunity to succeed.

Please submit these assignments as soon as possible. If you're experiencing any difficulties or need additional support, please don't hesitate to reach out to me. I'm here to help you get back on track.

I look forward to seeing your work and supporting your continued progress in the course.`;

    // TODO: Replace with actual OpenAI API call
    /*
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that writes professional, encouraging emails for instructors to send to students.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    const openaiData = await openaiResponse.json();
    const emailContent = openaiData.choices[0].message.content;
    */

    return json({
      success: true,
      emailContent: mockEmailContent,
      studentName: student.name,
      studentEmail: student.email,
      missingAssignmentCount: missingAssignments.length,
      assignmentDetails: assignmentsList,
    });

  } catch (error) {
    console.error('Error generating follow-up email:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
};