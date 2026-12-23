-- 001_initial_schema.sql
-- Core schema with strict CHECK constraints, enums, length limits, and NOT NULL rules

create extension if not exists pgcrypto;

-- 1. Admin allow-list (ties Supabase Auth users to admin role)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Shared updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Projects catalog
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 100),
  branch text not null check (branch in ('CS/AI', 'ENTC/Electronics', 'Mechanical/CAD', 'Chemical')),
  description text not null check (char_length(trim(description)) between 10 and 200),
  media_url text not null check (char_length(trim(media_url)) between 1 and 1000),
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  display_order integer not null default 0 check (display_order >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_published_order
  on public.projects (is_published, display_order, created_at desc);

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- 3. Workshop gallery photos (alt_text required)
create table if not exists public.workshop_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null check (char_length(trim(image_url)) between 1 and 1000),
  alt_text text not null check (char_length(trim(alt_text)) between 3 and 200),
  caption text not null check (char_length(trim(caption)) between 2 and 250),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_workshop_photos_order
  on public.workshop_photos (display_order, created_at desc);

-- 4. Workshop feedback quotes (10 to 300 chars + institution required)
create table if not exists public.workshop_quotes (
  id uuid primary key default gen_random_uuid(),
  quote text not null check (char_length(trim(quote)) between 10 and 300),
  author_label text not null check (char_length(trim(author_label)) between 2 and 120),
  institution_label text not null check (char_length(trim(institution_label)) between 3 and 150),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_workshop_quotes_order
  on public.workshop_quotes (display_order, created_at desc);

-- 5. Internship openings (deadline required)
create table if not exists public.internship_openings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 160),
  domain text not null check (char_length(trim(domain)) between 2 and 100),
  duration text not null default '6 Months' check (char_length(trim(duration)) between 2 and 60),
  mode text not null default 'Hybrid / Remote' check (char_length(trim(mode)) between 2 and 80),
  description text not null check (char_length(trim(description)) between 10 and 1000),
  deadline date not null,
  skills_required text[] not null default '{}',
  is_open boolean not null default true,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_internship_openings_open_order
  on public.internship_openings (is_open, display_order, created_at desc);

drop trigger if exists set_internship_openings_updated_at on public.internship_openings;
create trigger set_internship_openings_updated_at
  before update on public.internship_openings
  for each row execute function public.handle_updated_at();

-- 6. Submission tables (6 separate typed tables with strict CHECK constraints)
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  email text not null check (char_length(trim(email)) <= 254 and email = lower(email)),
  phone text not null check (char_length(trim(phone)) between 7 and 20),
  help_topic text not null check (help_topic in (
    'Build a Custom Project',
    'Buy a Ready Project',
    'Book a Workshop',
    'Apply for Internship',
    'Other'
  )),
  message text not null default '' check (message = '' or char_length(trim(message)) between 10 and 1000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  email text not null check (char_length(trim(email)) <= 254 and email = lower(email)),
  phone text not null check (char_length(trim(phone)) between 7 and 20),
  problem_statement text not null check (char_length(trim(problem_statement)) between 20 and 2000),
  budget_range text not null check (budget_range in (
    'Under ₹25,000 / $300',
    '₹25,000 – ₹75,000 / $300–$900',
    '₹75,000 – ₹2,00,000 / $900–$2,400',
    'Above ₹2,00,000 / $2,400+',
    'To Be Discussed'
  )),
  timeline text not null check (timeline in (
    'Urgent (1–2 weeks)',
    '2–4 weeks',
    '1–3 months',
    '3+ months / Flexible'
  )),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.project_inquiries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  project_name text not null check (char_length(trim(project_name)) between 1 and 160),
  name text not null check (char_length(trim(name)) between 2 and 80),
  email text not null check (char_length(trim(email)) <= 254 and email = lower(email)),
  phone text not null check (char_length(trim(phone)) between 7 and 20),
  inquiry_intent text not null check (inquiry_intent in (
    'Buy Ready Project',
    'Customize This Project',
    'Demo / Pricing Info'
  )),
  message text not null default '' check (message = '' or char_length(trim(message)) between 10 and 1000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.workshop_bookings (
  id uuid primary key default gen_random_uuid(),
  college_name text not null check (char_length(trim(college_name)) between 3 and 150),
  contact_person text not null check (char_length(trim(contact_person)) between 2 and 80),
  contact_phone text not null default '',
  contact_email text not null default '',
  preferred_date date not null,
  alternate_date date,
  student_count integer not null check (student_count between 1 and 2000),
  notes text not null default '' check (notes = '' or char_length(trim(notes)) between 10 and 1000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now(),
  constraint workshop_phone_or_email_required check (
    char_length(trim(contact_phone)) > 0 or char_length(trim(contact_email)) > 0
  )
);

create table if not exists public.internship_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  email text not null check (char_length(trim(email)) <= 254 and email = lower(email)),
  phone text not null check (char_length(trim(phone)) between 7 and 20),
  college text not null check (char_length(trim(college)) between 3 and 150),
  branch text not null check (branch in (
    'CS/AI',
    'ENTC/Electronics',
    'Mechanical/CAD',
    'Chemical',
    'Other'
  )),
  year text not null check (year in ('1st', '2nd', '3rd', '4th', 'Graduate')),
  skills text not null check (char_length(trim(skills)) between 3 and 500),
  weekly_hours integer not null check (weekly_hours between 1 and 60),
  resume_url text not null default '' check (resume_url = '' or resume_url ~ '^https://'),
  opening_title text not null default 'General Track' check (char_length(trim(opening_title)) between 1 and 150),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.early_access_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(trim(email)) <= 254 and email = lower(email)),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

-- 7. Single-row site settings (editable from Admin Panel; empty strings allowed until configured)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  contact_email text not null default '' check (contact_email = '' or (char_length(trim(contact_email)) <= 254 and contact_email = lower(contact_email))),
  contact_phone text not null default '' check (contact_phone = '' or char_length(trim(contact_phone)) between 7 and 25),
  whatsapp_number text not null default '' check (whatsapp_number = '' or whatsapp_number ~ '^[1-9][0-9]{6,14}$'),
  address text not null default '' check (address = '' or char_length(trim(address)) between 5 and 300),
  linkedin_url text not null default '' check (linkedin_url = '' or linkedin_url ~ '^https://'),
  instagram_url text not null default '' check (instagram_url = '' or instagram_url ~ '^https://'),
  youtube_url text not null default '' check (youtube_url = '' or youtube_url ~ '^https://'),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();
