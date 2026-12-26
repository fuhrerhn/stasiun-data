// Potret halaman topik di laptop, laptop pendek, dan ponsel. Di halaman Amati, setiap pilihan ditekan. Di Praktikkan, hasilnya dibuka.
// Pemakaian: node tests/browser/topic-shots.js <folder> <alamat> ...
import { mkdirSync } from 'node:fs';
import { openApp, PHONE } from './browser.js';

const [out, ...paths] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const sizes = { lap: { width: 1440, height: 900 }, kecil: { width: 1366, height: 650 }, hp: PHONE };
await Promise.all(Object.entries(sizes).map(async ([size, view], n) => {
  const t = await openApp(view, { port: 4400 + n });
  await t.register();
  for (const [i, path] of paths.entries()) {
    await t.go(path);
    for (const chip of (await t.page.$$('[data-try]')).slice(-1)) { await chip.click(); await t.settle(); }
    const peek = path.includes('/belajar/') && path.endsWith('/2') && await t.page.$('[data-peek]');
    if (peek) { await peek.click(); await t.settle(); }
    if (await t.page.$('[data-begin]')) { await t.click('[data-begin]'); await t.settle(); }
    const wide = await t.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 1) console.log(size, path, 'melebar', wide);
    const cut = await t.page.evaluate(() => [...document.querySelectorAll('.data-scroll')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.previousElementSibling?.textContent ?? 'hasil'} ${e.scrollWidth - e.clientWidth}px`).join(', '));
    if (cut) console.log(size, path, 'tabel terpotong:', cut);
    await t.page.screenshot({ path: `${out}/${String(i).padStart(2, '0')}-${size}.png` });
  }
  if (t.problems.length) console.log(size, t.problems);
  await t.close();
}));
