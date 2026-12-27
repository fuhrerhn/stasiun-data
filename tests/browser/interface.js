// Aturan tampilan: tombol pilihan terlihat, satu tombol utama, centang jujur, nama panggilan, dan waktu fokus.
import { openApp, PHONE } from './browser.js';
import { createChecks, expect } from './check.js';
import { loadTopic, READY } from '../../src/topics/index.js';

const NAME = 'Maximiliana Wirasatyaningrum X';
const topics = await Promise.all(READY.map((t) => loadTopic(t.id)));
for (const [label, viewport, port] of [['ponsel', PHONE, 4319], ['laptop', { width: 1440, height: 900 }, 4320]]) {
  const t = await openApp(viewport, { port });
  const { page } = t;
  const { step, finish } = createChecks(t, `antarmuka ${label}`);
  const isPhone = label === 'ponsel';
  const checks = () => page.$$eval('.steps .station', (list) => list.map((n) => n.classList.contains('is-done')));
  const mains = () => page.$$eval('.t .button.is-main', (list) => list.filter((b) => b.offsetParent && !b.classList.contains('is-waiting')).map((b) => b.innerText.trim()));
  const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'isi melebar');
  const typeName = async (value) => {
    await t.go('beranda'); await t.click('[data-menu]'); await t.click('[data-action="name"]'); await page.waitForSelector('[name="nickname"]');
    await page.$eval('[name="nickname"]', (n) => { n.value = ''; n.dispatchEvent(new Event('input')); });
    if (value) await page.type('[name="nickname"]', value);
    await t.click('dialog [data-value="save"]'); await t.settle();
  };
  await t.register();

  await step('tanpa nama panggilan, beranda tidak menyapa', async () => { await t.go('beranda'); expect(!(await t.text('.now')).includes('Selamat datang'), await t.text('.now')); });
  await step('nama panggilan yang panjang tampil sebagai teks biasa', async () => {
    await typeName('<b>Farhan</b>'); expect((await t.text('.now')).includes('Selamat datang, <b>Farhan</b>'), await t.text('.now'));
    await typeName(NAME); expect((await t.text('.now')).includes(NAME), await t.text('.now')); await noOverflow();
    await page.reload(); await page.waitForSelector('.now'); expect((await t.text('.now')).includes(NAME), 'nama hilang setelah dimuat ulang');
  });
  await step('nama panggilan bisa dikosongkan', async () => { await typeName(''); expect(!(await t.text('.now')).includes('Selamat datang'), 'masih menyapa'); });
  await step('jadwal bisa dibuka dari menu akun', async () => { await t.click('[data-menu]'); await t.click('[data-action="schedule"]'); await t.settle(); expect(/jadwal|jalur/.test(await page.evaluate(() => location.hash)), 'jadwal tidak terbuka'); });

  await step('pilihan peraga terlihat tanpa menggulir', async () => {
    const cut = [];
    for (const topic of topics) {
      for (const lesson of topic.lessons) {
        await t.go(`topik/${topic.id}/belajar/${lesson.id}/1`);
        const over = await page.evaluate(() => { const last = [...document.querySelectorAll('.tries .chip')].pop(); return last ? last.getBoundingClientRect().bottom - document.querySelector('.learn-foot').getBoundingClientRect().top : 0; });
        if (over > 0) cut.push(`${topic.id}/${lesson.id} ${Math.round(over)}px`);
        const clipped = await page.evaluate(() => [...document.querySelectorAll('.is-see .grid')].some((g) => g.getBoundingClientRect().width > g.parentElement.getBoundingClientRect().width + 1));
        if (clipped) cut.push(`${topic.id}/${lesson.id} tabel terpotong`);
      }
    }
    expect(!cut.length, cut.join(', '));
  });
  await step('centang hanya untuk langkah yang sudah dikerjakan', async () => {
    await t.go('topik/if/belajar/banding/3'); expect(!(await checks()).includes(true), 'tercentang padahal belum dikerjakan');
    await t.go('topik/if/belajar/banding/1'); await t.click('[data-try="0"]'); await t.click('[data-try="1"]'); await t.settle();
    expect((await checks()).join() === 'true,false,false', (await checks()).join());
    await t.go('topik/if/belajar/banding/3'); expect((await checks()).join() === 'true,false,false', 'centang tidak tersimpan');
  });
  await step('hanya ada satu tombol utama di setiap keadaan', async () => {
    await t.go('topik/if/belajar/banding/2'); expect((await mains()).join() === 'Jalankan kode', (await mains()).join());
    await t.click('[data-peek]'); await t.settle(); expect((await mains()).join() === 'Periksa pemahaman', (await mains()).join());
    await t.go('topik/if/latihan/dasar'); expect((await mains()).join() === 'Kirim jawaban', (await mains()).join());
  });
  await step('waktu fokus berjalan dan bertahan saat pindah halaman', async () => {
    await t.go('topik/if/belajar/banding/1'); if (isPhone) await t.click('[data-open]');
    await t.click('#focus-button'); if (isPhone) await t.click('[data-shut]'); await t.settle();
    const shown = () => t.text(isPhone ? '[data-focus-left]' : '#focus-button');
    expect(/2[45][.:]\d\d/.test(await shown()), await shown());
    await t.go('topik/if/latihan/dasar'); expect(/2[45][.:]\d\d/.test(await shown()), `hilang: ${await shown()}`); await noOverflow();
  });
  await finish();
}
