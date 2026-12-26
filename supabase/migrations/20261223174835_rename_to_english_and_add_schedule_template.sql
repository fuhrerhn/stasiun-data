-- Nama tabel dan kolom diganti ke bahasa Inggris supaya sama dengan nama file kode.
alter table public.profil rename to profiles;
alter table public.profiles rename column nama_pengguna to username;
alter table public.profiles rename column pemilik to is_owner;
alter table public.profiles rename column jalur to track;
alter table public.profiles rename column karakter to character;
alter table public.profiles rename column jadwal to schedule;
alter table public.profiles rename column coretan to scratchpad;
alter table public.profiles rename column dibuat to created_at;

alter table public.progres rename to session_progress;
alter table public.session_progress rename column pengguna to user_id;
alter table public.session_progress rename column sesi to session_id;
alter table public.session_progress rename column posisi to step;
alter table public.session_progress rename column butir to answers;
alter table public.session_progress rename column catatan to notes;
alter table public.session_progress rename column detik to seconds;
alter table public.session_progress rename column nilai to score;
alter table public.session_progress rename column selesai_pada to finished_at;
alter table public.session_progress rename column diperbarui to updated_at;
alter table public.session_progress drop constraint progres_status_check;
alter table public.session_progress alter column status set default 'active';
alter table public.session_progress add constraint session_progress_status_check check (status in ('active', 'finished'));

alter table public.undangan rename to invitations;
alter table public.invitations rename column hash to code_hash;
alter table public.invitations rename column dibuat_oleh to created_by;
alter table public.invitations rename column untuk_pemilik to for_owner;
alter table public.invitations rename column kedaluwarsa to expires_at;
alter table public.invitations rename column dipakai_pada to used_at;

alter table public.pemulihan rename to recovery_codes;
alter table public.recovery_codes rename column pengguna to user_id;
alter table public.recovery_codes rename column hash to code_hash;
alter table public.recovery_codes rename column diperbarui to updated_at;
alter table public.recovery_codes add column failed_attempts int not null default 0;
alter table public.recovery_codes add column locked_until timestamptz;

-- Jadwal pribadi pemilik. Hanya fungsi server yang bisa membacanya.
create table public.schedule_templates (
  name text primary key,
  schedule jsonb not null
);
alter table public.schedule_templates enable row level security;
revoke all on public.schedule_templates from anon, authenticated;
grant all on public.schedule_templates to service_role;

alter function public.denyut() rename to heartbeat;
