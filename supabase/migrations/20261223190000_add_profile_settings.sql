-- Pengaturan pribadi, misalnya lama waktu fokus dan istirahat.
alter table public.profiles
  add column settings jsonb not null default '{}'::jsonb
  check (octet_length(settings::text) < 2000);
grant update (settings) on public.profiles to authenticated;
