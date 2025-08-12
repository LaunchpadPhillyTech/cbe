# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This project uses **pnpm** as the package manager.

### Core Commands
- `pnpm dev` - Start development server on localhost:5173
- `pnpm build` - Build production version
- `pnpm preview` - Preview production build
- `pnpm check` - Run Svelte type checking and validation
- `pnpm check:watch` - Run Svelte checks in watch mode

### Database Commands
- `pnpm db:push` - Push schema changes to database (development)
- `pnpm db:migrate` - Run Prisma migrations
- `pnpm db:seed` - Seed database with TS.1 competency framework
- `pnpm db:studio` - Open Prisma Studio for database management

## Architecture Overview

### Technology Stack
- **Framework**: SvelteKit with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Auth.js (formerly NextAuth) with Google OAuth
- **Styling**: Tailwind CSS with forms plugin
- **Deployment**: Uses adapter-auto for flexible deployment

### Core Architecture Patterns

#### Authentication & Authorization Flow
- Google OAuth implemented via Auth.js in `src/lib/server/auth.ts`
- Role-based access control in `src/hooks.server.ts` with three roles: ADMIN, INSTRUCTOR, STUDENT
- Automatic role assignment: `.edu` domains → INSTRUCTOR, others → STUDENT
- Route protection enforced at the server level for `/admin`, `/instructor`, `/student` paths

#### Database Schema Structure
- **Hierarchical Competency Model**: Domain → Competency → Skill (3-level structure)
- **Course Management**: Courses with enrollments and instructor ownership
- **Assignment System**: Assignments mapped to competencies/skills with submissions
- **User Management**: Role-based users with Auth.js integration

#### Route Structure
- **Role-based dashboards**: `/admin`, `/instructor`, `/student` with dedicated layouts
- **Authentication routes**: `/auth/signin`, `/auth/error` for OAuth flow
- **Server load functions**: Each dashboard has `+page.server.ts` for data loading

### Key Implementation Details

#### Database Connection
- Prisma client singleton pattern in `src/lib/server/db.ts`
- Development optimization to prevent multiple client instances

#### State Management
- Svelte stores in `src/lib/stores/` for client-side state
- Server-side session data passed through layout loads

#### Competency Framework
- TS.1 Core Programming framework seeded via `prisma/seed.ts`
- Competencies have 3-level skill assessments (Level 1, 2, 3)

## Environment Requirements

### Required Environment Variables
```bash
DATABASE_URL="postgresql://..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
AUTH_SECRET="..."
NODE_ENV="development"
```

### Development Prerequisites
- Node.js 18+
- PostgreSQL database
- Google OAuth credentials from Google Cloud Console

## Project Context

This is a **Competency-Based Education (CBE) Platform** currently in Phase 1. The system enables:
- Instructor course and assignment management
- Student submission and progress tracking
- Competency-based learning assessment using established frameworks

The codebase follows SvelteKit conventions with TypeScript strict mode enabled and uses Prisma for type-safe database operations.