-- seed.sql
-- Production-clean seed: creates only the default empty site_settings row.
-- No demo projects, gallery photos, feedback quotes, openings, or submissions are seeded.
--
-- To grant Admin Panel access to your Supabase Auth user, run:
--   insert into public.admin_users (user_id, email)
--   values ('YOUR-AUTH-USER-UUID', 'your-admin-email@domain.com')
--   on conflict (user_id) do nothing;

insert into public.site_settings (
  id,
  company_name,
  contact_email,
  contact_phone,
  whatsapp_number,
  address,
  linkedin_url,
  instagram_url,
  youtube_url
)
values (
  1,
  'EterNova',
  '',
  '',
  '',
  '',
  '',
  '',
  ''
)
on conflict (id) do nothing;
