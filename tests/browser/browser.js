// Alat bantu untuk menjalankan aplikasi di Chrome sungguhan.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startLocalApp } from '../support/start-local-app.js';

export const SHOTS = fileURLToPath(new URL('../screenshots/', import.meta.url));
mkdirSync(SHOTS, { recursive: true });
export const LAPTOP = { width: 1659, height: 960, deviceScaleFactor: 1 };
export const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
export const TABLET = { width: 820, height: 1180, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
export const PASSWORD = 'sandi-uji-123';

export async function openApp(viewport = LAPTOP, { dark = false, port = 4310 } = {}) {
  const app = await startLocalApp(port);
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, args: ['--lang=id-ID'],
  });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }]);
  const problems = [];
  page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/400|401|409|Failed to load resource/.test(m.text())) problems.push(`console: ${m.text()}`); });

  const t = {
    app, browser, page, problems,
    // Judul lama diberi tanda, supaya halaman sebelumnya tidak dianggap sudah berganti.
    go: async (path) => {
      const moved = await page.evaluate((p) => { const other = location.hash.slice(2) !== p; if (other) document.querySelector('h1')?.setAttribute('data-stale', ''); return other; }, path);
      await page.goto(`${app.origin}/#/${path}`);
      await page.waitForSelector(moved ? 'h1:not([data-stale])' : 'h1');
      await t.settle();
    },
    settle: () => new Promise((r) => { setTimeout(r, 120); }),
    text: (selector = 'body') => page.$eval(selector, (e) => e.innerText),
    async click(target) {
      const handle = await page.waitForSelector(target.startsWith('text=') ? `::-p-xpath(//*[self::button or self::a][contains(normalize-space(.), "${target.slice(5)}")])` : target, { visible: true, timeout: 6000 });
      await handle.scrollIntoView();
      await handle.click();
      await t.settle();
    },
    fill: async (name, value) => { await page.click(`[name="${name}"]`); await page.type(`[name="${name}"]`, value); },
    until: (fn, ...args) => page.waitForFunction(fn, { timeout: 25000 }, ...args),
    async editor(code) { await page.waitForSelector('.cm-content'); await page.click('.cm-content'); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.evaluate((c) => { const data = new DataTransfer(); data.setData('text/plain', c); document.querySelector('.cm-content').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); }, code); await t.settle(); },
    shot: (name) => page.screenshot({ path: `${SHOTS}${name}.png` }),
    row: async (sql) => (await app.supabase.db.query(sql)).rows[0],
    close: async () => { await browser.close(); await app.close(); },
    async register(username = 'penguji') {
      await app.supabase.addInvite('undangan-uji');
      await t.go('daftar?undangan=undangan-uji');
      await t.fill('username', username); await t.fill('password', PASSWORD); await t.fill('repeat', PASSWORD);
      await t.click('text=Buat akun');
      await page.waitForSelector('.recovery-code');
      const code = await t.text('.recovery-code');
      await page.click('input[type="checkbox"]');
      await t.click('[data-continue]');
      await page.waitForSelector('.now');
      await t.go('jalur');
      await page.waitForSelector('.board');
      return code;
    },
  };
  return t;
}
