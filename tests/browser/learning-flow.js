// Alur utama: daftar, pilih jalur, belajar, salah, dibantu, benar, lanjut dari langkah terakhir.
import { openApp } from './browser.js';
import { createChecks, expect, pathOf } from './check.js';
import { loadSteps } from '../../src/lessons/index.js';

const t = await openApp(undefined, { port: 4311 });
const { step, finish } = createChecks(t, 'belajar');
const answers = async (id) => (await t.row(`select answers, step, status, seconds from session_progress where session_id = '${id}'`));

await step('daftar dan pilih jalur', async () => { await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map'); });
await step('buka sesi pertama dari beranda', async () => { await t.click('text=Mulai sesi pertama'); expect((await t.text('h1')).includes('Variabel'), await t.text('h1')); });
await step('contoh kode bisa diubah dan dijalankan', async () => {
  await t.click('[data-example="variabel"] [data-try]');
  await t.page.waitForSelector('.example-editor .cm-content');
  await t.editor('harga = 5000\nprint(harga * 3)');
  await t.click('[data-example="variabel"] [data-run]');
  await t.until(() => document.querySelector('[data-example="variabel"] [data-result]')?.innerText.includes('15000'));
  await t.shot('09-contoh-interaktif');
  await t.click('[data-restore]');
  expect((await t.text('[data-example="variabel"] [data-result]')).includes('66000'), 'hasil awal tidak kembali');
});
await step('ikon simpan terisi setelah materi disimpan', async () => {
  await t.click('[data-bookmark]');
  const fill = await t.page.$eval('[data-bookmark] svg', (s) => getComputedStyle(s).fill);
  expect(fill !== 'none' && (await t.text('[data-bookmark]')).includes('Tersimpan'), fill);
});
await step('waktu fokus bisa diatur dan tersimpan', async () => {
  await t.click('#focus-settings');
  await t.shot('08-atur-fokus');
  await t.click('[data-preset="2"]');
  await t.click('[data-step="focus:-1"]');
  await t.click('dialog [data-value="start"]');
  await t.until(() => /44\.\d\d|45\.00/.test(document.querySelector('#focus-button').innerText));
  await new Promise((r) => { setTimeout(r, 1300); });
  const saved = (await t.row('select settings from profiles')).settings.timer;
  expect(saved.focus === 45 && saved.break === 10 && saved.rounds === 3, JSON.stringify(saved));
});
await step('waktu fokus habis menawarkan istirahat', async () => {
  await t.page.evaluate(() => { const f = JSON.parse(sessionStorage.getItem('stasiun-fokus')); f.endsAt = Date.now() + 300; sessionStorage.setItem('stasiun-fokus', JSON.stringify(f)); });
  await t.until(() => /Istirahat 10 menit/.test(document.querySelector('dialog')?.innerText));
  await t.click('dialog [data-value="stop"]');
  await t.until(() => /Mulai fokus 45 menit/.test(document.querySelector('#focus-button').innerText));
});
await step('soal pilihan ganda dengan keyboard', async () => {
  await t.go(await pathOf('m1-s1', 'q1'));
  await t.page.waitForSelector('.choice');
  const right = await t.page.$$eval('.choice', (list) => list.findIndex((c) => c.querySelector('.grow').textContent === '0'));
  await t.page.keyboard.press('ABCD'[right]);
  await t.page.keyboard.press('Enter');
  await t.page.waitForSelector('.choice.is-right');
  expect((await t.text()).includes('Jawabanmu benar'), 'tanda benar tidak muncul');
  await t.page.keyboard.press('Enter');
  await t.until(() => /Fungsi Sendiri/.test(document.querySelector('h1')?.innerText));
  await t.go(await pathOf('m1-s1', 'c1'));
  await t.page.waitForSelector('.cm-content');
});
await step('Python siap dan kode awal berjalan', async () => {
  await t.until(() => document.querySelector('.output-status')?.innerText.includes('siap'));
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body pre')?.innerText.includes('{}'));
});
await step('error dijelaskan dan menunjuk barisnya', async () => {
  await t.editor('def total_per_pelanggan(data):\n    return totl\n\nprint(total_per_pelanggan([]))');
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body')?.innerText.includes('NameError'));
  const text = await t.text('.output-body');
  expect(/baris 2/.test(text) && /belum dikenal/.test(text), text);
  await t.shot('10-python-error');
});
await step('jawaban salah menampilkan tes yang gagal', async () => {
  await t.editor('def total_per_pelanggan(data):\n    return {t["pelanggan"]: t["harga"] * t["jumlah"] for t in data}');
  await t.click('[data-submit]');
  await t.until(() => /1 dari 3 tes belum lolos/.test(document.querySelector('.output-status')?.innerText));
  expect((await t.text('.output-body')).includes('Seharusnya'), 'hasil yang diharapkan tidak tampil');
  await t.shot('11-python-tes-gagal');
});
await step('petunjuk meminta persetujuan dan membatasi nilai', async () => {
  await t.click('.editor-top [data-hint]');
  await t.page.waitForSelector('dialog[open]');
  expect((await t.text('dialog')).includes('menjadi 80'), await t.text('dialog'));
  await t.click('dialog [data-value="yes"]');
  await t.until(() => document.querySelector('#help')?.innerText.includes('Petunjuk 1 dari 2'));
});
await step('jawaban benar bernilai 80 dan tersimpan di database', async () => {
  await t.editor('def total_per_pelanggan(data):\n    total = {}\n    for t in data:\n        total[t["pelanggan"]] = total.get(t["pelanggan"], 0) + t["harga"] * t["jumlah"]\n    return total');
  await t.page.keyboard.down('Control'); await t.page.keyboard.down('Shift'); await t.page.keyboard.press('Enter'); await t.page.keyboard.up('Shift'); await t.page.keyboard.up('Control');
  await t.page.waitForSelector('.verdict');
  expect((await t.text('.verdict')).includes('80'), await t.text('.verdict'));
  await t.shot('12-python-benar');
  await t.until(() => document.querySelector('.save-state')?.innerText.includes('Tersimpan'));
  const row = await answers('m1-s1');
  expect(row.answers.c1.best === 80 && row.answers.q1.best === 100 && row.answers.c1.value.includes('total.get'), JSON.stringify(row));
});
await step('muat ulang membuka langkah terakhir dengan kode yang sama', async () => {
  await t.go('materi-lama');
  await t.page.reload(); await t.page.waitForSelector('.page-head');
  expect((await t.text('.page-head')).includes(`langkah ${(await pathOf('m1-s1', 'c1')).split('/').pop()} dari ${(await loadSteps('m1-s1')).length}`), await t.text('.page-head'));
  await t.click('text=Lanjutkan sesi');
  await t.page.waitForSelector('.cm-content');
  expect((await t.text('.cm-content')).includes('total.get'), 'kode lama tidak muncul');
});
await step('kode berputar tanpa henti dihentikan', async () => {
  await t.until(() => document.querySelector('.output-status')?.innerText.includes('siap'));
  await t.editor('while True:\n    pass');
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body')?.innerText.includes('Dihentikan setelah 15 detik'));
});
await step('setelah dihentikan, Python bisa dipakai lagi', async () => {
  await t.editor('print(6 * 7)');
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body pre')?.innerText.includes('42'));
});
await step('waktu belajar tercatat', async () => {
  await t.go('materi-lama');
  await t.until(() => true);
  await new Promise((r) => { setTimeout(r, 1500); });
  expect((await answers('m1-s1')).seconds > 5, `detik: ${(await answers('m1-s1')).seconds}`);
});
await finish();
