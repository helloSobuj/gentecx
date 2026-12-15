# Gentecx — Digital Marketing Agency Platform

> **Bangla deploy guide ar sob fix er list: [DEPLOY_GUIDE_BANGLA.md](./DEPLOY_GUIDE_BANGLA.md)**

A production-grade platform for Gentecx: a public marketing website, a client portal, and an admin panel, all built on Next.js and Supabase.

## What's included

- **Public website** — homepage, about, services, packages, team, testimonials, blog, case studies, careers with a working application flow, and contact — all backed by real Supabase data with sensible empty states when a table has no content yet.
- **Authentication** — Supabase Auth signup/login/forgot-password/reset-password, email confirmation callback, and a role-based access system (`client`, `staff`, `admin`) enforced by both a `proxy.ts` (edge middleware) and server-side checks on every protected page.
- **Client onboarding** — a multi-step wizard that creates the client's business profile after signup.
- **Client dashboard** (`/dashboard`) — business profile, package, services, projects (with files & comments), monthly work reports (with charts), payments, invoices (printable), documents, an **encrypted credentials vault**, support messaging, notifications, profile and security settings.
- **Admin panel** (`/admin`) — overview with live stats and a revenue chart, client management (360° view, assign packages/services), leads, full CRUD for services/packages/team/testimonials/blog/case studies/careers, job application pipeline, contact message triage, support ticket replies, invoice creation with line items, payment recording, a media library, site settings, and audit logs.
- **Database** — a complete Supabase/PostgreSQL schema (`supabase/migrations/`) with Row Level Security on every table, so a client can only ever see their own business's data.

Nothing here is a mockup: every list, form, and dashboard number reads from and writes to real Supabase tables through the policies defined in the migrations.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · React Hook Form + Zod · Recharts · Motion · Lucide icons

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase project values
npm run dev
```

Before the app is usable you need a Supabase project with the schema applied — follow **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** first, then come back here.

Full setup, first-admin creation, and day-to-day usage: **[SETUP.md](./SETUP.md)**.
Deploying to Vercel: **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

## Project structure

```
src/
  app/
    (marketing)/     # public website pages, wrapped in the marketing layout (navbar + footer)
    auth/            # login, signup, password reset, email callback
    onboarding/      # post-signup business setup wizard
    dashboard/       # client portal (protected, role = client)
    admin/           # admin panel (protected, role = admin | staff)
  components/
    ui/              # generic primitives (Button, Input, Dialog, Table, ...)
    layout/          # navbar, footer, logo
    public/          # marketing-site-specific components
    dashboard/       # shared client/admin shell (sidebar, notifications)
    admin/           # generic admin table + CRUD dialog helpers
  lib/
    supabase/        # browser/server/admin Supabase clients + auth helpers
    data/            # typed server-side data-access functions, grouped by area
    security/        # AES-256-GCM vault encryption
    validations/     # Zod schemas for every form
  types/database.ts  # hand-written types matching the SQL schema
supabase/
  migrations/        # numbered, ordered SQL migrations (schema, RLS, storage)
  seed.sql           # optional demo content, clearly marked as removable
```

## Design decisions worth knowing about

- **Roles live in their own table** (`user_roles`), never on `profiles`, so a client can edit their own profile without ever being able to touch their own role. Role changes are admin-only, enforced by RLS.
- **The credentials vault never stores plaintext.** Secrets are encrypted with AES-256-GCM (`src/lib/security/vault.ts`) before they reach the database, and every reveal/copy/create/delete is written to `credential_access_logs`.
- **Two foreign keys from `businesses.owner_id`** — one to `auth.users`, one to `profiles`. This is intentional (see the comment in `0002_core_identity.sql`): it's what lets Supabase/PostgREST embed the owner's profile directly on a `businesses` query without a manual join, since `profiles.id` and `auth.users.id` are always equal by construction.
- **Fonts load via a `<link>` tag, not `next/font/google`.** `next/font` fetches from Google at *build time*, which fails in network-restricted CI/build environments. A runtime `<link>` works everywhere. If your build environment has open internet access, switching to `next/font/google` is a fine upgrade — see the note in `src/app/layout.tsx`.
- **Invoices/reports can be printed to PDF via the browser's native print dialog** (`window.print()`) rather than a PDF-generation library, to keep the dependency footprint small. Swapping in `@react-pdf/renderer` or a serverless PDF service is a natural next step if you need a downloadable file object rather than "print to PDF."
- **Blog content is authored as HTML in a textarea**, not a rich-text editor. It renders through `dangerouslySetInnerHTML`, which is safe here because only authenticated `admin`/`staff` users (gated by RLS) can write it. Swapping in an editor like Tiptap is a drop-in replacement for that one textarea.

## What to build next

The schema and RLS policies already support a few features the UI doesn't fully surface yet — these are natural next additions rather than missing plumbing:
- Two-factor authentication (the Security page has a placeholder for it)
- Real-time notifications (currently fetched on load; Supabase Realtime subscriptions would make the bell live-update)
- A rich text editor for blog/case study content
- PDF generation for invoices/reports as downloadable files rather than browser print
