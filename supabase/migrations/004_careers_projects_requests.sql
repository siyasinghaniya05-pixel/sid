-- 004_careers_projects_requests.sql
-- 1. Renames internship_openings -> career_openings (adds type and mode constraints)
-- 2. Renames internship_applications -> career_applications (makes year and weekly_hours optional)
-- 3. Drops NOT NULL / CHECK on quote_requests.budget_range and timeline
-- 4. Adds keywords text[] column on projects
-- 5. Updates contact_inquiries.help_topic and submission_notes checks

-- 1. Career Openings
do $$
begin
  if to_regclass('public.internship_openings') is not null
     and to_regclass('public.career_openings') is null then
    alter table public.internship_openings rename to career_openings;
  end if;
end $$;

alter table public.career_openings
  add column if not exists type text not null default 'Internship';

update public.career_openings
set type = 'Internship'
where type not in ('Internship', 'Full-time', 'Part-time', 'Project-based');

alter table public.career_openings
  drop constraint if exists career_openings_type_check;
alter table public.career_openings
  add constraint career_openings_type_check
  check (type in ('Internship', 'Full-time', 'Part-time', 'Project-based'));

update public.career_openings
set mode = case
  when lower(mode) like '%hybrid%' then 'Hybrid'
  when lower(mode) like '%remote%' then 'Remote'
  when lower(mode) like '%on-site%' or lower(mode) like '%onsite%' then 'On-site'
  else 'Hybrid'
end
where mode not in ('On-site', 'Remote', 'Hybrid');

alter table public.career_openings
  drop constraint if exists career_openings_mode_check;
alter table public.career_openings
  add constraint career_openings_mode_check
  check (mode in ('On-site', 'Remote', 'Hybrid'));

drop policy if exists "Public can read open internships" on public.career_openings;
drop policy if exists "Admins manage internship openings" on public.career_openings;
drop policy if exists "Public can read open careers" on public.career_openings;
drop policy if exists "Admins manage career openings" on public.career_openings;

create policy "Public can read open careers"
  on public.career_openings for select
  to anon, authenticated
  using (is_open = true or public.is_admin());

create policy "Admins manage career openings"
  on public.career_openings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Career Applications
do $$
begin
  if to_regclass('public.internship_applications') is not null
     and to_regclass('public.career_applications') is null then
    alter table public.internship_applications rename to career_applications;
  end if;
end $$;

alter table public.career_applications
  drop constraint if exists internship_applications_year_check;
alter table public.career_applications
  drop constraint if exists career_applications_year_check;
alter table public.career_applications
  alter column year set default '';
alter table public.career_applications
  add constraint career_applications_year_check
  check (year in ('', '1st', '2nd', '3rd', '4th', 'Graduate'));

alter table public.career_applications
  drop constraint if exists internship_applications_weekly_hours_check;
alter table public.career_applications
  drop constraint if exists career_applications_weekly_hours_check;
alter table public.career_applications
  alter column weekly_hours drop not null;
alter table public.career_applications
  add constraint career_applications_weekly_hours_check
  check (weekly_hours is null or weekly_hours between 1 and 60);

alter table public.career_applications
  add column if not exists contacted_at timestamptz,
  add column if not exists contacted_by text,
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by text,
  add column if not exists closing_note text not null default '',
  add column if not exists status_note text not null default '',
  add column if not exists outcome_tag text not null default '';

drop policy if exists "Public can submit internship application" on public.career_applications;
drop policy if exists "Admins manage internship applications" on public.career_applications;
drop policy if exists "Public can submit career application" on public.career_applications;
drop policy if exists "Admins manage career applications" on public.career_applications;

create policy "Public can submit career application"
  on public.career_applications for insert
  to anon, authenticated
  with check (status::text = 'New');

create policy "Admins manage career applications"
  on public.career_applications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Quote Requests -> Project Requests (make legacy budget_range & timeline nullable)
alter table public.quote_requests
  drop constraint if exists quote_requests_budget_range_check;
alter table public.quote_requests
  drop constraint if exists quote_requests_timeline_check;
alter table public.quote_requests
  alter column budget_range drop not null,
  alter column timeline drop not null;

-- 4. Contact help_topic: 'Apply for Internship' -> 'Careers / Join Us'
update public.contact_inquiries
set help_topic = 'Careers / Join Us'
where help_topic = 'Apply for Internship';

alter table public.contact_inquiries
  drop constraint if exists contact_inquiries_help_topic_check;
alter table public.contact_inquiries
  add constraint contact_inquiries_help_topic_check
  check (help_topic in (
    'Build a Custom Project',
    'Buy a Ready Project',
    'Book a Workshop',
    'Careers / Join Us',
    'Other'
  ));

-- 5. Submission notes submission_type check
do $$
begin
  if to_regclass('public.submission_notes') is not null then
    update public.submission_notes
    set submission_type = 'career_application'
    where submission_type = 'internship_application';

    alter table public.submission_notes
      drop constraint if exists submission_notes_submission_type_check;
    alter table public.submission_notes
      add constraint submission_notes_submission_type_check
      check (submission_type in (
        'contact',
        'quote',
        'project_inquiry',
        'workshop_booking',
        'career_application',
        'early_access'
      ));
  end if;
end $$;

-- 6. Projects keywords array for search
alter table public.projects
  add column if not exists keywords text[] not null default '{}';

create index if not exists idx_projects_keywords
  on public.projects using gin (keywords);
