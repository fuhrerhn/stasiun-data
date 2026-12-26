-- Detik belajar per hari, untuk grafik jam belajar pekan ini: {"2026-12-24": 5400}
alter table public.session_progress
  add column daily_seconds jsonb not null default '{}'::jsonb
  check (octet_length(daily_seconds::text) < 20000);
