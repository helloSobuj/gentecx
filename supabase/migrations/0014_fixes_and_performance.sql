-- ============================================================================
-- 0014_fixes_and_performance.sql
--
-- SAFE TO RUN ON AN EXISTING DATABASE, and safe to run more than once.
-- Run it after 0001-0013 (or on top of a database that already has them).
--
--  1. Backfills profiles / user_roles for accounts created BEFORE the signup
--     trigger existed (those users could log in but onboarding failed with a
--     foreign-key error, so they never reached the dashboard).
--  2. Hardens handle_new_user() so a bad metadata value can never block signup.
--  3. Adds missing indexes on foreign keys used by joins and RLS checks.
--  4. Re-creates every RLS policy with `(select fn())` wrappers so Postgres
--     evaluates role checks ONCE per query instead of once per row
--     (Supabase's recommended RLS performance pattern).
--  5. Fixes storage policies that cast folder names with ::uuid -- a
--     non-uuid folder raised "invalid input syntax for type uuid" and broke
--     unrelated storage requests.
--  6. Stops clients from editing admin-controlled columns on their own rows
--     (package/status on client_packages; status/owner/account manager on
--     businesses). Previously a client could switch themselves to any
--     package directly through the API.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1 + 2. Signup trigger hardening and backfill
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, full_name, phone, company_name, business_type, website)
    values (
      new.id,
      coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, 'user'), '@', 1)),
      new.raw_user_meta_data->>'phone',
      new.raw_user_meta_data->>'company_name',
      new.raw_user_meta_data->>'business_type',
      new.raw_user_meta_data->>'website'
    )
    on conflict (id) do nothing;
  exception when others then
    -- Never block account creation because of profile metadata.
    insert into public.profiles (id, full_name)
    values (new.id, split_part(coalesce(new.email, 'user'), '@', 1))
    on conflict (id) do nothing;
  end;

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

insert into public.profiles (id, full_name, phone, company_name, business_type, website)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(u.email, 'user'), '@', 1)),
  u.raw_user_meta_data->>'phone',
  u.raw_user_meta_data->>'company_name',
  u.raw_user_meta_data->>'business_type',
  u.raw_user_meta_data->>'website'
from auth.users u
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
select u.id, 'client' from auth.users u
on conflict (user_id) do nothing;

-- Make sure the singleton settings row exists (settings page updates id = 1).
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Missing foreign-key indexes
-- ---------------------------------------------------------------------------
create index if not exists project_files_project_idx       on public.project_files(project_id);
create index if not exists project_comments_project_idx    on public.project_comments(project_id);
create index if not exists project_members_project_idx     on public.project_members(project_id);
create index if not exists invoice_items_invoice_idx       on public.invoice_items(invoice_id);
create index if not exists ticket_messages_ticket_idx      on public.ticket_messages(ticket_id);
create index if not exists work_reports_project_idx        on public.work_reports(project_id);
create index if not exists projects_service_idx            on public.projects(service_id);
create index if not exists client_services_service_idx     on public.client_services(service_id);
create index if not exists client_packages_package_idx     on public.client_packages(package_id);
create index if not exists package_services_service_idx    on public.package_services(service_id);
create index if not exists blog_posts_category_idx         on public.blog_posts(category_id);
create index if not exists blog_post_tags_tag_idx          on public.blog_post_tags(tag_id);
create index if not exists businesses_account_manager_idx  on public.businesses(account_manager_id);
create index if not exists support_tickets_assigned_idx    on public.support_tickets(assigned_to);
create index if not exists leads_assigned_idx              on public.leads(assigned_to);
create index if not exists notifications_user_created_idx  on public.notifications(user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 5. Safe uuid cast for storage policies
-- ---------------------------------------------------------------------------
create or replace function public.safe_uuid(value text)
returns uuid
language plpgsql
immutable
as $$
begin
  return value::uuid;
exception when others then
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Column guards for client-editable rows
-- ---------------------------------------------------------------------------
create or replace function public.guard_client_package_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin_or_staff() or auth.uid() is null then
    return new; -- staff, or service-role/maintenance access
  end if;
  -- Clients may only file a change request.
  new.package_id   := old.package_id;
  new.business_id  := old.business_id;
  new.start_date   := old.start_date;
  new.renewal_date := old.renewal_date;
  if new.status is distinct from old.status and new.status <> 'pending_change' then
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_client_package_update on public.client_packages;
create trigger guard_client_package_update
  before update on public.client_packages
  for each row execute function public.guard_client_package_update();

create or replace function public.guard_business_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin_or_staff() or auth.uid() is null then
    return new;
  end if;
  new.owner_id           := old.owner_id;
  new.status             := old.status;
  new.account_manager_id := old.account_manager_id;
  return new;
end;
$$;

drop trigger if exists guard_business_update on public.businesses;
create trigger guard_business_update
  before update on public.businesses
  for each row execute function public.guard_business_update();

-- ---------------------------------------------------------------------------
-- 4. RLS policies (optimised). Identical rules to 0012, evaluated faster.
-- ---------------------------------------------------------------------------

drop policy if exists "profiles_select_own_or_staff" on public.profiles;
create policy "profiles_select_own_or_staff" on public.profiles
  for select using (id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin" on public.user_roles
  for select using (user_id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "user_roles_admin_write" on public.user_roles;
create policy "user_roles_admin_write" on public.user_roles
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "businesses_select" on public.businesses;
create policy "businesses_select" on public.businesses
  for select using (owner_id = (select auth.uid()) or public.owns_business(id) or (select public.is_admin_or_staff()));

drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own" on public.businesses
  for insert with check (owner_id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "businesses_update" on public.businesses;
create policy "businesses_update" on public.businesses
  for update using (owner_id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "businesses_admin_delete" on public.businesses;
create policy "businesses_admin_delete" on public.businesses
  for delete using ((select public.is_admin()));

drop policy if exists "business_members_select" on public.business_members;
create policy "business_members_select" on public.business_members
  for select using (user_id = (select auth.uid()) or public.owns_business(business_id) or (select public.is_admin_or_staff()));

drop policy if exists "business_members_manage" on public.business_members;
create policy "business_members_manage" on public.business_members
  for all using (public.owns_business(business_id) or (select public.is_admin_or_staff()))
  with check (public.owns_business(business_id) or (select public.is_admin_or_staff()));

drop policy if exists "service_categories_public_read" on public.service_categories;
create policy "service_categories_public_read" on public.service_categories for select using (true);
drop policy if exists "service_categories_admin_write" on public.service_categories;
create policy "service_categories_admin_write" on public.service_categories
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
  for select using (status = 'active' or (select public.is_admin_or_staff()));
drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write" on public.services
  for insert with check ((select public.is_admin_or_staff()));
drop policy if exists "services_admin_update" on public.services;
create policy "services_admin_update" on public.services
  for update using ((select public.is_admin_or_staff()));
drop policy if exists "services_admin_delete" on public.services;
create policy "services_admin_delete" on public.services
  for delete using ((select public.is_admin_or_staff()));

drop policy if exists "packages_public_read" on public.packages;
create policy "packages_public_read" on public.packages
  for select using (status = 'active' or (select public.is_admin_or_staff()));
drop policy if exists "packages_admin_write" on public.packages;
create policy "packages_admin_write" on public.packages
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "package_services_public_read" on public.package_services;
create policy "package_services_public_read" on public.package_services for select using (true);
drop policy if exists "package_services_admin_write" on public.package_services;
create policy "package_services_admin_write" on public.package_services
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "client_services_select" on public.client_services;
create policy "client_services_select" on public.client_services
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "client_services_admin_write" on public.client_services;
create policy "client_services_admin_write" on public.client_services
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "client_packages_select" on public.client_packages;
create policy "client_packages_select" on public.client_packages
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "client_packages_client_request" on public.client_packages;
create policy "client_packages_client_request" on public.client_packages
  for update using (public.owns_business(business_id))
  with check (public.owns_business(business_id));
drop policy if exists "client_packages_admin_write" on public.client_packages;
create policy "client_packages_admin_write" on public.client_packages
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "projects_select" on public.projects;
create policy "projects_select" on public.projects
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "projects_admin_write" on public.projects;
create policy "projects_admin_write" on public.projects
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "project_members_select" on public.project_members;
create policy "project_members_select" on public.project_members
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "project_members_admin_write" on public.project_members;
create policy "project_members_admin_write" on public.project_members
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "project_files_select" on public.project_files;
create policy "project_files_select" on public.project_files
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "project_files_insert" on public.project_files;
create policy "project_files_insert" on public.project_files
  for insert with check (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "project_files_admin_delete" on public.project_files;
create policy "project_files_admin_delete" on public.project_files
  for delete using ((select public.is_admin_or_staff()));

drop policy if exists "project_comments_select" on public.project_comments;
create policy "project_comments_select" on public.project_comments
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "project_comments_insert" on public.project_comments;
create policy "project_comments_insert" on public.project_comments
  for insert with check (
    author_id = (select auth.uid()) and
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or (select public.is_admin_or_staff())))
  );

drop policy if exists "work_reports_select" on public.work_reports;
create policy "work_reports_select" on public.work_reports
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "work_reports_admin_write" on public.work_reports;
create policy "work_reports_admin_write" on public.work_reports
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "report_metrics_select" on public.report_metrics;
create policy "report_metrics_select" on public.report_metrics
  for select using (
    exists (select 1 from public.work_reports r where r.id = report_id and (public.owns_business(r.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "report_metrics_admin_write" on public.report_metrics;
create policy "report_metrics_admin_write" on public.report_metrics
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "invoices_select" on public.invoices;
create policy "invoices_select" on public.invoices
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "invoices_admin_write" on public.invoices;
create policy "invoices_admin_write" on public.invoices
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "invoice_items_select" on public.invoice_items;
create policy "invoice_items_select" on public.invoice_items
  for select using (
    exists (select 1 from public.invoices i where i.id = invoice_id and (public.owns_business(i.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "invoice_items_admin_write" on public.invoice_items;
create policy "invoice_items_admin_write" on public.invoice_items
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "payments_select" on public.payments;
create policy "payments_select" on public.payments
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "payments_admin_write" on public.payments;
create policy "payments_admin_write" on public.payments
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "credentials_select" on public.credentials;
create policy "credentials_select" on public.credentials
  for select using (public.owns_business(business_id) or (select public.is_admin()));
drop policy if exists "credentials_write" on public.credentials;
create policy "credentials_write" on public.credentials
  for all using (public.owns_business(business_id) or (select public.is_admin()))
  with check (public.owns_business(business_id) or (select public.is_admin()));

drop policy if exists "credential_logs_select" on public.credential_access_logs;
create policy "credential_logs_select" on public.credential_access_logs
  for select using (
    (select public.is_admin()) or exists (
      select 1 from public.credentials c where c.id = credential_id and public.owns_business(c.business_id)
    )
  );
drop policy if exists "credential_logs_insert" on public.credential_access_logs;
create policy "credential_logs_insert" on public.credential_access_logs
  for insert with check (
    accessed_by = (select auth.uid()) and exists (
      select 1 from public.credentials c where c.id = credential_id and (public.owns_business(c.business_id) or (select public.is_admin()))
    )
  );

drop policy if exists "tickets_select" on public.support_tickets;
create policy "tickets_select" on public.support_tickets
  for select using (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "tickets_insert" on public.support_tickets;
create policy "tickets_insert" on public.support_tickets
  for insert with check (public.owns_business(business_id) or (select public.is_admin_or_staff()));
drop policy if exists "tickets_update" on public.support_tickets;
create policy "tickets_update" on public.support_tickets
  for update using (public.owns_business(business_id) or (select public.is_admin_or_staff()));

drop policy if exists "ticket_messages_select" on public.ticket_messages;
create policy "ticket_messages_select" on public.ticket_messages
  for select using (
    exists (select 1 from public.support_tickets t where t.id = ticket_id and (public.owns_business(t.business_id) or (select public.is_admin_or_staff())))
  );
drop policy if exists "ticket_messages_insert" on public.ticket_messages;
create policy "ticket_messages_insert" on public.ticket_messages
  for insert with check (
    sender_id = (select auth.uid()) and
    exists (select 1 from public.support_tickets t where t.id = ticket_id and (public.owns_business(t.business_id) or (select public.is_admin_or_staff())))
  );

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
  for select using (user_id = (select auth.uid()));
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update using (user_id = (select auth.uid()));
drop policy if exists "notifications_insert" on public.notifications;
create policy "notifications_insert" on public.notifications
  for insert with check ((select public.is_admin_or_staff()) or user_id = (select auth.uid()));

drop policy if exists "team_public_read" on public.team_members;
create policy "team_public_read" on public.team_members
  for select using (status = 'active' or (select public.is_admin_or_staff()));
drop policy if exists "team_admin_write" on public.team_members;
create policy "team_admin_write" on public.team_members
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials
  for select using (status = 'active' or (select public.is_admin_or_staff()));
drop policy if exists "testimonials_admin_write" on public.testimonials;
create policy "testimonials_admin_write" on public.testimonials
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "blog_categories_public_read" on public.blog_categories;
create policy "blog_categories_public_read" on public.blog_categories for select using (true);
drop policy if exists "blog_categories_admin_write" on public.blog_categories;
create policy "blog_categories_admin_write" on public.blog_categories
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "blog_tags_public_read" on public.blog_tags;
create policy "blog_tags_public_read" on public.blog_tags for select using (true);
drop policy if exists "blog_tags_admin_write" on public.blog_tags;
create policy "blog_tags_admin_write" on public.blog_tags
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "blog_posts_public_read" on public.blog_posts;
create policy "blog_posts_public_read" on public.blog_posts
  for select using ((status = 'published' and published_at <= now()) or (select public.is_admin_or_staff()));
drop policy if exists "blog_posts_admin_write" on public.blog_posts;
create policy "blog_posts_admin_write" on public.blog_posts
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "blog_post_tags_public_read" on public.blog_post_tags;
create policy "blog_post_tags_public_read" on public.blog_post_tags for select using (true);
drop policy if exists "blog_post_tags_admin_write" on public.blog_post_tags;
create policy "blog_post_tags_admin_write" on public.blog_post_tags
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "case_studies_public_read" on public.case_studies;
create policy "case_studies_public_read" on public.case_studies
  for select using (status = 'published' or (select public.is_admin_or_staff()));
drop policy if exists "case_studies_admin_write" on public.case_studies;
create policy "case_studies_admin_write" on public.case_studies
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "jobs_public_read" on public.jobs;
create policy "jobs_public_read" on public.jobs
  for select using (status = 'published' or (select public.is_admin_or_staff()));
drop policy if exists "jobs_admin_write" on public.jobs;
create policy "jobs_admin_write" on public.jobs
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "applications_public_insert" on public.job_applications;
create policy "applications_public_insert" on public.job_applications
  for insert with check (true);
drop policy if exists "applications_admin_read" on public.job_applications;
create policy "applications_admin_read" on public.job_applications
  for select using ((select public.is_admin_or_staff()));
drop policy if exists "applications_admin_write" on public.job_applications;
create policy "applications_admin_write" on public.job_applications
  for update using ((select public.is_admin_or_staff()));
drop policy if exists "applications_admin_delete" on public.job_applications;
create policy "applications_admin_delete" on public.job_applications
  for delete using ((select public.is_admin_or_staff()));

drop policy if exists "leads_public_insert" on public.leads;
create policy "leads_public_insert" on public.leads for insert with check (true);
drop policy if exists "leads_admin_read" on public.leads;
create policy "leads_admin_read" on public.leads for select using ((select public.is_admin_or_staff()));
drop policy if exists "leads_admin_write" on public.leads;
create policy "leads_admin_write" on public.leads for update using ((select public.is_admin_or_staff()));
drop policy if exists "leads_admin_delete" on public.leads;
create policy "leads_admin_delete" on public.leads for delete using ((select public.is_admin_or_staff()));

drop policy if exists "contact_public_insert" on public.contact_submissions;
create policy "contact_public_insert" on public.contact_submissions for insert with check (true);
drop policy if exists "contact_admin_read" on public.contact_submissions;
create policy "contact_admin_read" on public.contact_submissions for select using ((select public.is_admin_or_staff()));
drop policy if exists "contact_admin_write" on public.contact_submissions;
create policy "contact_admin_write" on public.contact_submissions for update using ((select public.is_admin_or_staff()));
drop policy if exists "contact_admin_delete" on public.contact_submissions;
create policy "contact_admin_delete" on public.contact_submissions for delete using ((select public.is_admin_or_staff()));

drop policy if exists "media_staff_all" on public.media;
create policy "media_staff_all" on public.media
  for all using ((select public.is_admin_or_staff())) with check ((select public.is_admin_or_staff()));

drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs for select using ((select public.is_admin()));
drop policy if exists "audit_logs_insert" on public.audit_logs;
create policy "audit_logs_insert" on public.audit_logs
  for insert with check (user_id = (select auth.uid()) or (select public.is_admin_or_staff()));

drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read" on public.site_settings for select using (true);
drop policy if exists "settings_admin_update" on public.site_settings;
create policy "settings_admin_update" on public.site_settings for update using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- 5 (cont). Storage policies using safe_uuid()
-- ---------------------------------------------------------------------------
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_write" on storage.objects;
create policy "avatars_owner_write" on storage.objects
  for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects
  for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects
  for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects
  for select using (bucket_id = 'business-logos');

drop policy if exists "logos_owner_write" on storage.objects;
create policy "logos_owner_write" on storage.objects
  for insert with check (
    bucket_id = 'business-logos' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  );

drop policy if exists "logos_owner_update" on storage.objects;
create policy "logos_owner_update" on storage.objects
  for update using (
    bucket_id = 'business-logos' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  );

drop policy if exists "logos_owner_delete" on storage.objects;
create policy "logos_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'business-logos' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  );

drop policy if exists "media_bucket_public_read" on storage.objects;
create policy "media_bucket_public_read" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media_bucket_staff_write" on storage.objects;
create policy "media_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'media' and (select public.is_admin_or_staff()));

drop policy if exists "media_bucket_staff_delete" on storage.objects;
create policy "media_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'media' and (select public.is_admin_or_staff()));

drop policy if exists "resumes_public_upload" on storage.objects;
create policy "resumes_public_upload" on storage.objects
  for insert with check (bucket_id = 'resumes');

drop policy if exists "resumes_staff_read" on storage.objects;
create policy "resumes_staff_read" on storage.objects
  for select using (bucket_id = 'resumes' and (select public.is_admin_or_staff()));

drop policy if exists "resumes_staff_delete" on storage.objects;
create policy "resumes_staff_delete" on storage.objects
  for delete using (bucket_id = 'resumes' and (select public.is_admin_or_staff()));

drop policy if exists "project_files_bucket_rw" on storage.objects;
create policy "project_files_bucket_rw" on storage.objects
  for all using (
    bucket_id = 'project-files' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  )
  with check (
    bucket_id = 'project-files' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  );

drop policy if exists "documents_bucket_rw" on storage.objects;
create policy "documents_bucket_rw" on storage.objects
  for all using (
    bucket_id = 'documents' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  )
  with check (
    bucket_id = 'documents' and (
      public.owns_business(public.safe_uuid((storage.foldername(name))[1])) or (select public.is_admin_or_staff())
    )
  );
