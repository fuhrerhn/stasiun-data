// Pengatur halaman. Alamat memakai tanda pagar, contoh: #/sesi/m2-s3/4
// Setiap halaman adalah fungsi yang mengembalikan { title, view, mount }.
//   view  : isi HTML halaman
//   mount : dipanggil setelah tampil, boleh mengembalikan fungsi pembersih
import { html, render } from './html.js';

const routes = [];
let cleanup = null;
let guard = () => null;
let current = 0;

export const addRoute = (pattern, page) => routes.push({ parts: pattern.split('/'), page });
export const setGuard = (fn) => { guard = fn; };

export function go(path, { replace = false } = {}) {
  const target = `#/${path}`;
  if (location.hash === target) { showPage(); return; }
  if (replace) { history.replaceState(null, '', target); showPage(); } else location.hash = target;
}

export function currentPath() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  return { path, query: new URLSearchParams(query) };
}

function match(path) {
  const parts = path.split('/');
  for (const route of routes) {
    if (route.parts.length !== parts.length) continue;
    const params = {};
    const ok = route.parts.every((p, i) => {
      if (p.startsWith(':')) { params[p.slice(1)] = decodeURIComponent(parts[i]); return true; }
      return p === parts[i];
    });
    if (ok) return { page: route.page, params };
  }
  return null;
}

export async function showPage() {
  const { path, query } = currentPath();
  const redirect = guard(path);
  if (redirect !== null) { go(redirect, { replace: true }); return; }
  const found = match(path);
  if (!found) { go('beranda', { replace: true }); return; }

  const turn = ++current;
  const page = await Promise.resolve().then(() => found.page(found.params, query)).catch(errorPage);
  if (turn !== current) return;  // Pengguna sudah pindah halaman lagi.
  if (page.redirect) { go(page.redirect, { replace: true }); return; }

  cleanup?.();
  cleanup = null;
  const app = document.getElementById('app');
  render(app, page.view);
  document.title = page.title ? `${page.title} | Stasiun Data` : 'Stasiun Data';
  scrollTo(0, 0);
  cleanup = page.mount?.(app) ?? null;
  // Pembaca layar ikut pindah ke judul halaman baru.
  if (!app.contains(document.activeElement)) app.querySelector('h1')?.focus({ preventScroll: true });
}

// Jika sebuah halaman gagal dibuat, pengguna tetap mendapat penjelasan dan jalan keluar.
function errorPage(error) {
  console.error(error);
  const offline = /import|fetch|load/i.test(error?.message ?? '');
  return {
    title: 'Halaman belum bisa dibuka',
    view: html`<main class="boot"><div style="max-width:420px;padding:16px;color:var(--ink)"><h1 class="is-small" tabindex="-1">Halaman ini belum bisa dibuka</h1>
      <p class="secondary" style="margin:8px 0 20px">${offline ? 'Periksa koneksi internetmu, lalu muat ulang.' : 'Terjadi kesalahan di aplikasi. Jawabanmu tetap tersimpan.'}</p>
      <div style="display:flex;gap:8px"><button type="button" class="button" data-reload>Muat ulang</button><a class="button is-quiet" href="#/beranda">Ke beranda</a></div></div></main>`,
    mount: (root) => { root.querySelector('[data-reload]').addEventListener('click', () => location.reload()); },
  };
}

export function startRouter() {
  addEventListener('hashchange', showPage);
  return showPage();
}
