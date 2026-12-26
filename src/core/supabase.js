// Satu-satunya tempat yang membuat koneksi ke Supabase.
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config.js';

// Koneksi yang putus di tengah jalan bisa membuat permintaan menggantung tanpa akhir.
// Setelah 15 detik permintaan dianggap gagal, supaya bisa dicoba lagi.
const fetchWithTimeout = (url, options = {}) => {
  const limit = AbortSignal.timeout(15000);
  return fetch(url, { ...options, signal: options.signal ? AbortSignal.any([options.signal, limit]) : limit });
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: { fetch: fetchWithTimeout },
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'stasiun-login' },
});
