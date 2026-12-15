-- ============================================================================
-- 0004_projects_reports.sql
-- projects, project_members, project_files, project_comments,
-- work_reports, report_metrics
-- ============================================================================

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  title text not null,
  description text,
  status project_status not null default 'planning',
  start_date date,
  deadline date,
  budget numeric(12,2),
  progress int not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_business_idx on public.projects(business_id);

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  team_member_id uuid, -- FK to team_members added in 0008_cms.sql
  role text,
  created_at timestamptz not null default now()
);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  file_name text not null,
  file_url text not null,
  file_size bigint,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.work_reports (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  report_month date not null, -- first day of the reported month
  campaign_summary text,
  work_completed text,
  tasks_completed jsonb not null default '[]'::jsonb,
  next_month_plan text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, project_id, report_month)
);

create index if not exists work_reports_business_idx on public.work_reports(business_id);

-- Flexible key/value performance metrics per report so admin can add new
-- metric types without a schema change (leads, reach, engagement, traffic,
-- conversions, ad_spend, revenue, roas, seo_score, content_performance...).
create table if not exists public.report_metrics (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.work_reports(id) on delete cascade,
  metric_key text not null,
  metric_label text not null,
  metric_value numeric,
  unit text, -- '%', '$', 'x', 'count'
  category text, -- performance | seo | content | financial
  display_order int not null default 0
);

create index if not exists report_metrics_report_idx on public.report_metrics(report_id);
