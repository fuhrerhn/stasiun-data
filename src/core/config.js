// Alamat database dan pustaka luar.
// Kunci "publishable" memang aman dibaca publik: isi database dijaga oleh aturan
// akses per baris (RLS), jadi tiap akun hanya bisa membaca datanya sendiri.
const env = import.meta.env ?? {};

export const SUPABASE_URL = env.VITE_SUPABASE_URL ?? 'https://hfdhyuhqdjgbwvnuutpv.supabase.co';
export const SUPABASE_KEY = env.VITE_SUPABASE_KEY ?? 'sb_publishable_4dfNMXklNTPcUnFKUL6IMw_3-drL44F';

// Supabase meminta email untuk login. Nama pengguna diubah menjadi alamat buatan
// di domain .invalid, yang dijamin tidak pernah ada, jadi tidak ada email terkirim.
export const EMAIL_DOMAIN = 'users.stasiun-data.invalid';
export const usernameToEmail = (username) => `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`;

// Python untuk browser. Versinya dikunci supaya hasil latihan tidak berubah sendiri.
export const PYODIDE_URL = env.VITE_PYODIDE_URL ?? 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
