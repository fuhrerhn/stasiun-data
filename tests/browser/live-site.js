// Memeriksa situs yang sudah tayang tanpa masuk ke akun mana pun.
// Pemakaian: node tests/browser/live-site.js https://stasiun-data.vercel.app
import puppeteer from 'puppeteer-core';
import { LAPTOP, PHONE, SHOTS } from './browser.js';

const site = process.argv[2];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('error:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
await page.setViewport(LAPTOP);
let began = Date.now();
await page.goto(`${site}/#/beranda`, { waitUntil: 'networkidle0' });
console.log('halaman terbuka dalam', Date.now() - began, 'ms, dialihkan ke', await page.evaluate(() => location.hash));
await page.screenshot({ path: `${SHOTS}live-masuk.png` });
await page.setViewport(PHONE);
await page.goto(`${site}/#/daftar?undangan=contoh`, { waitUntil: 'networkidle0' }); await page.reload({ waitUntil: 'networkidle0' });
await page.screenshot({ path: `${SHOTS}live-daftar-ponsel.png` });

// Jalankan mesin SQL dan Python yang sama dengan yang dipakai editor.
const script = await (await fetch(site)).text();
const main = await (await fetch(site + script.match(/\/assets\/index-[\w-]+\.js/)[0])).text();
const workers = Object.fromEntries(['sql', 'python'].map((k) => [k, `/assets/${main.match(new RegExp(`${k}-worker-[\\w-]+\\.js`))[0]}`]));
const call = (url, messages) => page.evaluate(async (u, list) => {
  const worker = new Worker(u, { type: 'module' });
  const out = [];
  for (const [id, message] of list.entries()) {
    const start = performance.now();
    const data = await new Promise((resolve, reject) => {
      worker.onmessage = ({ data: d }) => { if (d.result !== undefined || d.failure) resolve(d); };
      worker.onerror = (e) => reject(new Error(e.message || 'worker gagal'));
      worker.postMessage({ id, ...message });
    });
    out.push([Math.round(performance.now() - start), data.failure ?? JSON.stringify(data.result).slice(0, 220)]);
  }
  return out;
}, url, messages);
console.log('SQL', await call(workers.sql, [{ type: 'prepare' }, { type: 'run', sql: 'SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY 2 DESC' }]));
console.log('Python', await call(workers.python, [{ type: 'prepare' }, { type: 'run', code: 'import pandas as pd\nprint(len(pd.read_csv("orders.csv")))' }, { type: 'run', code: 'import pandas as pd\npd.Series([1,2]).plot()' }]));
await browser.close();
