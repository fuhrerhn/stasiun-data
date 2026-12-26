// Satu akun di dua perangkat: laptop dan ponsel dengan penyimpanan terpisah. Juga kontras semua warna.
import { openApp, PASSWORD, PHONE } from './browser.js';
import { createChecks, expect } from './check.js';
import { loadTopic } from '../../src/topics/index.js';

const t = await openApp(undefined, { port: 4316 });
const { step, finish } = createChecks(t, 'dua perangkat');
const topic = await loadTopic('kerja-data');
const [a, b, c] = topic.lessons;
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const phone = await (await t.browser.createBrowserContext()).newPage();
await phone.setViewport(PHONE);
phone.on('pageerror', (e) => t.problems.push(`ponsel: ${e.message}`));
const answer = async (page, lesson) => {
  await page.goto(`${t.app.origin}/#/topik/kerja-data/belajar/${lesson.id}/3`);
  await page.waitForFunction((name) => document.querySelector('h1')?.textContent === name, {}, lesson.name);
  await page.waitForSelector('[data-pick]');
  await page.$eval(`[data-pick="${lesson.quiz.a.findIndex((x) => x[1])}"]`, (n) => n.click());
};
const answers = async () => (await t.row("select answers from session_progress where session_id = 't-kerja-data'")).answers;

await step('jawaban laptop terlihat di ponsel', async () => {
  await t.register(); await answer(t.page, a); await wait(1800);
  await phone.goto(`${t.app.origin}/#/masuk`); await phone.waitForSelector('[name="username"]');
  await phone.type('[name="username"]', 'penguji'); await phone.type('[name="password"]', PASSWORD); await phone.keyboard.press('Enter');
  await phone.waitForSelector('.now');
  expect((await phone.$eval('.now', (n) => n.innerText)).includes('1 dari 19 bagian'), await phone.$eval('.now', (n) => n.innerText));
});
await step('menjawab saat laptop offline, ponsel lanjut: keduanya tersimpan', async () => {
  await t.page.goto(`${t.app.origin}/#/topik/kerja-data/belajar/${b.id}/3`); await t.page.waitForSelector('[data-pick]'); await t.settle();
  await t.page.setOfflineMode(true);
  await t.page.$eval(`[data-pick="${b.quiz.a.findIndex((x) => x[1])}"]`, (n) => n.click());
  expect(await t.page.$eval('.offline', (n) => !n.hidden), 'pemberitahuan offline tidak muncul');
  await answer(phone, c); await wait(1800);
  expect(!(await answers())[b.id], 'laptop seharusnya belum terkirim');
  await t.page.setOfflineMode(false); await wait(4000);
  const saved = await answers();
  for (const x of [a, b, c]) expect(saved[x.id]?.best === 100, `${x.id} hilang: ${Object.keys(saved)}`);
});
await step('setelah dimuat ulang, kedua perangkat sama', async () => {
  for (const page of [t.page, phone]) {
    await page.goto(`${t.app.origin}/#/beranda`); await page.reload(); await page.waitForSelector('.now'); await wait(600);
    expect((await page.$eval('.now', (n) => n.innerText)).includes('3 dari 19 bagian'), await page.$eval('.now', (n) => n.innerText));
  }
});
await step('kontras: semua warna, terang dan gelap, dua paduan', async () => {
  const low = await t.page.evaluate(() => {
    const light = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const box = document.createElement('div'); document.body.append(box);
    const read = (token) => { box.style.color = `var(--${token})`; canvas.fillStyle = getComputedStyle(box).color; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const found = [];
    const text = [['ink', 'bg'], ['ink', 'stage'], ['ink', 'up'], ['ink', 'soft'], ['sec', 'bg'], ['sec', 'card'], ['sec', 'up'], ['sec', 'stage'], ['sec', 'ed-out'], ['on', 'fill'], ['c', 'soft'], ['c', 'bg'], ['ok', 'card'], ['no', 'card'], ['ink', 'ok-soft'], ['ink', 'no-soft'], ['no', 'ed-out'], ['ed-main-ink', 'ed-main'], ['code-keyword', 'ed-bg'], ['code-function', 'ed-bg'], ['code-string', 'ed-bg'], ['code-comment', 'ed-bg']];
    for (const theme of ['light', 'dark']) for (const palette of ['a', 'b']) for (const lane of ['py', 'sql', 'ml', 'proyek', 'umum']) {
      document.documentElement.dataset.theme = theme; document.documentElement.dataset.warna = palette; box.dataset.lane = lane;
      for (const [x, y, need = 4.5] of [...text, ['rail', 'card', 3], ['c', 'stage', 3]]) {
        const [p, q] = [light(read(x)), light(read(y))].sort((m, n) => n - m); const ratio = (p + 0.05) / (q + 0.05);
        if (ratio < need) found.push(`${theme}/${palette}/${lane} ${x} di ${y}: ${ratio.toFixed(2)}`);
      }
    }
    return found;
  });
  expect(!low.length, low.join('; '));
});
await finish();
