-- ============================================================================
-- 0010_media_audit_settings.sql
-- media, audit_logs, site_settings
-- ============================================================================

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_type text,
  file_size bigint,
  storage_path text not null,
  url text not null,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,          -- e.g. "client.created", "invoice.updated"
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);
create index if not exists audit_logs_user_idx on public.audit_logs(user_id);

-- Singleton settings row (id is always 1). Admin -> Settings edits this row.
create table if not exists public.site_settings (
  id int primary key default 1,
  company_name text not null default 'Gentecx',
  logo_url text,
  favicon_url text,
  phone text default '+880 1400-939991',
  email text default 'contact.gentecx@gmail.com',
  address text default 'Salimullah Road, Mohammadpur, Dhaka - 1207, Bangladesh',
  social_links jsonb not null default '{}'::jsonb,
  footer_text text default 'Growing | Innovation | Solution',
  business_hours jsonb not null default '{}'::jsonb,
  google_map_embed text,
  seo_defaults jsonb not null default '{}'::jsonb,
  ga4_id text,
  gtm_id text,
  meta_pixel_id text,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1)
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;
