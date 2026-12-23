-- 002_rls_and_storage.sql
-- Row Level Security policies and Storage buckets

-- Helper function: verifies the authenticated user is listed in public.admin_users
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- Enable RLS across all tables
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.workshop_photos enable row level security;
alter table public.workshop_quotes enable row level security;
alter table public.internship_openings enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.quote_requests enable row level security;
alter table public.project_inquiries enable row level security;
alter table public.workshop_bookings enable row level security;
alter table public.internship_applications enable row level security;
alter table public.early_access_signups enable row level security;
alter table public.site_settings enable row level security;

-- admin_users: users can read their own row to check admin status
drop policy if exists "Admins can view own admin row" on public.admin_users;
create policy "Admins can view own admin row"
  on public.admin_users for select
  to authenticated
  using (auth.uid() = user_id);

-- Public published content read policies & Admin write policies
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read workshop photos" on public.workshop_photos;
create policy "Public can read workshop photos"
  on public.workshop_photos for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins manage workshop photos" on public.workshop_photos;
create policy "Admins manage workshop photos"
  on public.workshop_photos for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read workshop quotes" on public.workshop_quotes;
create policy "Public can read workshop quotes"
  on public.workshop_quotes for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins manage workshop quotes" on public.workshop_quotes;
create policy "Admins manage workshop quotes"
  on public.workshop_quotes for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read open internships" on public.internship_openings;
create policy "Public can read open internships"
  on public.internship_openings for select
  to anon, authenticated
  using (is_open = true or public.is_admin());

drop policy if exists "Admins manage internship openings" on public.internship_openings;
create policy "Admins manage internship openings"
  on public.internship_openings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Submission tables: Public can INSERT with status = 'New'; only admins can SELECT/UPDATE/DELETE
-- 1. contact_inquiries
drop policy if exists "Public can submit contact inquiry" on public.contact_inquiries;
create policy "Public can submit contact inquiry"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage contact inquiries" on public.contact_inquiries;
create policy "Admins manage contact inquiries"
  on public.contact_inquiries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2. quote_requests
drop policy if exists "Public can submit quote request" on public.quote_requests;
create policy "Public can submit quote request"
  on public.quote_requests for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage quote requests" on public.quote_requests;
create policy "Admins manage quote requests"
  on public.quote_requests for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. project_inquiries
drop policy if exists "Public can submit project inquiry" on public.project_inquiries;
create policy "Public can submit project inquiry"
  on public.project_inquiries for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage project inquiries" on public.project_inquiries;
create policy "Admins manage project inquiries"
  on public.project_inquiries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. workshop_bookings
drop policy if exists "Public can submit workshop booking" on public.workshop_bookings;
create policy "Public can submit workshop booking"
  on public.workshop_bookings for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage workshop bookings" on public.workshop_bookings;
create policy "Admins manage workshop bookings"
  on public.workshop_bookings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. internship_applications
drop policy if exists "Public can submit internship application" on public.internship_applications;
create policy "Public can submit internship application"
  on public.internship_applications for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage internship applications" on public.internship_applications;
create policy "Admins manage internship applications"
  on public.internship_applications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. early_access_signups
drop policy if exists "Public can submit early access signup" on public.early_access_signups;
create policy "Public can submit early access signup"
  on public.early_access_signups for insert
  to anon, authenticated
  with check (status = 'New');

drop policy if exists "Admins manage early access signups" on public.early_access_signups;
create policy "Admins manage early access signups"
  on public.early_access_signups for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Storage buckets for project media (images/videos) and workshop photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'project-media',
    'project-media',
    true,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
  ),
  (
    'workshop-media',
    'workshop-media',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do update
set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies
drop policy if exists "Public read project media" on storage.objects;
create policy "Public read project media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('project-media', 'workshop-media'));

drop policy if exists "Admins upload media" on storage.objects;
create policy "Admins upload media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('project-media', 'workshop-media')
    and public.is_admin()
  );

drop policy if exists "Admins update media" on storage.objects;
create policy "Admins update media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('project-media', 'workshop-media')
    and public.is_admin()
  );

drop policy if exists "Admins delete media" on storage.objects;
create policy "Admins delete media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('project-media', 'workshop-media')
    and public.is_admin()
  );
