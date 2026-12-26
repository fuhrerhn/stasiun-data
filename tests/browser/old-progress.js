// Pengguna lama: progres dan jawaban sesi per tanggal tetap ada setelah pindah ke tampilan per topik.
// Dengan argumen folder, sekaligus menyimpan potret beranda, materi, dan latihan.
import { openApp, PASSWORD } from './browser.js';
import { createChecks, expect, pathOf } from './check.js';

const t = await openApp({ width: 1440, height: 900 }, { port: 4317 });
const { step, finish } = createChecks(t, 'progres lama');
const out = process.argv[2];
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
let page;
const open = async (path, selector = 'h1') => { await page.goto(`${t.app.origin}/#/${path}`); await page.waitForSelector(selector); await wait(300); };
const text = (selector) => page.$eval(selector, (n) => n.innerText);

await step('akun dengan progres lama masuk dari perangkat baru', async () => {
  await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map'); await wait(1500);
  const { id } = await t.row('select id from profiles');
  await t.app.supabase.db.query("insert into session_progress (user_id, session_id, status, step, answers, notes) values ($1, 'm1-s1', 'active', 7, $2, 'catatan lamaku')", [id, JSON.stringify({ q1: { best: 100, at: 1 }, c1: { best: 80, at: 1, value: 'print("jawaban lamaku")' } })]);
  page = await (await t.browser.createBrowserContext()).newPage(); await page.setViewport({ width: 1440, height: 900 }); await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  page.on('pageerror', (e) => t.problems.push(e.message));
  await open('masuk', '[name="username"]'); await page.type('[name="username"]', 'penguji'); await page.type('[name="password"]', PASSWORD); await page.keyboard.press('Enter');
  await page.waitForSelector('.now');
  expect((await text('.home-bottom')).includes('Progres dan jawaban sebelumnya tetap tersimpan'), await text('.home-bottom'));
});
await step('sesi lama melanjutkan langkah terakhir', async () => {
  await open('materi-lama'); expect((await text('.old-note')).includes('Materi lama'), 'penanda materi lama tidak ada');
  await page.goto(`${t.app.origin}/#/sesi/m1-s1`); await page.waitForFunction(() => /sesi\/m1-s1\/8/.test(location.hash), { timeout: 8000 });
});
await step('jawaban lama masih tertulis', async () => { await open(await pathOf('m1-s1', 'c1'), '.cm-content'); expect((await text('.cm-content')).includes('jawaban lamaku'), await text('.cm-content')); });
await step('belajar topik baru tidak mengubah baris lama', async () => {
  await open('topik/variable/belajar/ubah/1', '[data-try]'); await page.click('[data-try="0"]'); if (out) { await wait(800); await page.screenshot({ path: `${out}/baru-materi.png` }); }
  await open('topik/variable/latihan/hots', '.cm-content'); if (out) { await wait(1200); await page.screenshot({ path: `${out}/baru-latihan.png` }); }
  await open('beranda', '.now'); if (out) await page.screenshot({ path: `${out}/baru-beranda.png` });
  await wait(1500);
  const row = await t.row("select step, notes, answers from session_progress where session_id = 'm1-s1'");
  expect(row.step === 7 && row.notes === 'catatan lamaku' && row.answers.c1.best === 80 && row.answers.q1.best === 100, JSON.stringify(row));
});
await finish();
