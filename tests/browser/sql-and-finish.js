// Soal SQL, koneksi terputus, menyelesaikan sesi, rekap, dan mengulang soal.
import { openApp } from './browser.js';
import { createChecks, expect, pathOf } from './check.js';
import { loadSteps } from '../../src/lessons/index.js';

const t = await openApp(undefined, { port: 4312 });
const { step, finish } = createChecks(t, 'sql');
const status = (text) => t.until((x) => document.querySelector('.output-status')?.innerText.includes(x), text);
const lesson = await loadSteps('m3-s2');

await step('buka sesi Analisis Bisnis Olist', async () => { await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map'); await t.go(await pathOf('m3-s2', 's1')); await status('PostgreSQL siap'); });
await step('salah nama kolom dijelaskan', async () => {
  await t.editor('SELECT categori\nFROM orders');
  await t.click('[data-run]'); await status('Error');
  const text = await t.text('.output-body');
  expect(/Nama kolom itu tidak ada/.test(text) && /baris 1/.test(text) && /does not exist/.test(text), text);
  await t.shot('20-sql-error');
});
await step('hasil yang salah menunjuk penyebabnya', async () => {
  await t.editor('SELECT ROUND(SUM(price), 2) FROM order_items');
  await t.click('[data-submit]'); await status('belum lolos');
  expect((await t.text('.output-body')).includes('Baris ke-1 belum sesuai'), await t.text('.output-body'));
});
await step('join tanpa syarat yang sangat besar dihentikan', async () => {
  await t.editor('SELECT COUNT(*) FROM generate_series(1, 2000000000)');
  await t.click('[data-run]'); await status('Terlalu lama');
});
await step('semua soal SQL lolos dengan kuncinya', async () => {
  for (const [i, s] of lesson.entries()) {
    if (s.type !== 'sql') continue;
    await t.go(`sesi/m3-s2/${i + 1}`);
    await t.page.waitForSelector('.cm-content');
    await t.editor(s.solution);
    await t.click('[data-submit]');
    await t.page.waitForSelector('.verdict', { timeout: 15000 });
    if (s.id === 's3') await t.shot('21-sql-benar');
  }
});
await step('koneksi terputus: jawaban aman, lalu terkirim saat tersambung', async () => {
  await t.go(await pathOf('m3-s2', 'e1'));
  await t.page.setOfflineMode(true);
  await t.page.type('#essay', 'Belum boleh, ini baru hubungan.');
  await t.click('text=Bandingkan dengan kunci');
  await t.click('[data-grade="sebagian"]');
  await new Promise((r) => { setTimeout(r, 1500); });
  expect(!(await t.row("select answers->'e1' as e from session_progress where session_id = 'm3-s2'")).e?.best, 'seharusnya belum terkirim');
  await t.page.setOfflineMode(false);
  await new Promise((r) => { setTimeout(r, 3500); });
  expect((await t.row("select answers->'e1' as e from session_progress where session_id = 'm3-s2'")).e?.best === 50, 'tidak terkirim setelah tersambung');
  await t.shot('22-uraian');
});
await step('permintaan yang menggantung saat koneksi putus dikirim ulang', async () => {
  let hung = 0;
  await t.page.setRequestInterception(true);
  const hold = (r) => { if (!hung && r.method() === 'PATCH' && r.url().includes('session_progress')) hung++; else r.continue(); };
  t.page.on('request', hold);
  await t.page.type('#essay', ' Perlu data lain.');
  await new Promise((r) => { setTimeout(r, 1700); });
  expect(hung === 1, 'permintaan tidak tertahan');
  await t.page.setOfflineMode(true); await t.settle(); await t.page.setOfflineMode(false);
  await new Promise((r) => { setTimeout(r, 3500); });
  t.page.off('request', hold); await t.page.setRequestInterception(false);
  expect((await t.row("select answers->'e1'->>'value' as v from session_progress where session_id = 'm3-s2'")).v.includes('Perlu data lain.'), 'jawaban tidak terkirim ulang');
});
await step('selesaikan sesi dan lihat rekap', async () => {
  await t.click('text=Lanjut');
  await t.click('text=Selesaikan sesi');
  await t.until(() => location.hash.endsWith('/rekap'));
  await t.page.waitForSelector('.page-head');
  const text = await t.text();
  expect(/Nilai Analisis Bisnis Olist: 95/.test(text), text.slice(0, 300));
  expect(/Sepuluh soal benar tanpa bantuan dan satu dinilai sendiri/.test(text), text.slice(0, 400));
  await new Promise((r) => { setTimeout(r, 900); });
  await t.shot('23-rekap');
});
await step('menyelesaikan dengan soal kosong meminta kepastian', async () => {
  await t.go('sesi/m2-s1/1');
  const last = (await loadSteps('m2-s1')).length;
  await t.go(`sesi/m2-s1/${last}`);
  await t.click('text=Selesaikan sesi');
  await t.until(() => document.querySelector('dialog')?.innerText.includes('soal belum dijawab'));
  await t.shot('24-soal-kosong');
  await t.click('dialog [data-value="finish"]');
  await t.page.waitForSelector('.page-head');
  await t.until(() => /Nilai Dasar Query/.test(document.body.innerText));
});
await step('soal yang dilewati muncul di Nilai dan bisa diulang', async () => {
  await t.go('nilai'); await t.shot('25-nilai');
  expect((await t.text()).includes('Perlu dipelajari kembali'), 'daftar ulang tidak ada');
  await t.click('text=Ulangi soal terlemah');
  await t.until(() => /^#\/sesi\/m2-s1\/\d+$/.test(location.hash));
  await t.page.waitForSelector('.cm-content');
});
await step('nilai sesi naik setelah soal diulang', async () => {
  await new Promise((r) => { setTimeout(r, 1300); });
  const before = Number((await t.row("select score from session_progress where session_id = 'm2-s1'")).score);
  const index = Number(await t.page.evaluate(() => location.hash.split('/').pop())) - 1;
  await t.editor((await loadSteps('m2-s1'))[index].solution);
  await t.click('[data-submit]'); await t.page.waitForSelector('.verdict');
  await new Promise((r) => { setTimeout(r, 1500); });
  const after = Number((await t.row("select score from session_progress where session_id = 'm2-s1'")).score);
  expect(after > before, `${before} menjadi ${after}`);
});
await step('latihan bertingkat sampai selesai', async () => {
  await t.go(await pathOf('m2-s2', 'a1'));
  for (let i = 0; i < 4; i++) {
    await t.page.waitForSelector('.choice:not(:disabled)');
    await t.page.keyboard.press('A'); await t.page.keyboard.press('Enter');
    await t.page.waitForSelector('[data-more]');
    if (i === 1) await t.shot('26-bertingkat');
    await t.click('[data-more]');
  }
  await t.until(() => /dari 4 soal benar/.test(document.body.innerText));
  await t.shot('27-hasil-bertingkat');
});
await finish();
