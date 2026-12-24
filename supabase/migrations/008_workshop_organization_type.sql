-- 008_workshop_organization_type.sql
-- Adds nullable organization_type column to workshop_bookings while keeping
-- existing columns (college_name, student_count) intact for existing data.

alter table public.workshop_bookings
  add column if not exists organization_type text;

alter table public.workshop_bookings
  drop constraint if exists workshop_bookings_organization_type_check;

alter table public.workshop_bookings
  add constraint workshop_bookings_organization_type_check
  check (
    organization_type is null
    or organization_type = ''
    or organization_type in (
      'School',
      'College / University',
      'Company',
      'Training Institute',
      'Community / Other'
    )
  );

notify pgrst, 'reload schema';
