-- ============================================================================
-- 0009_careers_leads.sql
-- jobs, job_applications, leads, contact_submissions
-- ============================================================================

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  department text not null,
  location text not null,
  employment_type employment_type not null default 'full_time',
  experience_level text,
  salary_min numeric(12,2),
  salary_max numeric(12,2),
  description text not null,
  responsibilities jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  deadline date,
  openings int not null default 1,
  status job_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_status_idx on public.jobs(status);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  current_location text,
  linkedin_url text,
  portfolio_url text,
  cover_letter text,
  resume_url text not null,
  expected_salary numeric(12,2),
  years_experience numeric(4,1),
  stage application_stage not null default 'applied',
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_job_idx on public.job_applications(job_id);
create index if not exists applications_stage_idx on public.job_applications(stage);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  service_interested text,
  budget text,
  message text,
  source lead_source not null default 'other',
  status lead_status not null default 'new',
  assigned_to uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_status_idx on public.leads(status);

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  service_interested text,
  budget text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
