-- ============================================================================
-- 0012_rls_policies.sql
-- Enables RLS on every table and defines least-privilege policies.
-- Convention:
--   - "public read" = anon + authenticated can SELECT published/active rows.
--   - admin/staff (public.is_admin_or_staff()) get broad management access.
--   - clients only ever see rows tied to a business they own or belong to,
--     via public.owns_business(business_id).
-- All helper functions are SECURITY DEFINER (see 0011) so they can be used
-- inside policies without recursive RLS evaluation.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own_or_staff" on public.profiles;
create policy "profiles_select_own_or_staff" on public.profiles
  for select using (id = auth.uid() or public.is_admin_or_staff());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid() or public.is_admin_or_staff());

-- Row creation happens exclusively via the handle_new_user trigger
-- (SECURITY DEFINER), so no INSERT policy is granted to regular roles.

-- ---------------------------------------------------------------------------
-- user_roles  (role assignment: admin-managed only)
-- ---------------------------------------------------------------------------
alter table public.user_roles enable row level security;

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin" on public.user_roles
  for select using (user_id = auth.uid() or public.is_admin_or_staff());

drop policy if exists "user_roles_admin_write" on public.user_roles;
create policy "user_roles_admin_write" on public.user_roles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- businesses / business_members
-- ---------------------------------------------------------------------------
alter table public.businesses enable row level security;

drop policy if exists "businesses_select" on public.businesses;
create policy "businesses_select" on public.businesses
  for select using (owner_id = auth.uid() or public.owns_business(id) or public.is_admin_or_staff());

drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own" on public.businesses
  for insert with check (owner_id = auth.uid() or public.is_admin_or_staff());

drop policy if exists "businesses_update" on public.businesses;
create policy "businesses_update" on public.businesses
  for update using (owner_id = auth.uid() or public.is_admin_or_staff());

drop policy if exists "businesses_admin_delete" on public.businesses;
create policy "businesses_admin_delete" on public.businesses
  for delete using (public.is_admin());

alter table public.business_members enable row level security;

drop policy if exists "business_members_select" on public.business_members;
create policy "business_members_select" on public.business_members
  for select using (user_id = auth.uid() or public.owns_business(business_id) or public.is_admin_or_staff());

drop policy if exists "business_members_manage" on public.business_members;
create policy "business_members_manage" on public.business_members
  for all using (public.owns_business(business_id) or public.is_admin_or_staff())
  with check (public.owns_business(business_id) or public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Catalog: service_categories, services, packages, package_services
-- Publicly readable when active; only admin/staff can write.
-- ---------------------------------------------------------------------------
alter table public.service_categories enable row level security;
drop policy if exists "service_categories_public_read" on public.service_categories;
create policy "service_categories_public_read" on public.service_categories for select using (true);
drop policy if exists "service_categories_admin_write" on public.service_categories;
create policy "service_categories_admin_write" on public.service_categories
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.services enable row level security;
drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
  for select using (status = 'active' or public.is_admin_or_staff());
drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write" on public.services
  for insert with check (public.is_admin_or_staff());
drop policy if exists "services_admin_update" on public.services;
create policy "services_admin_update" on public.services
  for update using (public.is_admin_or_staff());
drop policy if exists "services_admin_delete" on public.services;
create policy "services_admin_delete" on public.services
  for delete using (public.is_admin_or_staff());

alter table public.packages enable row level security;
drop policy if exists "packages_public_read" on public.packages;
create policy "packages_public_read" on public.packages
  for select using (status = 'active' or public.is_admin_or_staff());
drop policy if exists "packages_admin_write" on public.packages;
create policy "packages_admin_write" on public.packages
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.package_services enable row level security;
drop policy if exists "package_services_public_read" on public.package_services;
create policy "package_services_public_read" on public.package_services for select using (true);
drop policy if exists "package_services_admin_write" on public.package_services;
create policy "package_services_admin_write" on public.package_services
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- client_services / client_packages
-- ---------------------------------------------------------------------------
alter table public.client_services enable row level security;
drop policy if exists "client_services_select" on public.client_services;
create policy "client_services_select" on public.client_services
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "client_services_admin_write" on public.client_services;
create policy "client_services_admin_write" on public.client_services
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.client_packages enable row level security;
drop policy if exists "client_packages_select" on public.client_packages;
create policy "client_packages_select" on public.client_packages
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
-- Clients may request an upgrade/downgrade (write limited to the
-- requested_package_id / change_requested_at columns at the app layer);
-- admin approves by changing package_id/status.
drop policy if exists "client_packages_client_request" on public.client_packages;
create policy "client_packages_client_request" on public.client_packages
  for update using (public.owns_business(business_id))
  with check (public.owns_business(business_id));
drop policy if exists "client_packages_admin_write" on public.client_packages;
create policy "client_packages_admin_write" on public.client_packages
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- projects and children
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;
drop policy if exists "projects_select" on public.projects;
create policy "projects_select" on public.projects
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "projects_admin_write" on public.projects;
create policy "projects_admin_write" on public.projects
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.project_members enable row level security;
drop policy if exists "project_members_select" on public.project_members;
create policy "project_members_select" on public.project_members
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "project_members_admin_write" on public.project_members;
create policy "project_members_admin_write" on public.project_members
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.project_files enable row level security;
drop policy if exists "project_files_select" on public.project_files;
create policy "project_files_select" on public.project_files
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "project_files_insert" on public.project_files;
create policy "project_files_insert" on public.project_files
  for insert with check (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "project_files_admin_delete" on public.project_files;
create policy "project_files_admin_delete" on public.project_files
  for delete using (public.is_admin_or_staff());

alter table public.project_comments enable row level security;
drop policy if exists "project_comments_select" on public.project_comments;
create policy "project_comments_select" on public.project_comments
  for select using (
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "project_comments_insert" on public.project_comments;
create policy "project_comments_insert" on public.project_comments
  for insert with check (
    author_id = auth.uid() and
    exists (select 1 from public.projects p where p.id = project_id and (public.owns_business(p.business_id) or public.is_admin_or_staff()))
  );

-- ---------------------------------------------------------------------------
-- work_reports / report_metrics (client: read-only)
-- ---------------------------------------------------------------------------
alter table public.work_reports enable row level security;
drop policy if exists "work_reports_select" on public.work_reports;
create policy "work_reports_select" on public.work_reports
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "work_reports_admin_write" on public.work_reports;
create policy "work_reports_admin_write" on public.work_reports
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.report_metrics enable row level security;
drop policy if exists "report_metrics_select" on public.report_metrics;
create policy "report_metrics_select" on public.report_metrics
  for select using (
    exists (select 1 from public.work_reports r where r.id = report_id and (public.owns_business(r.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "report_metrics_admin_write" on public.report_metrics;
create policy "report_metrics_admin_write" on public.report_metrics
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Billing: invoices / invoice_items / payments (client: read-only)
-- ---------------------------------------------------------------------------
alter table public.invoices enable row level security;
drop policy if exists "invoices_select" on public.invoices;
create policy "invoices_select" on public.invoices
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "invoices_admin_write" on public.invoices;
create policy "invoices_admin_write" on public.invoices
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.invoice_items enable row level security;
drop policy if exists "invoice_items_select" on public.invoice_items;
create policy "invoice_items_select" on public.invoice_items
  for select using (
    exists (select 1 from public.invoices i where i.id = invoice_id and (public.owns_business(i.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "invoice_items_admin_write" on public.invoice_items;
create policy "invoice_items_admin_write" on public.invoice_items
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.payments enable row level security;
drop policy if exists "payments_select" on public.payments;
create policy "payments_select" on public.payments
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "payments_admin_write" on public.payments;
create policy "payments_admin_write" on public.payments
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Credentials Vault -- business owner + admin only. Staff excluded by default
-- (sensitive). Secrets themselves are encrypted app-side before insert.
-- ---------------------------------------------------------------------------
alter table public.credentials enable row level security;
drop policy if exists "credentials_select" on public.credentials;
create policy "credentials_select" on public.credentials
  for select using (public.owns_business(business_id) or public.is_admin());
drop policy if exists "credentials_write" on public.credentials;
create policy "credentials_write" on public.credentials
  for all using (public.owns_business(business_id) or public.is_admin())
  with check (public.owns_business(business_id) or public.is_admin());

alter table public.credential_access_logs enable row level security;
drop policy if exists "credential_logs_select" on public.credential_access_logs;
create policy "credential_logs_select" on public.credential_access_logs
  for select using (
    public.is_admin() or exists (
      select 1 from public.credentials c where c.id = credential_id and public.owns_business(c.business_id)
    )
  );
drop policy if exists "credential_logs_insert" on public.credential_access_logs;
create policy "credential_logs_insert" on public.credential_access_logs
  for insert with check (
    accessed_by = auth.uid() and exists (
      select 1 from public.credentials c where c.id = credential_id and (public.owns_business(c.business_id) or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------------
-- Support tickets / messages
-- ---------------------------------------------------------------------------
alter table public.support_tickets enable row level security;
drop policy if exists "tickets_select" on public.support_tickets;
create policy "tickets_select" on public.support_tickets
  for select using (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "tickets_insert" on public.support_tickets;
create policy "tickets_insert" on public.support_tickets
  for insert with check (public.owns_business(business_id) or public.is_admin_or_staff());
drop policy if exists "tickets_update" on public.support_tickets;
create policy "tickets_update" on public.support_tickets
  for update using (public.owns_business(business_id) or public.is_admin_or_staff());

alter table public.ticket_messages enable row level security;
drop policy if exists "ticket_messages_select" on public.ticket_messages;
create policy "ticket_messages_select" on public.ticket_messages
  for select using (
    exists (select 1 from public.support_tickets t where t.id = ticket_id and (public.owns_business(t.business_id) or public.is_admin_or_staff()))
  );
drop policy if exists "ticket_messages_insert" on public.ticket_messages;
create policy "ticket_messages_insert" on public.ticket_messages
  for insert with check (
    sender_id = auth.uid() and
    exists (select 1 from public.support_tickets t where t.id = ticket_id and (public.owns_business(t.business_id) or public.is_admin_or_staff()))
  );

-- ---------------------------------------------------------------------------
-- Notifications -- strictly per-user
-- ---------------------------------------------------------------------------
alter table public.notifications enable row level security;
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
  for select using (user_id = auth.uid());
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid());
drop policy if exists "notifications_insert" on public.notifications;
create policy "notifications_insert" on public.notifications
  for insert with check (public.is_admin_or_staff() or user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- CMS: team_members, testimonials, blog_*, case_studies -- public read,
-- admin/staff write.
-- ---------------------------------------------------------------------------
alter table public.team_members enable row level security;
drop policy if exists "team_public_read" on public.team_members;
create policy "team_public_read" on public.team_members
  for select using (status = 'active' or public.is_admin_or_staff());
drop policy if exists "team_admin_write" on public.team_members;
create policy "team_admin_write" on public.team_members
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.testimonials enable row level security;
drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials
  for select using (status = 'active' or public.is_admin_or_staff());
drop policy if exists "testimonials_admin_write" on public.testimonials;
create policy "testimonials_admin_write" on public.testimonials
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.blog_categories enable row level security;
drop policy if exists "blog_categories_public_read" on public.blog_categories;
create policy "blog_categories_public_read" on public.blog_categories for select using (true);
drop policy if exists "blog_categories_admin_write" on public.blog_categories;
create policy "blog_categories_admin_write" on public.blog_categories
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.blog_tags enable row level security;
drop policy if exists "blog_tags_public_read" on public.blog_tags;
create policy "blog_tags_public_read" on public.blog_tags for select using (true);
drop policy if exists "blog_tags_admin_write" on public.blog_tags;
create policy "blog_tags_admin_write" on public.blog_tags
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.blog_posts enable row level security;
drop policy if exists "blog_posts_public_read" on public.blog_posts;
create policy "blog_posts_public_read" on public.blog_posts
  for select using ((status = 'published' and published_at <= now()) or public.is_admin_or_staff());
drop policy if exists "blog_posts_admin_write" on public.blog_posts;
create policy "blog_posts_admin_write" on public.blog_posts
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.blog_post_tags enable row level security;
drop policy if exists "blog_post_tags_public_read" on public.blog_post_tags;
create policy "blog_post_tags_public_read" on public.blog_post_tags for select using (true);
drop policy if exists "blog_post_tags_admin_write" on public.blog_post_tags;
create policy "blog_post_tags_admin_write" on public.blog_post_tags
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.case_studies enable row level security;
drop policy if exists "case_studies_public_read" on public.case_studies;
create policy "case_studies_public_read" on public.case_studies
  for select using (status = 'published' or public.is_admin_or_staff());
drop policy if exists "case_studies_admin_write" on public.case_studies;
create policy "case_studies_admin_write" on public.case_studies
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Careers: jobs public when published; applications are write-only for the
-- public (candidates cannot read other candidates' applications).
-- ---------------------------------------------------------------------------
alter table public.jobs enable row level security;
drop policy if exists "jobs_public_read" on public.jobs;
create policy "jobs_public_read" on public.jobs
  for select using (status = 'published' or public.is_admin_or_staff());
drop policy if exists "jobs_admin_write" on public.jobs;
create policy "jobs_admin_write" on public.jobs
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.job_applications enable row level security;
drop policy if exists "applications_public_insert" on public.job_applications;
create policy "applications_public_insert" on public.job_applications
  for insert with check (true);
drop policy if exists "applications_admin_read" on public.job_applications;
create policy "applications_admin_read" on public.job_applications
  for select using (public.is_admin_or_staff());
drop policy if exists "applications_admin_write" on public.job_applications;
create policy "applications_admin_write" on public.job_applications
  for update using (public.is_admin_or_staff());
drop policy if exists "applications_admin_delete" on public.job_applications;
create policy "applications_admin_delete" on public.job_applications
  for delete using (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Leads / contact submissions -- public can create, only staff can read.
-- ---------------------------------------------------------------------------
alter table public.leads enable row level security;
drop policy if exists "leads_public_insert" on public.leads;
create policy "leads_public_insert" on public.leads for insert with check (true);
drop policy if exists "leads_admin_read" on public.leads;
create policy "leads_admin_read" on public.leads for select using (public.is_admin_or_staff());
drop policy if exists "leads_admin_write" on public.leads;
create policy "leads_admin_write" on public.leads for update using (public.is_admin_or_staff());
drop policy if exists "leads_admin_delete" on public.leads;
create policy "leads_admin_delete" on public.leads for delete using (public.is_admin_or_staff());

alter table public.contact_submissions enable row level security;
drop policy if exists "contact_public_insert" on public.contact_submissions;
create policy "contact_public_insert" on public.contact_submissions for insert with check (true);
drop policy if exists "contact_admin_read" on public.contact_submissions;
create policy "contact_admin_read" on public.contact_submissions for select using (public.is_admin_or_staff());
drop policy if exists "contact_admin_write" on public.contact_submissions;
create policy "contact_admin_write" on public.contact_submissions for update using (public.is_admin_or_staff());
drop policy if exists "contact_admin_delete" on public.contact_submissions;
create policy "contact_admin_delete" on public.contact_submissions for delete using (public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- Media library / audit logs -- staff+ only
-- ---------------------------------------------------------------------------
alter table public.media enable row level security;
drop policy if exists "media_staff_all" on public.media;
create policy "media_staff_all" on public.media
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

alter table public.audit_logs enable row level security;
drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs for select using (public.is_admin());
drop policy if exists "audit_logs_insert" on public.audit_logs;
create policy "audit_logs_insert" on public.audit_logs
  for insert with check (user_id = auth.uid() or public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- site_settings -- public read (footer/contact info needed everywhere),
-- admin-only write, singleton row so no insert/delete policies are needed.
-- ---------------------------------------------------------------------------
alter table public.site_settings enable row level security;
drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read" on public.site_settings for select using (true);
drop policy if exists "settings_admin_update" on public.site_settings;
create policy "settings_admin_update" on public.site_settings for update using (public.is_admin());
