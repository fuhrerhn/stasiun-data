// Memainkan semua topik yang tersedia dari beranda sampai lulus, di laptop dan ponsel.
// Topik dibagi per kelompok supaya dapat berjalan bersamaan. Pemakaian: node tests/browser/topics.js [nomor topik ...]
import { LAPTOP, openApp, PHONE } from './browser.js';
import { createChecks, expect } from './check.js';
import { loadTopic, READY } from '../../src/topics/index.js';

const topics = await Promise.all(READY.map((t) => loadTopic(t.id)));
const sheets = topics.find((t) => t.id === 'kerja-data');
const dictionary = topics.find((t) => t.id === 'dictionary');
const isCoded = (item) => !item.sheet && !item.real && !item.calc;

async function play(name, view, port, group) {
  const t = await openApp(view, { port });
  const { step, finish } = createChecks(t, name);
  const { page } = t;
  const isLaptop = view === LAPTOP;
  const say = () => t.text('[data-say]');
  const hash = () => page.evaluate(() => location.hash.slice(2));
  const has = (selector) => page.$(selector).then(Boolean);
  const best = async (topic, id) => (await t.row(`select answers->'${id}' as a from session_progress where session_id = 't-${topic}'`))?.a;
  const saved = () => new Promise((r) => { setTimeout(r, 1600); });
  const tapSoft = async (selector) => { // Gagal kalau tombolnya tertutup elemen lain.
    const at = await page.evaluate((s) => {
      const n = document.querySelector(s);
      if (!n) return `tidak ada: ${s}`;
      n.scrollIntoView({ block: 'center', inline: 'center' });
      const r = n.getBoundingClientRect();
      const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
      const top = document.elementFromPoint(x, y);
      return n.contains(top) ? { x, y, size: Math.min(r.width, r.height) } : `tertutup: ${s} oleh ${top?.className}`;
    }, selector);
    expect(typeof at !== 'string', `${at} di ${await hash()}`);
    if (isLaptop) await page.mouse.click(at.x, at.y); else await page.touchscreen.tap(at.x, at.y);
    await new Promise((r) => { setTimeout(r, 40); });
  };
  const arrive = async (path) => { await t.until((p) => location.hash.slice(2) === p, path).catch(async () => { throw new Error(`seharusnya ${path}, sekarang ${await hash()}`); }); await page.waitForSelector('h1'); await t.settle(); };
  // Posisi gulir dikalikan pembesaran halaman, karena letak elemen sudah termasuk pembesaran.
  const frame = () => page.evaluate(() => { const main = document.querySelector('.learn-main'); return ['.learn-top', '.learn-foot', '.foot-in > :last-child', '.steps'].map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); const rolled = s === '.steps' ? main.scrollTop * (main.getBoundingClientRect().height / main.offsetHeight) + scrollY : 0; return r && [r.x, r.y + rolled, r.width].map(Math.round).join(); }).join('|'); });
  const noOverflow = async () => { const wide = await page.evaluate(() => { const main = document.querySelector('.learn-main'); return Math.max(document.documentElement.scrollWidth - innerWidth, main ? main.scrollWidth - main.clientWidth : 0); }); expect(wide <= 0, `melebar ${wide}px di ${await hash()}`); };
  // Tanda backtick atau bintang ganda yang tampil apa adanya. Isi editor dan pesan Python tidak ikut diperiksa.
  const noRawMarks = async () => { const found = await page.evaluate(() => { const copy = document.querySelector('.t')?.cloneNode(true); copy?.querySelectorAll('.cm-editor, pre, code, textarea').forEach((n) => n.remove()); return copy?.textContent.match(/.{0,30}(`|\*\*).{0,30}/)?.[0]; }); expect(!found, `tanda mentah: ${found} di ${await hash()}`); };
  const right = (quiz) => quiz.a.findIndex((a) => a[1]);
  const wrong = (quiz) => quiz.a.findIndex((a) => !a[1]);
  const idle = () => t.until(() => { const b = document.querySelector('[data-send], [data-run]'); return !b || !b.disabled; });

  // Menggerakkan tabel lewat tombolnya, sesuai urutan di "act".
  async function act(a) {
    if (a.undo) await tapSoft('[data-undo]');
    if (a.clear) await tapSoft('[data-clear]');
    if (a.cell) await tapSoft(`[data-cell="${a.cell}"]`);
    if (a.col) await tapSoft(`[data-col="${a.col}"]`);
    if (a.format) await tapSoft('[data-format]');
    if (a.values) {
      await tapSoft(`[data-filter="${a.values[0]}"]`);
      for (const v of await page.$$eval('.sheet-values input', (list) => list.map((x) => x.value))) if (!a.values[1].includes(v)) await tapSoft(`.sheet-values input[value="${v}"]`);
      await tapSoft('[data-ok]');
    }
    if (a.over) { await tapSoft(`[data-filter="${a.over[0]}"]`); await tapSoft('[data-over]'); await page.keyboard.type(String(a.over[1])); await tapSoft('[data-ok]'); }
    if (a.sort) { await tapSoft(`[data-filter="${a.sort[0]}"]`); await tapSoft(`[data-sort="${a.sort[1]}"]`); }
    if (a.thenClear) await tapSoft('[data-clear]');
    for (const [id, value] of Object.entries(a.type ?? {})) { await tapField(`[data-input="${id}"]`); await page.keyboard.type(value); }
  }

  // Dua ketukan yang terlalu cepat dibaca ponsel sebagai zoom, jadi diberi jeda.
  const tapField = async (selector) => { if (!isLaptop) await new Promise((r) => { setTimeout(r, 350); }); await tapSoft(selector); };
  const typeFormulas = async (targets) => { for (const g of targets) { await tapField(`[data-formula="${g.cell}"]`); await page.keyboard.type(g.want); await page.keyboard.press('Enter'); } };
  // Isi hasil di layar: teks apa adanya, atau semua sel tabel.
  const outShown = () => page.$eval('[data-out]', (n) => (n.querySelector('table') ? [...n.querySelectorAll('td')].map((c) => c.textContent).join('|') : n.textContent.trim()));
  const outWanted = (out) => (typeof out === 'string' ? out || 'Tidak ada yang ditampilkan' : out.rows.length ? out.rows.flat().map((v) => v ?? 'NULL').join('|') : 'Tidak ada baris');

  async function see(topic, lesson) {
    if (lesson.calc) for (const [i, [, , text]] of lesson.demo.tries.entries()) { await tapSoft(`[data-try="${i}"]`); expect((await say()).trim() === text, `contoh: ${await say()}`); }
    if (lesson.see) for (const i of lesson.see.tries.keys()) await tapSoft(`[data-try="${i}"]`);
    else if (topic.kind === 'code') { await tapSoft('[data-try="0"]'); await tapSoft('[data-try="1"]'); }
    if (lesson.sheet) { await tapSoft('[data-demo]'); expect((await say()).trim() === lesson.demo.say, `contoh: ${await say()}`); }
  }
  async function attempt(topic, lesson) {
    if (lesson.code) {
      if (!isLaptop) { await tapSoft('[data-peek]'); return; }
      await tapSoft('[data-run]'); await idle();
      expect((await outShown()) === outWanted(lesson.out), `hasil ${lesson.id}: ${await outShown()}`);
      await t.editor(lesson.fix); await tapSoft('[data-run]'); await idle();
      expect((await say()).includes('sudah benar'), `tugas ${lesson.id}: ${await say()}`);
    } else if (lesson.calc) {
      await typeFormulas(lesson.calc.targets);
      expect((await say()).trim() === 'Benar.', `tugas ${lesson.id}: ${await say()}`);
    } else if (lesson.sheet) {
      await act(lesson.act);
      expect((await say()).trim() === 'Benar.', `tugas ${lesson.id}: ${await say()}`);
    } else {
      const { items, options } = lesson.group;
      for (const [i, [, want]] of items.entries()) await tapSoft(`[data-item="${i}"] [data-option="${i ? want : (want + 1) % options.length}"]`);
      await tapSoft('[data-check]');
      expect((await say()).includes(`${items.length - 1} dari ${items.length}`), `salah tidak terdeteksi: ${await say()}`);
      await tapSoft(`[data-item="0"] [data-option="${items[0][1]}"]`); await tapSoft('[data-check]');
      expect((await say()).includes('Semuanya benar'), await say());
    }
  }
  async function playLessons(topic, missed) {
    for (const lesson of topic.lessons) {
      for (const n of [1, 2, 3]) {
        await arrive(`topik/${topic.id}/belajar/${lesson.id}/${n}`);
        const before = await frame();
        if (n === 1) await see(topic, lesson);
        if (n === 2) await attempt(topic, lesson);
        if (n === 3) {
          if (lesson === missed) { await tapSoft(`[data-pick="${wrong(lesson.quiz)}"]`); expect((await say()).startsWith('Belum tepat'), await say()); expect(await has('[data-next].is-waiting'), 'boleh lanjut padahal salah'); }
          await noRawMarks();
          await tapSoft(`[data-pick="${right(lesson.quiz)}"]`); await noRawMarks();
          expect((await say()).startsWith('Benar'), await say());
        }
        const after = await frame(); expect(after === before, `kerangka bergeser di ${await hash()}: ${before} menjadi ${after}`);
        expect(!await has('[data-next].is-waiting'), `belum bisa lanjut di ${await hash()}`);
        await noOverflow();
        await tapSoft('[data-next]');
      }
    }
    await arrive(topic.problems[0] ? `topik/${topic.id}/latihan/${topic.problems[0].id}` : `topik/${topic.id}/tes`);
  }
  const showWork = async () => { if (!isLaptop) await tapSoft('[data-tab-go="code"]'); };
  async function solve(topic, problem) {
    await arrive(`topik/${topic.id}/latihan/${problem.id}`);
    await tapSoft('[data-send]'); await idle();
    expect(!await has('.foot-in a.is-main') && !await has('[data-follow] .choice'), `${problem.id} lolos tanpa dikerjakan`);
    await showWork();
    if (problem.calc) await typeFormulas(problem.calc.targets); else if (isCoded(problem)) await t.editor(problem.answer); else await act(problem.act);
    await tapSoft('[data-send]'); await idle();
    if (problem.follow) { await tapSoft(`[data-follow] [data-pick="${wrong(problem.follow)}"]`); await tapSoft(`[data-follow] [data-pick="${right(problem.follow)}"]`); }
    await noRawMarks();
    expect(await has('.foot-in a.is-main'), `${problem.id}: ${await say()} ${problem.calc ? await page.$$eval('[data-formula]', (l) => l.map((x) => x.value).join(' | ')) : ''}`);
    await noOverflow();
  }

  const send = async () => { await tapSoft('[data-send]'); await page.waitForSelector('dialog[open]'); await t.click('::-p-xpath(//dialog[@open]//button[normalize-space(.)="Kirim"])'); };
  // Topik sebelum kelompok ini dicatat sudah lulus, supaya beranda menawarkan topik yang diuji.
  const [firstTopic] = group;
  await step(`daftar, lalu beranda menawarkan ${firstTopic.no}`, async () => {
    await t.register();
    const { id: user } = await t.row('select id from profiles');
    for (const before of topics.slice(0, topics.indexOf(firstTopic))) await t.app.supabase.db.query("insert into session_progress (user_id, session_id, status, score, answers, finished_at) values ($1, $2, 'finished', 100, $3, now())", [user, `t-${before.id}`, JSON.stringify({ tes: { best: 100, at: 1, tries: [{ at: 1, score: 100, exam: 0, passed: 4, of: 4 }] } })]);
    await page.reload(); await page.waitForSelector('main'); await t.go('beranda');
    expect((await t.text('.now h1')) === firstTopic.short, await t.text('.now'));
    expect((await t.text('.now')).includes('Mulai topik ini'), 'tombol mulai');
  });
  const playSheets = async () => {
  await step('materi 1.1: semua langkah, satu jawaban sengaja salah', async () => { await tapSoft('.now .button'); await playLessons(sheets, sheets.lessons[0]); });
  await step('muat ulang: posisi dan nilai tetap ada', async () => {
    await saved(); await page.reload(); await page.waitForSelector('h1');
    const first = await best('kerja-data', sheets.lessons[0].id);
    expect(first.best === 60 && first.tries.length === 2, JSON.stringify(first));
    expect((await best('kerja-data', sheets.lessons[1].id)).best === 100, 'nilai subtopik kedua');
    await t.go('beranda');
    expect((await t.text('.home-bottom')).includes(sheets.lessons[0].name), 'tidak muncul di Perlu dipelajari kembali');
    await tapSoft('.now .button'); await arrive(`topik/kerja-data/latihan/${sheets.problems[0].id}`);
  });
  await step('latihan 1.1 dengan tabel', async () => { for (const p of sheets.problems) { await solve(sheets, p); if (p.id === 'terapan') await t.shot(`40-${name}-latihan-tabel`); await tapSoft('.foot-in a.is-main'); } await arrive('topik/kerja-data/tes'); });

  const fillExam = async (exam, change = {}) => {
    await showWork();
    const key = exam.inputs[1].label.includes('Struk') ? 'total' : 'jumlah';
    await tapSoft(`[data-col="${key}"]`); await tapSoft('[data-format]');
    for (const i of exam.inputs) { await tapField(`[data-input="${i.id}"]`); await page.keyboard.type(change[i.id] ?? i.want.toLowerCase()); }
  };
  await step('tes 1.1: nilai di bawah 80 belum lulus', async () => {
    await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]');
    expect(!await has('[data-hint]'), 'ada petunjuk di tes');
    await fillExam(sheets.exams[0], { over: '4', both: '9' }); await send(); await arrive('topik/kerja-data/hasil');
    expect((await t.text('h1')) === 'Belum lulus' && (await t.text('.result-head')).includes('60'), await t.text('.result-head'));
  });
  await step('tes ulang memakai soal lain dan meluluskan', async () => {
    await tapSoft('.result-head .button'); await arrive('topik/kerja-data/tes'); await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]');
    expect((await t.text('h1')) === sheets.exams[1].name, await t.text('h1'));
    await fillExam(sheets.exams[1]); await send(); await arrive('topik/kerja-data/hasil');
    expect((await t.text('h1')).includes('lulus') && (await t.text('.page-body')).includes('Riwayat tes'), await t.text('.page-body'));
    await t.shot(`41-${name}-hasil`); await saved();
    const row = await t.row("select status, score, answers->'tes' as a from session_progress where session_id = 't-kerja-data'");
    expect(row.status === 'finished' && Number(row.score) === 100 && row.a.tries.map((x) => x.score).join() === '60,100', JSON.stringify(row));
  });
  };
  const nextTopic = async (topic) => { await t.go('beranda'); expect((await t.text('.now h1')) === topic.short, await t.text('.now')); await tapSoft('.now .button'); };
  const fillAny = async (exam) => {
    if (exam.calc) { await typeFormulas(exam.calc.targets); return; }
    if (!exam.tasks) { await t.editor(exam.answer); return; }
    for (const [i, task] of exam.tasks.entries()) { if (!isLaptop) await tapSoft('[data-tab-go="text"]'); await tapSoft(`[data-task="${i}"]`); await t.settle(); await showWork(); await t.editor(task.answer); }
  };
  const playTopic = async (topic) => {
    await step(`${topic.no} ${topic.short}: materi, latihan, tes, sampai lulus`, async () => {
      await nextTopic(topic); await playLessons(topic);
      for (const p of topic.problems) { await solve(topic, p); await tapSoft('.foot-in a.is-main'); }
      await arrive(`topik/${topic.id}/tes`); await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]'); await showWork();
      const [half, other] = topic.exams;
      if (half.tasks) { // Hanya soal pertama yang diisi: nilainya sebagian, dan topik soal lain disarankan. Percobaan berikutnya memakai paket kedua.
        await fillAny({ tasks: half.tasks.slice(0, 1) }); await send(); await arrive(`topik/${topic.id}/hasil`); await saved();
        const first = (await best(topic.id, 'tes')).tries[0];
        expect(first.score === Math.round(100 / half.tasks.length) && first.passed === 1, `nilai sebagian ${JSON.stringify(first)}`);
        expect((await t.text('main')).includes('Topik yang perlu dipelajari kembali') && await page.$$eval('details.review', (d) => d.length) === half.tasks.length, 'pembahasan setiap soal');
        for (let i = 1; i <= half.tasks.length; i += 1) await tapSoft(`details.review:nth-of-type(${i}) summary`);
        await noRawMarks(); await noOverflow();
        await t.go(`topik/${topic.id}/tes`); await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]'); await showWork();
        expect((await t.text('h1')) === other.tasks[0].name, `paket kedua: ${await t.text('h1')}`);
      }
      await fillAny(half.tasks ? other : half); await noRawMarks(); await noOverflow(); await send(); await arrive(`topik/${topic.id}/hasil`);
      await saved();
      const exam = await best(topic.id, 'tes'); expect(exam.best === 100, `nilai tes ${JSON.stringify(exam)}`);
      expect((await t.text('h1')).includes('kamu lulus') || (await t.text('h1')).endsWith(' lulus') && !(await t.text('h1')).includes('Belum'), await t.text('.result-head')); await noRawMarks(); await noOverflow();
    });
  };
  const playDictionary = async () => {
  await step('beranda pindah ke dictionary', () => nextTopic(dictionary));
  await step('materi dictionary: semua langkah', () => playLessons(dictionary));
  await step('petunjuk membatasi nilai latihan menjadi 80', async () => {
    const [p] = dictionary.problems;
    await tapSoft('[data-hint]'); await solve(dictionary, p); await saved();
    expect((await best('dictionary', p.id)).best === 80, JSON.stringify(await best('dictionary', p.id)));
    await tapSoft('.foot-in a.is-main');
  });
  await step('latihan dictionary lainnya', async () => { for (const p of dictionary.problems.slice(1)) { await solve(dictionary, p); await tapSoft('.foot-in a.is-main'); } await arrive('topik/dictionary/tes'); });
  await step('tes: muat ulang tidak mengulang waktu dan kode tetap ada', async () => {
    await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]'); await showWork();
    await t.editor(dictionary.exams[0].answer); await saved(); await saved();
    await page.reload(); await page.waitForSelector('[data-clock]'); await t.settle();
    const clock = await t.text('[data-clock]');
    expect(clock.startsWith('14.'), `sisa waktu ${clock}`);
    await showWork(); expect((await t.text('.cm-content')).includes('sorted'), 'kode hilang');
    await send(); await arrive('topik/dictionary/hasil');
    expect((await t.text('h1')).includes('lulus'), await t.text('.result-head'));
  });
  await step('menjelaskan jawaban', async () => {
    await t.go('topik/dictionary/jelaskan/1'); await page.$eval('textarea', (n) => { n.value = ''; });
    await page.type('textarea', 'Aku menjumlahkan transfer per nama dulu, lalu menyaring yang totalnya lebih dari batas dan mengurutkannya.');
    await tapSoft('[data-compare]'); await page.waitForSelector('.compare'); await noOverflow(); await tapSoft('.foot-in a.is-main'); await arrive('topik/dictionary/hasil');
  });
  await step('waktu habis: jawaban terkirim sendiri dan nilai terbaik tidak turun', async () => {
    await t.go('topik/dictionary/tes'); await tapSoft('[data-begin]'); await page.waitForSelector('[data-clock]');
    await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 16 * 60000; });
    await arrive('topik/dictionary/hasil');
    expect((await t.text('h1')).includes('lulus') && (await t.text('.result-head')).includes('Nilai tes terakhirmu'), await t.text('.result-head'));
    await page.reload(); await page.waitForSelector('h1'); await saved();
    const exam = await best('dictionary', 'tes');
    expect(exam.best === 100 && exam.tries.length === 2 && exam.tries[1].score < 80, JSON.stringify(exam));
  });
  };
  for (const topic of group) await (topic === sheets ? playSheets() : topic === dictionary ? playDictionary() : playTopic(topic));
  await step('nilai dan beranda setelah semua lulus', async () => {
    await t.go('nilai'); const text = await t.text('main');
    const done = topics.indexOf(group.at(-1)) + 1;
    expect(group.every((x) => text.includes(x.short)) && (text.match(/, lulus/g) ?? []).length === done, text);
    await t.go('beranda'); expect(done < topics.length ? (await t.text('.now h1')) === topics[done].short : (await t.text('.now h1')).includes('sudah lulus'), await t.text('.now')); await noOverflow();
  });
  await step('alamat yang salah diarahkan, bukan rusak', async () => {
    for (const [from, to] of [['topik/tidak-ada', 'belajar'], ['topik/dictionary/belajar/xx/1', 'topik/dictionary'], ['tahap/99', 'belajar'], ['topik/dictionary/latihan/xx', 'topik/dictionary']]) { await page.evaluate((h) => { location.hash = `#/${h}`; }, from); await arrive(to); }
  });
  await finish();
  return process.exitCode;
}

// Tiap kelompok dimainkan di laptop dan ponsel. Paling banyak enam browser terbuka bersamaan.
const asked = process.argv.slice(2);
const chosen = asked.length ? topics.filter((t) => asked.includes(t.no)) : topics;
const groups = [];
for (const topic of chosen) { const last = groups.at(-1); if (last && last.length < 3 && topics.indexOf(topic) === topics.indexOf(last.at(-1)) + 1) last.push(topic); else groups.push([topic]); }
const jobs = groups.flatMap((group, i) => [['laptop', LAPTOP], ['ponsel', PHONE]].map(([name, view], n) => [`topik ${group[0].no} ${name}`, view, 4340 + 2 * i + n, group]));
const codes = [];
await Promise.all(Array.from({ length: 6 }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) codes.push(await play(...job)); }));
process.exitCode = codes.some(Boolean) ? 1 : 0;
