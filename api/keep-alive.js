// Dipanggil Vercel sekali sehari (lihat vercel.json).
// Supabase paket gratis menjeda database yang lama tidak dipakai, misalnya saat libur
// panjang. Panggilan kecil ini membuatnya tetap aktif. Kuncinya kunci publik biasa.
import { SUPABASE_KEY, SUPABASE_URL } from '../src/core/config.js';

export default async function handler(request, response) {
  const result = await fetch(`${SUPABASE_URL}/rest/v1/rpc/heartbeat`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: '{}',
  }).catch(() => null);
  response.status(result?.ok ? 200 : 502).json({ ok: Boolean(result?.ok) });
}
