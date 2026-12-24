-- 007_submission_viewed.sql
-- Adds viewed_at (timestamptz) and viewed_by (uuid) to every submission table
-- so New enquiries transition to Seen once opened by an admin.
-- Existing status values and constraints remain untouched.

alter table public.contact_inquiries
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

alter table public.quote_requests
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

alter table public.project_inquiries
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

alter table public.workshop_bookings
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

alter table public.career_applications
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

alter table public.early_access_signups
  add column if not exists viewed_at timestamptz,
  add column if not exists viewed_by uuid references auth.users(id) on delete set null;

notify pgrst, 'reload schema';
