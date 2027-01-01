-- 009_performance_indexes.sql
-- Adds thumbnail_url columns for compressed 480px card grids and database indexes
-- on filtering, sorting, and status/created_at columns.

alter table public.projects
  add column if not exists thumbnail_url text not null default '';

alter table public.workshop_photos
  add column if not exists thumbnail_url text not null default '';

-- Projects catalog filtering and sorting
create index if not exists idx_projects_published_branch_order
  on public.projects (is_published, branch, display_order, created_at desc);

create index if not exists idx_projects_branch
  on public.projects (branch);

-- Career openings filtering and deadline sorting
create index if not exists idx_career_openings_open_deadline
  on public.career_openings (is_open, deadline, display_order, created_at desc);

-- Submission status & timestamp indexes across all 6 submission tables
create index if not exists idx_contact_inquiries_status_created
  on public.contact_inquiries (status, created_at desc);
create index if not exists idx_contact_inquiries_viewed_created
  on public.contact_inquiries (viewed_at, created_at desc);

create index if not exists idx_quote_requests_status_created
  on public.quote_requests (status, created_at desc);
create index if not exists idx_quote_requests_viewed_created
  on public.quote_requests (viewed_at, created_at desc);

create index if not exists idx_project_inquiries_status_created
  on public.project_inquiries (status, created_at desc);
create index if not exists idx_project_inquiries_viewed_created
  on public.project_inquiries (viewed_at, created_at desc);

create index if not exists idx_workshop_bookings_status_created
  on public.workshop_bookings (status, created_at desc);
create index if not exists idx_workshop_bookings_viewed_created
  on public.workshop_bookings (viewed_at, created_at desc);

create index if not exists idx_career_applications_status_created
  on public.career_applications (status, created_at desc);
create index if not exists idx_career_applications_viewed_created
  on public.career_applications (viewed_at, created_at desc);

create index if not exists idx_early_access_signups_status_created
  on public.early_access_signups (status, created_at desc);
create index if not exists idx_early_access_signups_viewed_created
  on public.early_access_signups (viewed_at, created_at desc);

create index if not exists idx_submission_notes_lookup
  on public.submission_notes (submission_type, submission_id, created_at desc);

notify pgrst, 'reload schema';
