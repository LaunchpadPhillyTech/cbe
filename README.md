# CBE Platform - Competency-Based Education System

A modern, AI-powered competency-based education platform built with SvelteKit, Prisma, and PostgreSQL.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with automatic role assignment
- 👥 **Role-Based Access Control** - Admin, Instructor, and Student roles
- 📚 **Competency Framework** - Structured learning with domains, competencies, and skills
- 🎯 **Assignment Management** - Create and track competency-based assignments
- 📊 **Progress Tracking** - Monitor student progress across competencies
- 🤖 **AI Integration** - Generate competencies and provide intelligent feedback (Phase 3)

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Google OAuth credentials

## Setup Instructions

### 1. Environment Configuration

Copy `.env` and update with your credentials:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/competency_db"

# Google OAuth (Get from Google Cloud Console)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Auth Secret (Generate a random string)
AUTH_SECRET="your-auth-secret-key-here"

# Application
NODE_ENV="development"
```

### 2. Database Setup

```bash
# Install dependencies
npm install

# Set up database schema
npm run db:push

# Seed with TS.1 competency framework
npm run db:seed

# (Optional) View database
npm run db:studio
```

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:5173/auth/callback/google` (development)
   - `https://yourdomain.com/auth/callback/google` (production)

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## User Roles

- **Admin**: Full system access, user management
- **Instructor**: Course creation, assignment management, competency oversight  
- **Student**: Course enrollment, assignment submission, progress tracking

Role assignment is automatic based on email domain:
- `.edu`, `.ac.uk`, `.edu.au` → Instructor
- All others → Student

## Database Schema

The platform uses a hierarchical competency structure:
- **Domains** (e.g., "TS.1 Core Programming")
- **Competencies** (e.g., "Create and manipulate variables")  
- **Skills** (e.g., "Declare variables" - Level 1-3)

## Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build

# Database
npm run db:push         # Push schema changes
npm run db:migrate      # Run migrations
npm run db:seed         # Seed database
npm run db:studio       # Open Prisma Studio

# Code Quality
npm run check           # Run Svelte checks
npm run check:watch     # Watch mode
```

## Project Structure

```
src/
├── app.d.ts           # TypeScript declarations
├── app.html           # HTML template
├── app.css            # Global styles
├── hooks.server.ts    # Server hooks (auth, middleware)
├── lib/
│   └── server/
│       ├── auth.ts    # Auth.js configuration
│       └── db.ts      # Database client
└── routes/
    ├── +layout.svelte        # Main layout
    ├── +layout.server.ts     # Layout server load
    ├── +page.svelte          # Homepage
    ├── auth/                 # Authentication pages
    ├── admin/                # Admin dashboard
    ├── instructor/           # Instructor dashboard
    └── student/              # Student dashboard

prisma/
├── schema.prisma      # Database schema
└── seed.ts           # Seed script

```

## Current Status (Phase 1)

✅ **Completed:**
- SvelteKit project with TypeScript
- Prisma schema with PostgreSQL
- Google OAuth authentication  
- User management with role-based access
- TS.1 competency framework seeding
- Basic UI layouts and navigation
- Role-based route protection

🚧 **Next Phase 2 - Core Competency System:**
- Course management interface
- Assignment creation with competency mapping
- Submission system with file upload
- Basic notification system

## Contributing

This is Phase 1 of a comprehensive CBE platform. The foundation is now complete with:
- Secure authentication and authorization
- Competency framework structure  
- Role-based dashboards
- Database schema ready for expansion

Phase 2 will focus on the core assignment and course management features.
