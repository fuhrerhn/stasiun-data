// Membuka semua sesi dan semua bagian peta sekali, untuk memastikan tidak ada yang gagal.
import { openApp } from './browser.js';
import { createChecks, expect } from './check.js';
import { SESSIONS, TRACKS, loadSteps, trackParts } from '../../src/lessons/index.js';

const t = await openApp(undefined, { port: 4340 });
const { step, finish } = createChecks(t, 'semua');
await t.register(); await t.click('text=Mulai jalur'); await t.page.waitForSelector('.map');
// Pindah halaman lewat alamat, lalu tunggu judulnya sesuai.
const open = (path, title) => t.page.evaluate(async (p, wanted) => {
  location.hash = `#/${p}`;
  for (let i = 0; i < 200; i++) { await new Promise((r) => { setTimeout(r, 5); }); if (document.title.startsWith(wanted)) return true; }
  return document.title;
}, path, title);

await step(`semua bagian peta`, async () => {
  for (const track of TRACKS) for (const [i, part] of trackParts(track).entries()) {
    expect(await open(`peta/${track.id}/${i + 1}`, `${part.label} |`) === true, `${track.id}/${i + 1}`);
    expect(await t.page.$$eval('.map a', (a) => a.length) === part.ids.length, `${track.id}/${i + 1}: jumlah stasiun`);
  }
});
await step(`langkah pertama ${Object.keys(SESSIONS).length} sesi`, async () => {
  for (const [id, session] of Object.entries(SESSIONS)) {
    const [first] = await loadSteps(id);
    expect(await open(`sesi/${id}/1`, `${first.title}, ${session.title} |`) === true, id);
  }
});
await step('semua langkah jalur Data Analyst', async () => {
  for (const id of TRACKS[1].stages[0].sessions) for (const [i, s] of (await loadSteps(id)).entries()) {
    const result = await open(`sesi/${id}/${i + 1}`, `${s.title}, `);
    expect(result === true, `${id}/${i + 1}: ${result}`);
  }
});
await finish();
