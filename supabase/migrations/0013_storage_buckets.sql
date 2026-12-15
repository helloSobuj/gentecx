-- ============================================================================
-- 0013_storage_buckets.sql
-- Storage buckets + object-level access policies.
--
-- Folder convention (enforced by the upload code in src/lib/supabase, not
-- just trusted from the client): the first path segment is always either
-- the business_id (client-owned files) or the authenticated user's id
-- (personal files like avatars), so policies can check it directly.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars',        'avatars',        true,  5242880,   array['image/png','image/jpeg','image/webp']),
  ('business-logos',  'business-logos', true,  5242880,   array['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('media',           'media',          true,  20971520,  array['image/png','image/jpeg','image/webp','image/svg+xml','video/mp4']),
  ('resumes',         'resumes',        false, 10485760,  array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('project-files',   'project-files',  false, 52428800,  null),
  ('documents',       'documents',      false, 20971520,  null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- avatars: public read, owner (folder = auth.uid()) can write their own.
-- ---------------------------------------------------------------------------
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_write" on storage.objects;
create policy "avatars_owner_write" on storage.objects
  for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects
  for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects
  for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- business-logos: public read (shown on public case studies too), only the
-- business owner or admin/staff can write into that business's folder.
-- ---------------------------------------------------------------------------
drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects
  for select using (bucket_id = 'business-logos');

drop policy if exists "logos_owner_write" on storage.objects;
create policy "logos_owner_write" on storage.objects
  for insert with check (
    bucket_id = 'business-logos' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  );

drop policy if exists "logos_owner_update" on storage.objects;
create policy "logos_owner_update" on storage.objects
  for update using (
    bucket_id = 'business-logos' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  );

drop policy if exists "logos_owner_delete" on storage.objects;
create policy "logos_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'business-logos' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  );

-- ---------------------------------------------------------------------------
-- media: the CMS media library. Public read, admin/staff manage.
-- ---------------------------------------------------------------------------
drop policy if exists "media_bucket_public_read" on storage.objects;
create policy "media_bucket_public_read" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media_bucket_staff_write" on storage.objects;
create policy "media_bucket_staff_write" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin_or_staff());

drop policy if exists "media_bucket_staff_delete" on storage.objects;
create policy "media_bucket_staff_delete" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- resumes: private. Anyone can upload (public job application flow, no
-- login required), but only staff/admin can read or delete resumes.
-- ---------------------------------------------------------------------------
drop policy if exists "resumes_public_upload" on storage.objects;
create policy "resumes_public_upload" on storage.objects
  for insert with check (bucket_id = 'resumes');

drop policy if exists "resumes_staff_read" on storage.objects;
create policy "resumes_staff_read" on storage.objects
  for select using (bucket_id = 'resumes' and public.is_admin_or_staff());

drop policy if exists "resumes_staff_delete" on storage.objects;
create policy "resumes_staff_delete" on storage.objects
  for delete using (bucket_id = 'resumes' and public.is_admin_or_staff());

-- ---------------------------------------------------------------------------
-- project-files / documents: private, scoped to the owning business.
-- ---------------------------------------------------------------------------
drop policy if exists "project_files_bucket_rw" on storage.objects;
create policy "project_files_bucket_rw" on storage.objects
  for all using (
    bucket_id = 'project-files' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  )
  with check (
    bucket_id = 'project-files' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  );

drop policy if exists "documents_bucket_rw" on storage.objects;
create policy "documents_bucket_rw" on storage.objects
  for all using (
    bucket_id = 'documents' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  )
  with check (
    bucket_id = 'documents' and (
      public.owns_business(((storage.foldername(name))[1])::uuid) or public.is_admin_or_staff()
    )
  );
