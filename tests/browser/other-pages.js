// Jadwal, karakter, editor bebas, tema, menu akun, undangan, dan pemulihan kata sandi.
import { loadSteps } from '../../src/lessons/index.js';
import { openApp, PASSWORD, PHONE } from './browser.js';
import { createChecks, expect, pathOf } from './check.js';

const t = await openApp(undefined, { port: 4313, dark: true });
const { step, finish } = createChecks(t, 'halaman');
let recovery;
const saved = () => new Promise((r) => { setTimeout(r, 1300); });  // perubahan dikirim setelah jeda singkat
const schedule = async () => (await t.row('select schedule from profiles')).schedule;

await step('daftar', async () => { recovery = await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map'); });
await step('keterangan stasiun muncul saat disorot', async () => {
  await t.page.hover('.map a[data-index="5"]');
  await t.until(() => document.querySelector('.map-tip')?.innerText.includes('CTE dan Window Function'));
  await t.shot('30-beranda-gelap');
});
await step('ubah jadwal satu sesi, lalu urungkan', async () => {
  await t.go('jadwal'); await saved(); await t.shot('31-jadwal');
  const before = (await schedule()).sessions['m1-s1'][0];
  await t.click('[data-edit="m1-s1"]');
  await t.page.$eval('dialog [name="date"]', (e) => { e.value = '2020-01-06'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await t.click('dialog [data-value="save"]');
  await t.until(() => document.querySelector('.toast')?.innerText.includes('Senin, 6 Januari'));
  await t.click('.toast button');
  await saved();
  expect((await schedule()).sessions['m1-s1'][0] === before, 'tidak kembali');
});
await step('geser jadwal yang terlambat, lalu urungkan', async () => {
  const s = await schedule();
  await t.click('[data-edit="m1-s1"]');
  await t.page.$eval('dialog [name="date"]', (e) => { const d = new Date(Date.now() - 2 * 864e5); e.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await t.click('dialog [data-value="save"]');
  await t.go('materi-lama');
  expect((await t.text()).includes('Satu sesi melewati jadwalnya'), 'pemberitahuan tidak muncul');
  await t.shot('32-terlambat');
  await t.click('[data-shift]');
  await t.until(() => [...document.querySelectorAll('.toast')].some((x) => /266 sesi digeser dua hari/.test(x.innerText)));
  await saved();
  expect((await schedule()).sessions['m2-s1'][0] !== s.sessions['m2-s1'][0], 'sesi lain tidak ikut bergeser');
  await t.click('.toast:last-child button');
  await saved();
  expect((await schedule()).sessions['m2-s1'][0] === s.sessions['m2-s1'][0], 'tidak kembali');
});
await step('atur karakter', async () => {
  await t.click('[data-menu]'); await t.shot('33-menu'); await t.click('[data-action="character"]');
  await t.page.waitForSelector('.character-page');
  await t.page.click('input[name="hair"][value="hijab"]');
  await t.shot('34-karakter');
  await t.click('text=Simpan karakter');
  await t.page.waitForSelector('.now');
  await saved();
  expect((await t.row('select character from profiles')).character.hair === 'hijab', 'karakter tidak tersimpan');
});
await step('editor bebas: grafik Python', async () => {
  await t.go('editor');
  await t.until(() => document.querySelector('.output-status')?.innerText.includes('siap'));
  await t.click('[data-run]');
  await t.page.waitForSelector('.output-body img');
  await t.shot('35-editor-python');
});
await step('editor bebas: pustaka scipy dan scikit-learn diunduh otomatis', async () => {
  await t.editor('from scipy import stats\nfrom sklearn.linear_model import LinearRegression\nprint(round(float(stats.norm.cdf(1.96)), 3), LinearRegression().fit([[1], [2]], [2, 4]).coef_)');
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body pre')?.innerText.includes('0.975 [2.]'));
});
await step('editor bebas: SQL', async () => {
  await t.click('[data-language="sql"]');
  await t.until(() => document.querySelector('.output-status')?.innerText.includes('PostgreSQL siap'));
  await t.click('[data-run]');
  await t.until(() => document.querySelector('.output-body table')?.innerText.includes('delivered'));
  await t.shot('36-editor-sql');
});
await step('tombol terang dan gelap di kop, editor ikut berubah', async () => {
  const background = () => t.page.$eval('.editor', (e) => getComputedStyle(e).backgroundColor);
  const dark = await background();
  await t.click('.app-header [data-theme-button]');
  expect(await t.page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'tema tidak berubah');
  expect(await background() !== dark, 'editor tetap gelap');
  await t.shot('41-editor-terang');
  await t.click('.app-header [data-theme-button]');
});
await step('ganti tema dari menu', async () => {
  await t.click('[data-menu]'); await t.click('[data-action="theme"]'); await t.click('[data-action="theme"]');
  expect(await t.page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'tema tidak berubah');
  await t.page.keyboard.press('Escape');
  expect(!await t.page.$('.menu'), 'menu tidak tertutup');
});
await step('ganti kata sandi, keluar, lalu masuk lagi', async () => {
  await t.click('[data-menu]'); await t.click('[data-action="password"]');
  await t.fill('old', 'salah-semua'); await t.fill('new', 'sandi-uji-456'); await t.fill('repeat', 'sandi-uji-456');
  await t.click('dialog form .button');
  await t.until(() => document.querySelector('dialog .form-error')?.innerText.includes('Kata sandi lama salah'));
  await t.page.$eval('[name="old"]', (e) => { e.value = ''; });
  await t.fill('old', PASSWORD); await t.click('dialog form .button');
  await t.until(() => !document.querySelector('dialog'));
  await t.click('[data-menu]'); await t.click('[data-action="sign-out"]');
  await t.until(() => location.hash === '#/masuk');
  expect(await t.page.evaluate(() => !Object.keys(localStorage).some((k) => k.startsWith('stasiun-data:'))), 'data tertinggal di perangkat');
  await t.fill('username', 'penguji'); await t.fill('password', 'salah'); await t.click('form .button.is-wide');
  await t.until(() => document.querySelector('.form-error')?.innerText.includes('salah'));
  await t.shot('37-gagal-masuk');
  await t.page.$eval('[name="password"]', (e) => { e.value = ''; });
  await t.fill('password', 'sandi-uji-456'); await t.click('form .button.is-wide');
  await t.page.waitForSelector('.now');
});
await step('lupa kata sandi dengan kode pemulihan', async () => {
  await t.click('[data-menu]'); await t.click('[data-action="sign-out"]');
  await t.until(() => location.hash === '#/masuk');
  await t.click('text=Lupa kata sandi?');
  await t.fill('username', 'penguji'); await t.fill('code', recovery); await t.fill('password', PASSWORD); await t.fill('repeat', PASSWORD);
  await t.click('form .button.is-wide');
  await t.page.waitForSelector('.recovery-code');
  await t.page.click('input[type="checkbox"]'); await t.click('[data-continue]');
  await t.page.waitForSelector('.now');
});
await step('pindah jalur memberi jadwal baru dan progres terpisah', async () => {
  await t.go('jalur/data-scientist'); await t.shot('38-isi-jalur');
  await t.click('text=Pilih jalur ini');
  await t.until(() => document.body.innerText.includes('Peluang dan Teorema Bayes'));
  await t.shot('39-data-scientist');
  expect((await t.text()).includes('0 dari 131'), 'jumlah sesi tidak sesuai');
});
await step('review mingguan memuat pertanyaan, SQL, dan karier', async () => {
  const steps = await loadSteps('m9-s7');
  await t.go('sesi/m9-s7/1'); await t.shot('40-panduan');
  expect((await t.text()).includes(`Langkah 1 dari ${steps.length}`), await t.text('.session-bar'));
  expect(steps.filter((s) => s.type === 'sql').length >= 3 && steps.some((s) => s.id === 'career'), 'bagian review kurang');
});
await step('ponsel: soal, kode, dan hasil bergantian', async () => {
  await t.page.setViewport(PHONE);
  await t.go(await pathOf('m3-s2', 's3')); await t.shot('50-ponsel-soal');
  await t.click('[data-pane="code"]'); await t.shot('51-ponsel-kode');
  await t.editor("SELECT 1 AS a"); await t.click('[data-run]');
  await t.until(() => document.querySelector('.work')?.dataset.tab === 'result' && document.querySelector('.output-body table'));
  await t.shot('52-ponsel-hasil');
  await t.go('materi-lama'); await t.shot('53-ponsel-beranda');
});
await finish();
