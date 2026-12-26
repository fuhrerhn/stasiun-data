-- Profil dibuat hanya oleh fungsi server "account" (lewat undangan), bukan oleh browser.
create table public.profil (
  id uuid primary key references auth.users (id) on delete cascade,
  nama_pengguna text not null unique check (nama_pengguna ~ '^[a-z0-9_]{3,20}$'),
  pemilik boolean not null default false,
  jalur text check (jalur is null or length(jalur) <= 30),
  karakter jsonb not null default '{}'::jsonb check (octet_length(karakter::text) < 2000),
  jadwal jsonb not null default '{}'::jsonb check (octet_length(jadwal::text) < 60000),
  coretan jsonb not null default '{}'::jsonb check (octet_length(coretan::text) < 120000),
  dibuat timestamptz not null default now()
);

-- Satu baris per orang per sesi belajar.
create table public.progres (
  pengguna uuid not null references public.profil (id) on delete cascade,
  sesi text not null check (length(sesi) <= 30),
  status text not null default 'berjalan' check (status in ('berjalan', 'selesai')),
  posisi int not null default 0 check (posisi between 0 and 200),
  butir jsonb not null default '{}'::jsonb check (octet_length(butir::text) < 300000),
  catatan text not null default '' check (length(catatan) < 20000),
  detik int not null default 0 check (detik >= 0),
  nilai numeric(5,2) check (nilai between 0 and 100),
  selesai_pada timestamptz,
  diperbarui timestamptz not null default now(),
  primary key (pengguna, sesi)
);

-- Kode undangan dan kode pemulihan hanya disimpan dalam bentuk hash.
create table public.undangan (
  hash text primary key,
  dibuat_oleh uuid references public.profil (id) on delete set null,
  untuk_pemilik boolean not null default false,
  kedaluwarsa timestamptz not null default now() + interval '7 days',
  dipakai_pada timestamptz
);
create table public.pemulihan (
  pengguna uuid primary key references public.profil (id) on delete cascade,
  hash text not null,
  diperbarui timestamptz not null default now()
);

alter table public.profil enable row level security;
alter table public.progres enable row level security;
alter table public.undangan enable row level security;
alter table public.pemulihan enable row level security;

revoke all on public.profil, public.progres, public.undangan, public.pemulihan from anon, authenticated;

-- Profil: baca milik sendiri, ubah hanya kolom yang boleh diubah.
grant select on public.profil to authenticated;
grant update (jalur, karakter, jadwal, coretan) on public.profil to authenticated;
create policy "baca profil sendiri" on public.profil for select to authenticated
  using ((select auth.uid()) = id);
create policy "ubah profil sendiri" on public.profil for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Progres: hanya milik sendiri. Tidak ada izin hapus dari browser.
grant select, insert, update on public.progres to authenticated;
create policy "baca progres sendiri" on public.progres for select to authenticated
  using ((select auth.uid()) = pengguna);
create policy "tambah progres sendiri" on public.progres for insert to authenticated
  with check ((select auth.uid()) = pengguna);
create policy "ubah progres sendiri" on public.progres for update to authenticated
  using ((select auth.uid()) = pengguna) with check ((select auth.uid()) = pengguna);

grant all on public.profil, public.progres, public.undangan, public.pemulihan to service_role;

-- Dipanggil penjaga harian supaya database gratis tidak dijeda saat lama tidak dipakai.
create function public.denyut() returns timestamptz language sql stable security invoker set search_path = '' as $$ select now() $$;
revoke execute on function public.denyut() from public;
grant execute on function public.denyut() to anon, authenticated;
