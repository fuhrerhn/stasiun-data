// Satu subtopik dan satu latihan dikerjakan tanpa mouse: Tab, Enter, Spasi, dan Escape.
import { openApp } from './browser.js';
import { createChecks, expect } from './check.js';
import { loadTopic } from '../../src/topics/index.js';

const t = await openApp({ width: 1440, height: 900 }, { port: 4318 });
const { step, finish } = createChecks(t, 'keyboard');
const { page } = t;
const topic = await loadTopic('variable');
const [lesson] = topic.lessons;
await t.register();
// Menekan Tab sampai fokus berada di elemen yang dicari, dan memastikan fokusnya terlihat.
const tabTo = async (selector) => {
  for (let n = 0; n < 60; n += 1) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate((s) => { const a = document.activeElement; const c = getComputedStyle(a); return { hit: a.matches(s), ring: c.outlineStyle !== 'none' || c.boxShadow !== 'none' }; }, selector);
    if (at.hit) { expect(at.ring, `fokus tidak terlihat di ${selector}`); return; }
  }
  throw new Error(`${selector} tidak tercapai dengan Tab`);
};
await step('peraga dipilih dengan Enter', async () => {
  await t.go(`topik/variable/belajar/${lesson.id}/1`); await tabTo('[data-try="0"]'); await page.keyboard.press('Enter'); await t.settle();
  expect((await t.text('.t')).includes(topic.visuals[lesson.id].tries[0].say), 'keterangan peraga tidak muncul');
  await tabTo('.foot-in a.is-main'); await page.keyboard.press('Enter'); await page.waitForFunction(() => location.hash.endsWith('/2'));
});
await step('keluar dari editor kode dengan Escape lalu Tab', async () => {
  await page.waitForSelector('.cm-content'); await page.focus('.cm-content'); await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !document.activeElement.closest('.cm-editor')), 'fokus terjebak di editor');
});
await step('kuis dijawab dengan keyboard', async () => {
  await t.go(`topik/variable/belajar/${lesson.id}/3`); await t.settle();
  await page.evaluate(() => document.activeElement?.blur());
  const names = await page.$$eval('.learn-main button, .learn-main input', (list) => list.map((n) => n.outerHTML.slice(0, 90)));
  const right = lesson.quiz.a.findIndex((a) => a[1]);
  await tabTo('.learn-main button, .learn-main input'); for (let n = 0; n < right; n += 1) await page.keyboard.press(names[0].startsWith('<input') ? 'ArrowDown' : 'Tab');
  await page.keyboard.press(names[0].startsWith('<input') ? 'Space' : 'Enter'); await t.settle();
  if (!(await t.text('.t')).includes('Benar')) { await tabTo('.foot-in .is-main'); await page.keyboard.press('Enter'); await t.settle(); }
  expect((await t.text('.t')).includes('Benar'), `${names.join(' | ')}`);
});
await step('latihan dikirim dengan keyboard', async () => {
  await t.go('topik/variable/latihan/dasar'); await page.waitForSelector('.cm-content'); await t.editor(topic.problems[0].answer);
  await page.focus('.cm-content'); await page.keyboard.press('Escape'); await tabTo('.foot-in .is-main'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => /Semua pemeriksaan lolos/.test(document.querySelector('.t').innerText), { timeout: 15000 }).catch(async () => { throw new Error(await page.evaluate(() => `${location.hash} fokus: ${document.activeElement.outerHTML.slice(0, 160)} layar: ${document.querySelector('.t')?.innerText.slice(-500)}`)); });
  expect(await page.evaluate(() => document.activeElement.matches('.foot-in a.is-main')), 'fokus tidak pindah ke tombol berikutnya');
  await page.keyboard.press('Enter'); await page.waitForFunction(() => location.hash.endsWith('/latihan/terapan'));
});
await finish();
