╭─────────────────────────────────────────────────────────────────────────────────────╮
│ Ready to code?                                                                      │
│                                                                                     │
│ Here is Claude's plan:                                                              │
│ ╭─────────────────────────────────────────────────────────────────────────────────╮ │
│ │ AI-Powered Competency Creation Feature Plan                                     │ │
│ │                                                                                 │ │
│ │ Overview                                                                        │ │
│ │                                                                                 │ │
│ │ Create a comprehensive AI-powered competency creation system that allows        │ │
│ │ Instructors and Admins to generate well-structured competencies using AI, with  │ │
│ │ proper review workflows and approval processes.                                 │ │
│ │                                                                                 │ │
│ │ Key Features to Implement                                                       │ │
│ │                                                                                 │ │
│ │ 1. Database Schema Extensions                                                   │ │
│ │                                                                                 │ │
│ │ - Add PendingCompetency model to store AI-generated competencies awaiting       │ │
│ │ approval                                                                        │ │
│ │ - Include fields for: creator info, AI-generated content, approval status,      │ │
│ │ review comments                                                                 │ │
│ │ - Add audit trail for competency creation and approval process                  │ │
│ │                                                                                 │ │
│ │ 2. AI Competency Generation Service                                             │ │
│ │                                                                                 │ │
│ │ - Create AI service that analyzes the existing TS.1-TS.4 competency format      │ │
│ │ - Generate competencies with proper structure:                                  │ │
│ │   - Domain → Competencies → Skills (3-level hierarchy)                          │ │
│ │   - Skills with Level 1-3 difficulty progression                                │ │
│ │   - Proper indicators and assessments for each skill                            │ │
│ │ - Use the established format from TechSkillCompetencies as template             │ │
│ │                                                                                 │ │
│ │ 3. User Interface Components                                                    │ │
│ │                                                                                 │ │
│ │ - AI Competency Creator Modal: Input form for competency topic/description      │ │
│ │ - AI Generation Preview: Show generated competency structure before submission  │ │
│ │ - Review Dashboard: For admins to approve/reject pending competencies           │ │
│ │ - Creator Attribution: Display who created each competency                      │ │
│ │                                                                                 │ │
│ │ 4. Workflow Implementation                                                      │ │
│ │                                                                                 │ │
│ │ For Instructors:                                                                │ │
│ │                                                                                 │ │
│ │ 1. Access competency creation from /instructor/competencies                     │ │
│ │ 2. Enter competency topic/domain description                                    │ │
│ │ 3. AI generates structured competency framework                                 │ │
│ │ 4. Review and edit generated content                                            │ │
│ │ 5. Submit for admin approval (marked as "pending")                              │ │
│ │                                                                                 │ │
│ │ For Admins:                                                                     │ │
│ │                                                                                 │ │
│ │ 1. Access both creation and approval from /admin/competencies                   │ │
│ │ 2. Can create competencies directly (auto-approved)                             │ │
│ │ 3. Review pending instructor submissions                                        │ │
│ │ 4. Approve/reject with feedback                                                 │ │
│ │ 5. Approved competencies added to global framework                              │ │
│ │                                                                                 │ │
│ │ 5. Technical Implementation                                                     │ │
│ │                                                                                 │ │
│ │ - AI Integration: Use OpenAI/Claude API for competency generation               │ │
│ │ - Server Actions: Handle AI generation, submission, and approval workflows      │ │
│ │ - Database Updates: Store pending and approved competencies                     │ │
│ │ - Audit Logging: Track all competency creation and approval activities          │ │
│ │ - Email Notifications: Notify creators of approval/rejection status             │ │
│ │                                                                                 │ │
│ │ 6. File Structure                                                               │ │
│ │                                                                                 │ │
│ │ src/lib/server/ai/competency-generator.ts    # AI service                       │ │
│ │ src/lib/components/competency/               # Reusable components              │ │
│ │   - AICompetencyCreator.svelte                                                  │ │
│ │   - CompetencyPreview.svelte                                                    │ │
│ │   - ApprovalDashboard.svelte                                                    │ │
│ │ src/routes/instructor/competencies/create/   # Instructor creation flow         │ │
│ │ src/routes/admin/competencies/pending/       # Admin approval interface         │ │
│ │ prisma/migrations/                           # Database schema updates          │ │
│ │                                                                                 │ │
│ │ 7. Quality Assurance                                                            │ │
│ │                                                                                 │ │
│ │ - Validate AI-generated content structure                                       │ │
│ │ - Ensure proper competency code generation (TS.X.X.X format)                    │ │
│ │ - Prevent duplicate competency codes                                            │ │
│ │ - Maintain consistency with existing framework                                  │ │
│ │                                                                                 │ │
│ │ This plan creates a comprehensive system that leverages AI to help educators    │ │
│ │ create high-quality competency frameworks while maintaining proper governance   │ │
│ │ and approval workflows.    