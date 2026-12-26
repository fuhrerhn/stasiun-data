// Membuka semua sesi mandiri dan menjalankan beberapa soal model sungguhan di browser,
// karena scikit-learn, statsmodels, dan networkx baru diunduh saat soalnya dijalankan.
import { openApp, PHONE } from './browser.js';
import { createChecks, expect } from './check.js';
import { lessonIds, loadSteps, SESSIONS } from '../../src/lessons/index.js';

const t = await openApp(undefined, { port: 4342 });
const { step, finish } = createChecks(t, 'mandiri');
await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map');
const open = (path, title) => t.page.evaluate(async (p, wanted) => {
  location.hash = `#/${p}`;
  for (let i = 0; i < 400; i++) { await new Promise((r) => { setTimeout(r, 5); }); if (document.title.startsWith(wanted)) return true; }
  return document.title;
}, path, title);
const guided = Object.keys(SESSIONS).filter((id) => !SESSIONS[id].rest && !lessonIds.includes(id));

await step(`dasar teori dan praktik mandiri di ${guided.length} sesi`, async () => {
  for (const id of guided) {
    const steps = await loadSteps(id);
    for (const [i, s] of steps.entries()) {
      if (!['basics', 'work', 'repeat', 'check'].includes(s.id) && !s.id.startsWith('deeper-')) continue;
      const result = await open(`sesi/${id}/${i + 1}`, `${s.title}, ${SESSIONS[id].title} |`);
      expect(result === true, `${id}/${i + 1}: ${result}`);
      // Kode HTML yang bocor sebagai teks berarti isinya lupa dirender.
      expect(!/&lt;|<code>|undefined|\[object/.test(await t.text('main')), `${id}/${s.id}: ada kode yang bocor ke layar`);
    }
  }
});

const solve = async (id, stepId) => {
  const steps = await loadSteps(id);
  const index = steps.findIndex((s) => s.id === stepId);
  await open(`sesi/${id}/${index + 1}`, `${steps[index].title}, `);
  await t.editor(steps[index].solution);
  await t.until(() => /siap/.test(document.querySelector('.output-status')?.innerText));
  await t.click('[data-submit]');
  await t.page.waitForFunction(() => /lolos/.test(document.querySelector('.output-status')?.innerText), { timeout: 60000 });
  const status = await t.text('.output-status');
  expect(!/belum lolos/.test(status), `${status}: ${await t.text('.output-body')}`);
  await t.shot(`mandiri-${id}-${stepId}`);
};
for (const [id, stepId, name] of [['m9-s3', 'c2', 'scikit-learn'], ['m24-s3', 'c1', 'statsmodels'], ['m7-s6', 'c3', 'scipy'], ['m20-s3', 'q3', 'SQL transfers']]) {
  await step(`${name} di ${id}`, () => solve(id, stepId));
}
await step('halaman teori lanjutan', async () => {
  for (const [id, name] of [['m11-s1', 'tabel'], ['m30-s5', 'kode']]) {
    const steps = await loadSteps(id);
    const index = steps.findIndex((s) => s.id === 'deeper-1');
    await open(`sesi/${id}/${index + 1}`, steps[index].title);
    await t.shot(`mandiri-lanjutan-${name}`);
  }
});
await step('contoh networkx bisa dijalankan', async () => {
  await open('sesi/m32-s1/2', 'Dasar yang Perlu Diketahui, ');
  await t.shot('mandiri-dasar-laptop');
  await t.page.setViewport(PHONE);
  await t.settle();
  expect(await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'halaman melebar di ponsel');
  await t.shot('mandiri-dasar-ponsel');
});
await finish();
