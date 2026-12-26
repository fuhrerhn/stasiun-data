// Potret halaman topik di beberapa ukuran. Pemakaian: node tests/browser/topic-shots.js <folder>
import { mkdirSync } from 'node:fs';
import { openApp, PHONE } from './browser.js';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const t = await openApp({ width: 1440, height: 900 }, { port: 4350 }); await t.register();
const b = 'topik/kerja-data'; const d = 'topik/dictionary';
const pages = { beranda: 'beranda', tahap: 'belajar', python: 'tahap/2', kenalan: 'tahap/1', baca: `${b}/belajar/pertanyaan/1`, pilih: `${b}/belajar/pertanyaan/2`, tabel: `${b}/belajar/urut/1`, cobatabel: `${b}/belajar/urut/2`, soaltabel: `${b}/latihan/terapan`, praktik: `${b}/latihan/praktik`, lihat: `${d}/belajar/get/1`, coba: `${d}/belajar/get/2`, cek: `${d}/belajar/get/3`, soal: `${d}/latihan/terapan`, tes: `${d}/tes`, hasil: `${d}/hasil`, nilai: 'nilai', jalur: 'jalur' };
const sizes = { lap: { width: 1440, height: 900 }, hp: PHONE, tab: { width: 768, height: 1024, isMobile: true, hasTouch: true } };
for (const [size, view] of Object.entries(sizes)) { await t.page.setViewport(view); for (const [name, path] of Object.entries(pages)) { await t.go(path); const wide = await t.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) console.log(size, name, 'melebar', wide); await t.page.screenshot({ path: `${out}/${size}-${name}.png` }); } }
console.log(t.problems); await t.close();
