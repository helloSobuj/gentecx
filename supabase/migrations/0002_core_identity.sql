-- ============================================================================
-- 0002_core_identity.sql
-- profiles, user_roles, businesses, business_members
-- ============================================================================

-- One row per auth.users, holds display/profile info (never the role itself,
-- so a client can edit their own profile without ever touching their role).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  avatar_url text,
  company_name text,
  business_type text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Role assignment lives in its own table (never editable by the user it
-- belongs to). Admin/staff assignment happens server-side only.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role app_role not null default 'client',
  permissions jsonb not null default '{}'::jsonb, -- granular staff permissions
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null,
  logo_url text,
  category text,
  website text,
  phone text,
  email text,
  address text,
  social_links jsonb not null default '{}'::jsonb,
  description text,
  target_audience text,
  target_location text,
  brand_info jsonb not null default '{}'::jsonb,
  onboarding_step int not null default 1,
  onboarding_completed boolean not null default false,
  account_manager_id uuid references auth.users(id) on delete set null,
  status generic_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists businesses_owner_idx on public.businesses(owner_id);

-- Second FK on the same column, pointing at profiles instead of auth.users.
-- This is safe because handle_new_user() guarantees profiles.id == auth.users.id
-- for every user, and it's what lets PostgREST embed `profiles` data directly
-- on a `businesses` query (e.g. `.select("*, profiles!businesses_owner_id_profiles_fkey(full_name)")`)
-- without a manual join.
do $$ begin
  alter table public.businesses
    add constraint businesses_owner_id_profiles_fkey
    foreign key (owner_id) references public.profiles(id) on delete cascade;
exception when duplicate_object then null; end $$;

-- Allows a business to have more than one logged-in user later.
create table if not exists public.business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner',
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create index if not exists business_members_user_idx on public.business_members(user_id);
