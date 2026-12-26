// Menyajikan hasil build bersama tiruan Supabase, dengan header keamanan dari vercel.json.
// Jalankan sendiri untuk mencoba aplikasi: npm run try
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLocalSupabase } from './local-supabase.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.csv': 'text/csv', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };

export async function startLocalApp(port) {
  const origin = `http://localhost:${port}`;
  const supabase = await createLocalSupabase(origin);
  const security = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')).headers[0].headers;
  const server = createServer(async (request, response) => {
    try {
      if (await supabase.handle(request, response)) return;
      const path = new URL(request.url, origin).pathname;
      const file = join(ROOT, 'dist-local', path === '/' ? 'index.html' : path);
      if (!existsSync(file)) { response.writeHead(404).end(); return; }
      for (const { key, value } of security) response.setHeader(key, value);
      response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
      // Hasil build menunjuk ke port 4310. Diganti supaya beberapa pengujian bisa berjalan bersamaan.
      response.end(extname(file) === '.js' ? readFileSync(file, 'utf8').replaceAll('http://localhost:4310', origin) : readFileSync(file));
    } catch (error) { console.error(error); response.writeHead(500).end(); }
  });
  await new Promise((resolve) => server.listen(port, resolve));
  return { origin, supabase, close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = await startLocalApp(4310);
  await app.supabase.addInvite('coba-coba');
  // Hanya di salinan percobaan: akun baru langsung memiliki nama panggilan supaya sapaannya terlihat.
  await app.supabase.db.exec(`alter table public.profiles alter column settings set default '{"name":"Farhan"}'::jsonb`);
  console.log(`Buka ${app.origin}/#/daftar?undangan=coba-coba. Data hilang saat program ini ditutup.`);
}
