// Menjalankan src/core/store.js dua kali seolah-olah di dua perangkat, dengan akun
// yang sama dan satu database tiruan. Yang diuji adalah kode asli, bukan salinannya.
import { registerHooks } from 'node:module';
import { createServer } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { createLocalSupabase } from './local-supabase.js';

const quiet = { addEventListener() {}, dispatchEvent() {} };
globalThis.document ??= { ...quiet, visibilityState: 'visible' };
globalThis.addEventListener ??= () => {};

globalThis.devices = {};
registerHooks({
  resolve(specifier, context, next) {
    const device = context.parentURL?.match(/store\.js\?device=(.+)$/)?.[1];
    if (device && specifier === './supabase.js') return { url: `device:${device}`, shortCircuit: true, format: 'module' };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith('device:')) return { format: 'module', shortCircuit: true, source: `export const supabase = globalThis.devices['${url.slice(7)}'].client;` };
    const device = url.match(/store\.js\?device=(.+)$/)?.[1];
    const result = next(url, context);
    // Setiap perangkat punya penyimpanannya sendiri.
    return device ? { ...result, source: `const localStorage = globalThis.devices['${device}'].storage;${result.source}` } : result;
  },
});

let serial = 0;
export async function startShared() {
  let api;
  const server = createServer((request, response) => api.handle(request, response).catch((error) => { console.error(error); response.writeHead(500).end(); }));
  await new Promise((resolve) => { server.listen(0, resolve); });
  const origin = `http://localhost:${server.address().port}`;
  api = await createLocalSupabase(origin);
  const id = '00000000-0000-4000-8000-000000000001';
  await api.db.query("insert into auth.users values ($1, 'uji@contoh.test', 'x')", [id]);
  await api.db.query("insert into profiles (id, username) values ($1, 'penguji')", [id]);
  const token = `x.${Buffer.from(JSON.stringify({ sub: id, role: 'authenticated' })).toString('base64url')}.x`;

  return {
    user: { id },
    async device(memory = new Map()) {
      const name = `d${serial++}`;
      const link = { online: true, before: null, after: null };
      const client = createClient(origin, 'kunci-uji', {
        accessToken: async () => token,
        global: { async fetch(input, init) {
          if (!link.online) throw new TypeError('fetch failed');
          await link.before?.(init?.method ?? 'GET', String(input));
          const response = await fetch(input, init);
          if (await link.after?.(init?.method ?? 'GET', String(input))) throw new TypeError('fetch failed');
          return response;
        } },
      });
      globalThis.devices[name] = { client, storage: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: (k) => memory.delete(k) } };
      const store = await import(`../../src/core/store.js?device=${name}`);
      await store.loadUser({ id });
      return { ...store, link, memory };
    },
    row: async (sessionId) => (await api.db.query('select * from session_progress where session_id = $1', [sessionId])).rows[0],
    profile: async () => (await api.db.query('select * from profiles')).rows[0],
    close() { server.closeAllConnections(); server.close(); },
  };
}
