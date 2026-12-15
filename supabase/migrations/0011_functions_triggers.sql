-- ============================================================================
-- 0011_functions_triggers.sql
-- Auto-provisioning on signup, updated_at maintenance, and SECURITY DEFINER
-- helper functions used by RLS policies (kept here, not inline in policies,
-- so they run once and avoid recursive-policy evaluation).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- New auth user -> profile + default 'client' role, automatically.
-- Reads optional metadata passed at signup (full_name, phone, company_name,
-- business_type, website) so the signup form doesn't need a second write.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, company_name, business_type, website)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'company_name',
    new.raw_user_meta_data->>'business_type',
    new.raw_user_meta_data->>'website'
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'client')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Generic updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  for t in
    select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'updated_at'
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I; create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- RLS helper functions (SECURITY DEFINER: read role tables without
-- re-triggering RLS recursively).
-- ---------------------------------------------------------------------------
create or replace function public.current_role()
returns app_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.user_roles where user_id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select role from public.user_roles where user_id = auth.uid()) = 'admin', false);
$$;

create or replace function public.is_admin_or_staff()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select role from public.user_roles where user_id = auth.uid()) in ('admin', 'staff'), false);
$$;

-- True if the current user owns or is a member of the given business.
create or replace function public.owns_business(target_business_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.businesses b
    where b.id = target_business_id and b.owner_id = auth.uid()
  ) or exists (
    select 1 from public.business_members bm
    where bm.business_id = target_business_id and bm.user_id = auth.uid()
  );
$$;

-- Convenience: the caller's own business id (first/primary business owned).
create or replace function public.my_business_id()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select id from public.businesses where owner_id = auth.uid() order by created_at asc limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Invoice number generator: GTX-2026-000123
-- ---------------------------------------------------------------------------
create sequence if not exists public.invoice_number_seq;

create or replace function public.generate_invoice_number()
returns text
language sql
as $$
  select 'GTX-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.invoice_number_seq')::text, 6, '0');
$$;
