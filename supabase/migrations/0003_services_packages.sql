-- ============================================================================
-- 0003_services_packages.sql
-- service_categories, services, packages, package_services,
-- client_services, client_packages
-- ============================================================================

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  features jsonb not null default '[]'::jsonb,
  icon text,
  image_url text,
  starting_price numeric(12,2),
  status generic_status not null default 'active',
  seo_title text,
  seo_description text,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_category_idx on public.services(category_id);
create index if not exists services_status_idx on public.services(status);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  monthly_price numeric(12,2) not null default 0,
  setup_fee numeric(12,2) not null default 0,
  deliverables jsonb not null default '[]'::jsonb,
  duration text,
  revision_policy text,
  featured boolean not null default false,
  status generic_status not null default 'active',
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.package_services (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  unique (package_id, service_id)
);

-- Services actively delivered to a given client business.
create table if not exists public.client_services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  status client_service_status not null default 'active',
  start_date date not null default current_date,
  assigned_team_member_id uuid, -- FK to team_members added in 0008_cms.sql once that table exists
  monthly_fee numeric(12,2),
  deliverables jsonb not null default '[]'::jsonb,
  progress int not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The client's currently assigned package (a business can have package
-- history over time, so this is not unique per business).
create table if not exists public.client_packages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  package_id uuid not null references public.packages(id) on delete restrict,
  start_date date not null default current_date,
  renewal_date date,
  status text not null default 'active', -- active | pending_change | ended
  requested_package_id uuid references public.packages(id) on delete set null,
  change_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_services_business_idx on public.client_services(business_id);
create index if not exists client_packages_business_idx on public.client_packages(business_id);
