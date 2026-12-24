-- 006_repair_submission_workflow.sql
-- Idempotent workflow migration safe to run in Supabase SQL Editor after 004/005
-- (even if 003_submission_workflow.sql was skipped before 004 renamed internship_applications).

-- 1. Ensure submission_status enum exists
do $$
begin
  create type public.submission_status as enum ('New', 'Contacted', 'Closed');
exception
  when duplicate_object then null;
end $$;

-- 2. Drop public INSERT policies temporarily if columns need enum migration
drop policy if exists "Public can submit contact inquiry" on public.contact_inquiries;
drop policy if exists "Public can submit quote request" on public.quote_requests;
drop policy if exists "Public can submit project inquiry" on public.project_inquiries;
drop policy if exists "Public can submit workshop booking" on public.workshop_bookings;
drop policy if exists "Public can submit career application" on public.career_applications;
drop policy if exists "Public can submit internship application" on public.career_applications;
drop policy if exists "Public can submit early access signup" on public.early_access_signups;

-- 3. Ensure all 6 submission tables have workflow enum status + audit columns
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'contact_inquiries',
    'quote_requests',
    'project_inquiries',
    'workshop_bookings',
    'career_applications',
    'early_access_signups'
  ]
  loop
    if to_regclass('public.' || tbl) is not null then
      execute format('alter table public.%I drop constraint if exists %I', tbl, tbl || '_status_check');
      execute format('alter table public.%I drop constraint if exists %I', tbl, 'internship_applications_status_check');

      execute format(
        'do $inner$ begin
          if exists (
            select 1 from information_schema.columns
            where table_schema = ''public'' and table_name = %L and column_name = ''status'' and udt_name <> ''submission_status''
          ) then
            alter table public.%I alter column status drop default;
            alter table public.%I alter column status type public.submission_status using status::text::public.submission_status;
            alter table public.%I alter column status set default ''New''::public.submission_status;
          end if;
        end $inner$',
        tbl, tbl, tbl, tbl
      );

      execute format('alter table public.%I add column if not exists contacted_at timestamptz', tbl);
      execute format('alter table public.%I add column if not exists contacted_by text', tbl);
      execute format('alter table public.%I add column if not exists closed_at timestamptz', tbl);
      execute format('alter table public.%I add column if not exists closed_by text', tbl);
      execute format(
        'alter table public.%I add column if not exists closing_note text not null default ''''',
        tbl
      );
      execute format('alter table public.%I drop constraint if exists %I', tbl, tbl || '_closing_note_len_check');
      execute format(
        'alter table public.%I add constraint %I check (char_length(trim(closing_note)) <= 500)',
        tbl, tbl || '_closing_note_len_check'
      );
    end if;
  end loop;
end $$;

-- 4. Recreate public INSERT policies
create policy "Public can submit contact inquiry"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

create policy "Public can submit quote request"
  on public.quote_requests for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

create policy "Public can submit project inquiry"
  on public.project_inquiries for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

create policy "Public can submit workshop booking"
  on public.workshop_bookings for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

create policy "Public can submit career application"
  on public.career_applications for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

create policy "Public can submit early access signup"
  on public.early_access_signups for insert
  to anon, authenticated
  with check (status = 'New'::public.submission_status);

-- 5. Per-type workflow extras
alter table public.workshop_bookings
  add column if not exists confirmed_date date;

alter table public.career_applications
  add column if not exists status_note text not null default '',
  add column if not exists outcome_tag text not null default '';

-- 6. Admin-only internal notes table
create table if not exists public.submission_notes (
  id uuid primary key default gen_random_uuid(),
  submission_type text not null check (submission_type in (
    'contact',
    'quote',
    'project_inquiry',
    'workshop_booking',
    'career_application',
    'early_access'
  )),
  submission_id uuid not null,
  note text not null check (char_length(trim(note)) between 1 and 500),
  created_by text not null check (char_length(trim(created_by)) between 1 and 254),
  created_at timestamptz not null default now()
);

create index if not exists idx_submission_notes_lookup
  on public.submission_notes (submission_type, submission_id, created_at desc);

alter table public.submission_notes enable row level security;

drop policy if exists "Admins manage submission notes" on public.submission_notes;
create policy "Admins manage submission notes"
  on public.submission_notes for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
