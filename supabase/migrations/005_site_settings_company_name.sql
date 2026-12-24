-- 005_site_settings_company_name.sql
-- Adds configurable company_name to site_settings (default: 'EterNova').

alter table public.site_settings
  add column if not exists company_name text not null default 'EterNova';

update public.site_settings
set company_name = 'EterNova'
where coalesce(trim(company_name), '') = '';

alter table public.site_settings
  drop constraint if exists site_settings_company_name_check;

alter table public.site_settings
  add constraint site_settings_company_name_check
  check (char_length(company_name) between 2 and 80);
