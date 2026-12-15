-- ============================================================================
-- 0008_cms.sql
-- team_members, testimonials, blog_*, case_studies
-- Also backfills the team_member foreign keys deferred from 0003 and 0004.
-- ============================================================================

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text not null,
  department text,
  bio text,
  photo_url text,
  experience_years int,
  skills jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  rating numeric(2,1) check (rating between 0 and 5),
  featured boolean not null default false,
  display_order int not null default 0,
  status generic_status not null default 'active',
  user_id uuid references auth.users(id) on delete set null, -- optional login for staff
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$ begin
  alter table public.client_services
    add constraint client_services_team_member_fk
    foreign key (assigned_team_member_id) references public.team_members(id) on delete set null;
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.project_members
    add constraint project_members_team_member_fk
    foreign key (team_member_id) references public.team_members(id) on delete set null;
exception when duplicate_object then null; end $$;

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  company text,
  position text,
  photo_url text,
  review text not null,
  rating int not null default 5 check (rating between 1 and 5),
  project_service text,
  featured boolean not null default false,
  testimonial_date date not null default current_date,
  status generic_status not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table if not exists public.blog_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null,
  featured_image text,
  author_id uuid references auth.users(id) on delete set null,
  category_id uuid references public.blog_categories(id) on delete set null,
  status content_status not null default 'draft',
  published_at timestamptz,
  reading_time int,
  seo_title text,
  seo_description text,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_idx on public.blog_posts(status, published_at);

create table if not exists public.blog_post_tags (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  tag_id uuid not null references public.blog_tags(id) on delete cascade,
  unique (post_id, tag_id)
);

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  industry text,
  project_title text not null,
  slug text not null unique,
  challenge text,
  strategy text,
  solution text,
  execution text,
  results text,
  metrics jsonb not null default '[]'::jsonb, -- [{ "label": "Leads", "value": "+120%" }]
  images jsonb not null default '[]'::jsonb,
  services_used jsonb not null default '[]'::jsonb,
  testimonial text,
  project_duration text,
  featured boolean not null default false,
  status content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
