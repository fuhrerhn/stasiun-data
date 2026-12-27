// Mengukur semua halaman di laptop, tablet, dan ponsel: teks terpotong, lebar berlebih,
// kontras, ukuran tombol, dan kelurusan ikon. Pemakaian: node tests/browser/layout-audit.js laptop
import { pathOf } from './check.js';
import { LAPTOP, openApp, PHONE, TABLET } from './browser.js';

const [mode = 'laptop', theme = 'light'] = process.argv.slice(2);
const viewport = { laptop: LAPTOP, small: { width: 1280, height: 720, deviceScaleFactor: 1 }, desk: { width: 1440, height: 900, deviceScaleFactor: 1 }, tablet768: { width: 768, height: 1024, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, zoom200: { width: 720, height: 450, deviceScaleFactor: 2 }, tablet: TABLET, phone: PHONE }[mode];
const port = 4330 + ['laptop', 'small', 'tablet', 'phone', 'desk', 'tablet768', 'zoom200'].indexOf(mode) * 2 + (theme === 'dark' ? 1 : 0);
const t = await openApp(viewport, { port, dark: theme === 'dark' });

const measure = () => {
  const found = [];
  const add = (kind, element, note = '') => found.push(`${kind}: <${element.tagName.toLowerCase()} class="${element.getAttribute('class') ?? ''}"> "${(element.textContent ?? '').trim().slice(0, 40)}" ${note}`);
  const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0' && !e.closest('.visually-hidden, [hidden], .cm-editor, .map-tip'); };
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3]));
  const luminance = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const background = (e) => { const layers = []; for (let n = e; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; } return layers.reverse().reduce((base, layer) => over(layer, base), [255, 255, 255]); };
  const zoom = Number(document.body.style.zoom) || 1;

  if (document.documentElement.scrollWidth > innerWidth + 1) found.push(`halaman melebar: ${document.documentElement.scrollWidth} dari ${innerWidth}`);
  for (const e of document.querySelectorAll('#app *')) {
    if (!visible(e)) continue;
    const style = getComputedStyle(e);
    const box = e.getBoundingClientRect();
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && !e.closest('svg')) {
      const [a, b] = [luminance(over(rgba(style.color), background(e))), luminance(background(e))];
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      const size = parseFloat(style.fontSize);
      const disabled = e.closest(':disabled, [aria-busy="true"]');
      if (!disabled && ratio < (size >= 24 || (size >= 18.6 && style.fontWeight >= 600) ? 3 : 4.5)) add('kontras', e, ratio.toFixed(2));
      if (box.right > innerWidth + 1 && !e.closest('pre, .output-body, .prose')) add('keluar layar', e);
      if (e.scrollWidth > e.clientWidth + 2 && ['hidden', 'clip'].includes(style.overflowX) && style.textOverflow !== 'ellipsis') add('terpotong', e);
    }
    if (e.matches('a.button, button, a.row, a.nav-link, .tab-bar a, input:not([type="radio"]):not([type="checkbox"])') && !e.closest('.progress-strip, .map, .letters') && (box.height / zoom < 39.5 || box.width / zoom < 30)) add('sasaran kecil', e, `${Math.round(box.width / zoom)} x ${Math.round(box.height / zoom)}`);
    // Isi kolom isian harus sebaris: ikon, tempat mengetik, dan tombol lihat sandi.
    if (e.matches('.input')) {
      const middles = [...e.children].map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
      if (Math.max(...middles) - Math.min(...middles) > 1.5 * zoom) add('isian tidak sebaris', e);
    }
    // Ikon dan teks di dalam baris yang sama harus sejajar di tengah.
    if (e.matches('.button, .inline, .track-switch, .editor-tool, h3, .text-link')) {
      const svg = e.querySelector(':scope > svg');
      const label = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
      if (svg && label && box.height < 60 * zoom) {
        const range = document.createRange(); range.selectNodeContents(label);
        const [i, l] = [svg.getBoundingClientRect(), range.getBoundingClientRect()];
        const gap = Math.abs((i.top + i.height / 2) - (l.top + l.height / 2)) / zoom;
        if (gap > 1.5) add('miring', e, `${gap.toFixed(1)} px`);
      }
    }
  }
  return [...new Set(found)];
};

await t.go('masuk');
const results = {};
const record = async (name) => { await t.settle(); const list = await t.page.evaluate(measure); results[name] = list.length; list.slice(0, 6).forEach((x) => console.log(`  ${mode} ${theme} ${name}: ${x}`)); await t.shot(`audit-${mode}-${theme}-${name}`); };
await record('masuk');
await t.go('lupa'); await record('lupa-sandi');
await t.go('daftar'); await record('daftar');
await t.register(); await record('jalur');
await t.click('text=Mulai jalur'); await t.page.waitForSelector('.page-head'); await record('beranda-baru');
const pages = { materi: 'sesi/m2-s2/1', 'materi-python': 'sesi/m1-s1/2', 'materi-pandas': await pathOf('m1-s3', 'b5'), ganda: await pathOf('m2-s2', 'q1'), sql: await pathOf('m3-s2', 's3'), python: await pathOf('m1-s1', 'c1'), uraian: await pathOf('m2-s2', 'e1'), luar: await pathOf('m2-s2', 'x1'), bertingkat: await pathOf('m4-s1', 'a1'), review: await pathOf('m9-s7', 'repeat'),
  'dasar-mandiri': await pathOf('m32-s1', 'basics'), 'praktik-mandiri': await pathOf('m34-s3', 'work'), 'cek-mandiri': await pathOf('m16-s2', 'check'),
  tahap: 'belajar', 'tahap-python': 'tahap/2', 'tahap-latihan': 'tahap/1/latihan', 'tahap-kosong': 'tahap/5', 'tahap-sql': 'tahap/4', 'topik-sheets': 'topik/menghitung-di-google-she/belajar/bagian/1', 'topik-join': 'topik/menggabungkan-tabel-join/belajar/left/1', 'topik-window': 'topik/peringkat-row-number-dan/belajar/satu/2', 'topik-waktu': 'topik/date-functions-dan-pertu/belajar/isi/1', 'topik-tes-sql': 'topik/tes-sql-60-menit-dan-pem/tes', 'topik-baca': 'topik/kerja-data/belajar/pertanyaan/1', 'topik-pilih': 'topik/kerja-data/belajar/pertanyaan/2', 'topik-tabel': 'topik/kerja-data/belajar/urut/1', 'topik-coba-tabel': 'topik/kerja-data/belajar/urut/2', 'topik-soal-tabel': 'topik/kerja-data/latihan/terapan', 'topik-praktik': 'topik/kerja-data/latihan/praktik', 'topik-variable': 'topik/variable/belajar/typeerror/1', 'topik-if': 'topik/if/belajar/elif/2', 'topik-for': 'topik/list-for/belajar/range/1', 'topik-lihat': 'topik/dictionary/belajar/urut/1', 'topik-coba': 'topik/dictionary/belajar/urut/2', 'topik-cek': 'topik/dictionary/belajar/kapan/3', 'topik-soal': 'topik/dictionary/latihan/hots', 'topik-tes': 'topik/dictionary/tes', 'topik-jelaskan': 'topik/dictionary/jelaskan/1', 'topik-hasil': 'topik/dictionary/hasil',
  jadwal: 'jadwal', editor: 'editor', karakter: 'karakter', 'isi-jalur': 'jalur/data-scientist', peta: 'peta/data-scientist/3', nilai: 'nilai', 'nilai-kosong': 'nilai' };
// Isi beberapa nilai supaya halaman Nilai, rekap, dan beranda terlihat seperti sesungguhnya.
const seedRows = async () => {
  const { id } = await t.row('select id from profiles');
  const add = (sid, score, seconds, answers) => t.app.supabase.db.query("insert into session_progress (user_id, session_id, status, score, seconds, answers, finished_at, daily_seconds) values ($1, $2, 'finished', $3, $4, $5, now(), jsonb_build_object(to_char(now(), 'YYYY-MM-DD'), $4::int)) on conflict (user_id, session_id) do update set status = 'finished', score = excluded.score, seconds = excluded.seconds, answers = excluded.answers, finished_at = now()", [id, sid, score, seconds, JSON.stringify(answers)]);
  await add('m1-s1', 92, 6600, { q1: { best: 100 }, c1: { best: 80, bestNote: 'Dengan petunjuk' }, c2: { best: 100 }, c3: { best: 100 }, c4: { best: 40, bestNote: 'Melihat solusi' }, c5: { best: 100 }, q2: { best: 100 }, q3: { best: 100 }, a1: { best: 75, bestNote: '3 dari 4 benar' }, r2: { bookmarked: true } });
  await add('m2-s1', 81.5, 7320, { s1: { best: 100 }, s2: { best: 100 }, s3: { best: 80, bestNote: 'Dengan petunjuk' }, e1: { best: 50, bestNote: 'Dinilai sendiri' } });
};
for (const [name, path] of Object.entries(pages)) { if (name === 'nilai-kosong') continue; await t.go(path); await t.page.waitForSelector('main'); if (['sql', 'python', 'editor'].includes(name)) await t.page.waitForSelector('.cm-content'); await record(name); }
await new Promise((r) => { setTimeout(r, 1200); });
await seedRows();
await t.page.reload(); await t.page.waitForSelector('main');
for (const [name, path] of Object.entries({ beranda: 'beranda', 'materi-lama': 'materi-lama', rekap: 'sesi/m1-s1/rekap', 'nilai-terisi': 'nilai', 'jadwal-terisi': 'jadwal' })) { await t.go(path); await record(name); }
await t.click('[data-menu]'); await t.click('[data-action="password"]'); await record('ganti-sandi');
await t.page.keyboard.press('Escape'); await t.go('sesi/m1-s1/1'); await t.click('#focus-settings'); await record('atur-fokus');
const bad = Object.entries(results).filter(([, n]) => n);
console.log(`${mode} ${theme}: ${Object.keys(results).length - bad.length} dari ${Object.keys(results).length} tampilan bersih${bad.length ? `. Bermasalah: ${bad.map(([n, c]) => `${n} (${c})`).join(', ')}` : ''}`);
if (t.problems.length) console.log(t.problems);
await t.close();
