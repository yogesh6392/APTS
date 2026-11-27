# APTS — Student Project Management & Evaluation Platform

A modern, Linear-inspired capstone project lifecycle and accreditation governance platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **Framer Motion**, and **PostgreSQL (Neon / Supabase)** with **Drizzle ORM**.

---

## 1. Architectural Highlights

- **Modern Full-Stack Architecture**: Next.js 15 App Router with React Server Components (RSC) and Server Actions.
- **Server-Enforced RBAC Middleware**: Strict role-based routing (`/student`, `/teacher`, `/admin`) enforced at the server level via NextAuth v5 session middleware.
- **Linear.app Design System**: Inter typography (13–14px body, 600 weight headings), neutral dark palette (`#08090A` / `#101113`) with single accent `#5E6AD2`, 1px subtle borders, dense tables (36–40px rows), and small colored status dots (no badges, zero emojis).
- **Global Command Palette**: `Cmd/Ctrl+K` for instant command execution, plus keyboard shortcuts (`C` for new submission, `G` then `D` for dashboard).
- **100-Mark Accreditation Rubric**: Standardized 7-criterion rubric (Problem 15, Implementation 25, Innovation 15, Documentation 15, UI/UX 10, Presentation 10, Completeness 10) dynamically loaded from settings. Empty until project evaluation begins.
- **Version Provenance Ledger**: Automated provenance tracking (`v1`, `v2`, `v3`) with student changelogs and guide directives.
- **Hosted Postgres**: Clean relational schema with Drizzle ORM, zero SQLite serverless concurrency/file-lock issues.

---

## 2. Environment Variables

Create `.env.local` in the project root:

```env
# Database (Neon / Supabase Serverless Postgres)
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/apts?sslmode=require"

# NextAuth v5 Configuration
AUTH_SECRET="your-32-byte-secret-key-here"
AUTH_URL="http://localhost:3000"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

To generate `AUTH_SECRET`:
```bash
openssl rand -base64 32
```

---

## 3. Database Migration & Seeding

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Generate and push Drizzle migrations**:
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

3. **Seed database**:
   - In **development** mode (`NODE_ENV=development`): Seeds the root admin (`admin@univ.edu`), a demo faculty guide (`faculty.guide@univ.edu`), a demo student (`candidate.student@univ.edu`), and an initial project with milestones.
   - In **production** mode (`NODE_ENV=production`): Seeds **only** the root administrator. No demo accounts or personal data are ever created in production.
   ```bash
   pnpm db:seed
   ```

---

## 4. Phase-by-Phase Changelog

### Phase 1: Authentication & Postgres Migration
- **Fixed Sign-In Failure**: Eliminated read-only SQLite serverless filesystem errors by migrating to hosted Postgres via Drizzle ORM.
- **Real Routes**: Replaced hash-based routing (`#/student/...`) with real server-rendered paths: `/login`, `/register`, `/student`, `/teacher`, and `/admin`.
- **Server Middleware**: Enforced RBAC at `src/middleware.ts` — requests to `/student`, `/teacher`, or `/admin` are verified server-side. Unauthorized users are immediately redirected.
- **Single Sign-In Entrypoint**: One "Sign in" button; user's role is detected upon credential authentication and directed to their respective workspace.
- **Security & Hygiene**: Bcrypt 12-round hashing, in-memory IP rate limiting, and session timeout. Removed all demo buttons and hardcoded personal data from production source code.

### Phase 2: Linear.app Design System
- **Typography & Color**: Inter font stack, 13px base size, neutral dark background (`#08090A` / `#101113`) with single `#5E6AD2` accent and light theme toggle.
- **Icons & Micro-interactions**: 100% Lucide 16px icons. Zero emojis. 120ms transitions, 1px subtle borders, 6–8px border radius.
- **Status Representation**: Small colored dots (`Draft`, `Submitted`, `In Review`, `Changes Requested`, `Approved`, `Graded`).
- **Dense Data Display**: Row heights calibrated to 36–40px with inline actions and CSV export.
- **Navigation**: 220px collapsible sidebar, breadcrumb topbar, and `Cmd/Ctrl+K` command palette.

### Phase 3: Interactive Landing Page
- **Hero & Live Stepper**: Headline, subline, single CTA, and an animated 7-stage status stepper cycling smoothly.
- **Real Metrics**: Factual counters (7 stages, 100 marks, 3 roles, unlimited versions) replacing unverified marketing numbers.
- **Live Rubric Calculator**: Interactive 7-slider preview showing how the 100-mark rubric computes aggregate scores and grades.
- **Interactive Bento & FAQ**: Responsive feature cards and accessible FAQ accordion.

### Phase 4: Realistic Student Portal
- **Dashboard**: Countdown to next milestone, current capstone status pill, latest supervisor directive, upcoming viva card, and max 3 KPI cards.
- **Proposal-First Workflow**: Synopsis submission required before development clearance.
- **Provenance & Resubmission**: Version history (`v1`, `v2`, `v3`) with changelog and timestamped diff notes.
- **Weekly Progress Logs**: Effort recording (hours spent, work done, blockers) with inline mentor feedback.
- **Discussion Thread**: Per-project comment box for continuous guide collaboration.
- **Pre-Submit Checklist & Upload**: File type/size validation (<50MB) and drag-and-drop zone with progress animation.

### Phase 5: Faculty Guide & Admin Portals
- **Merged Projects Directory**: Replaced isolated review pages with one unified `Projects` page featuring filter tabs (`All`, `Submitted`, `Under Review`, `Changes Requested`, `Approved`, `Graded`), live search, and CSV export.
- **Configurable 100-Mark Rubric**: Loaded dynamically from institutional settings (`institution_settings` table), empty by default until project evaluation starts.
- **Data Consistency**: Unified faculty profiles (single faculty name per account), uniform rubric labeling.
- **Admin Governance**: Student management (activate, suspend, reset password), faculty roster, institution settings, and status audit trail.

---

## 5. Verification Checklist (All 3 Roles)

### Student Role
- [x] Navigate to `/login`, enter candidate credentials (`candidate.student@univ.edu` / `Student@2026!`).
- [x] Server redirects to `/student` workspace. Attempting to access `/admin` or `/teacher` triggers HTTP 307 redirect back to `/student`.
- [x] Dashboard displays next milestone countdown, current project status dot, and logged hours.
- [x] Draft and submit a project proposal with drag-and-drop document upload.
- [x] Submit weekly progress log and view supervisor remarks.
- [x] Resubmit version (`v2`) when revisions are requested.

### Faculty Guide Role
- [x] Navigate to `/login`, enter faculty credentials (`faculty.guide@univ.edu` / `Teacher@2026!`).
- [x] Server detects teacher role and redirects to `/teacher` workspace.
- [x] Projects review queue displays all submitted capstones with filter tabs.
- [x] Click "Review" to move project to `Under Review`.
- [x] Open Rubric Evaluator: 7 criteria load empty by default (0/100). Adjust scores and verify aggregate grade calculation (`Grade A+` at 90+).
- [x] Publish grade or save draft. Verify published grade appears in student's dashboard.

### Administrator Role
- [x] Navigate to `/login`, enter admin credentials (`admin@univ.edu` / `Admin@2026!`).
- [x] Server routes directly to `/admin` command center.
- [x] Dashboard displays cohort metrics, workflow stage distribution, and grade distribution.
- [x] Students page allows account deactivation, reactivation, and password resets.
- [x] Projects page allows filtering and CSV export.
- [x] Institution settings page updates college name, degree programs, and submission deadlines.
- [x] Audit log displays complete history of status changes with timestamps and user roles.

---

## 6. Vercel Deployment Guide

1. Push your code to GitHub:
   ```bash
   git add -A
   git commit -m "feat: complete Next.js full-stack rebuild of APTS"
   git push origin main
   ```
2. Open your [Vercel Dashboard](https://vercel.com/) and import the repository.
3. Vercel will automatically detect **Next.js**.
4. In **Project Settings > Environment Variables**, add:
   - `DATABASE_URL`: Connection string from Neon Postgres.
   - `AUTH_SECRET`: Random 32-character secret (`openssl rand -base64 32`).
   - `AUTH_URL`: Your Vercel production URL (e.g. `https://apts-eight.vercel.app`).
   - `NODE_ENV`: `production`.
5. Click **Deploy**. Vercel will run `next build` and deploy the App Router serverless endpoints.
