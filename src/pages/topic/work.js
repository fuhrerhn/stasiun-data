// Latihan dan tes: soal di kiri, editor atau tabel di kanan.
import { html, render } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { confirmDialog } from '../../components/overlays.js';
import { createEditor } from '../../components/code-editor.js';
import { createCalc } from '../../components/calc.js';
import { createSheet } from '../../components/sheet.js';
import { go, showPage } from '../../core/router.js';
import { today } from '../../core/dates.js';
import { loadTopic } from '../../topics/index.js';
import { answersOf, recordTry, rememberPlace, saveAnswer } from '../../topics/progress.js';
import { EXAM, examScore, isDone, nextExam, PASS, problemScore, setScore } from '../../topics/rules.js';
import { codeReady, explain, gradeCode, NAMES, prepareCode, runCode } from '../../topics/run-code.js';
import { asGrid } from '../../topics/tables.js';
import { choices, current, grid, hasPassed, learnShell, mark, md, outOf, outView, pick, say, sayBox, startShell } from './shared.js';

const cells = (head, rows) => html`<div class="data-scroll"><table class="data"><tr>${head.map((c) => html`<th>${c}</th>`)}</tr>${rows.map((r) => html`<tr>${r.map((c) => html`<td>${c ?? ''}</td>`)}</tr>`)}</table></div>`;
const clean = (text = '') => text.trim().toUpperCase().replace(/[\s.]+/g, '');

export async function topicProblemPage({ id, problem: problemId }) {
  const topic = await loadTopic(id);
  const problem = topic?.problems.find((x) => x.id === problemId);
  if (!problem) return { redirect: topic ? `topik/${id}` : 'belajar' };
  const n = topic.problems.indexOf(problem);
  const after = topic.problems[n + 1];
  return workPage(topic, problem, {
    label: `Latihan ${n + 1} dari ${topic.problems.length}, ${problem.level.toLowerCase()}`,
    next: after ? `topik/${id}/latihan/${after.id}` : `topik/${id}/tes`, nextLabel: after ? 'Latihan berikutnya' : 'Lanjut ke tes topik',
  });
}

function workPage(topic, problem, { label, next, nextLabel, exam }) {
  const isCode = Boolean(problem.lang) && !problem.sheet && !problem.real && !problem.calc;
  const isSql = problem.lang === 'sql';
  const key = exam ? '_exam' : problem.id;
  const stored = answersOf(topic.id)[key] ?? {};
  const { tasks, at = 0 } = exam ?? {};
  const saved = tasks ? { ...stored, value: stored.values?.[at] } : stored;
  const solvedBefore = !exam && isDone(answersOf(topic.id), problem.id);
  // Bantuan yang dibuka hari ini tetap dihitung, supaya mengulang tidak sekadar menyalin.
  let opened = solvedBefore && saved.helpDay !== today() ? 0 : saved.hints ?? 0;
  const example = () => { const [first] = problem.tests; return first.call ? html`<pre class="expect">${first.call}\n${first.expect}</pre>` : isSql ? grid(first.want) : html`<pre class="expect">${first.want}</pre>`; };
  const text = html`${tasks && html`<nav class="task-nav" aria-label="Daftar soal">${tasks.map((t, i) => html`<button type="button" data-task="${i}" ${current(i === at, 'step')}>${mark(stored.values?.[i]?.trim() ? 'is-done' : '')}<span>Soal ${i + 1}</span></button>`)}</nav>`}
    <h1 tabindex="-1">${problem.name}</h1><p>${md(problem.story)}</p>
    ${isSql && html`<h2>${problem.tables.length > 1 ? 'Tabel yang tersedia' : 'Tabel'}</h2>${problem.tables.map((t) => grid(asGrid(t), { name: t.name }))}${problem.note && html`<p class="note">${md(problem.note)}</p>`}`}
    ${problem.file && html`<h2>File <code>${problem.file.name}</code></h2><pre class="expect">${problem.file.text.trimEnd()}</pre>`}
    ${problem.data && html`<h2>Data <code>${problem.data.name}</code></h2>${cells(problem.data.head, problem.data.rows)}${problem.data.note && html`<p class="note">${md(problem.data.note)}</p>`}`}
    <h2>Yang diminta</h2><ol class="ask">${problem.ask.map((a) => html`<li>${md(a)}</li>`)}</ol>
    ${isCode && (problem.shape ? html`<h2>Bentuk hasil</h2><p>${md(problem.shape)}</p>` : html`<h2>Contoh hasil</h2>${example()}${isSql && html`<p class="note">Urutan kolom harus sama. Nama kolom boleh berbeda.${!problem.ordered && ' Urutan baris bebas.'}</p>`}`)}
    ${!exam && html`<div class="helps" data-helps></div>`}<div data-follow></div>`;
  const right = isCode
    ? html`<section class="duo-code"><div class="duo-editor" data-editor></div><div class="symbols">${(isSql ? ['()', "'", ',', '=', '*', '_'] : ['[]', '{}', '()', '"', ':', '=']).map((s) => html`<button type="button" data-insert="${s}">${s}</button>`)}</div>
        <div class="duo-out"><h2><span class="grow">Hasil</span><span class="secondary" data-status></span></h2><div data-out aria-live="polite"><p class="secondary">Tombol Jalankan menggunakan data di soal. Tombol Kirim jawaban juga menguji kode dengan data lain.</p></div></div></section>`
    : html`<section class="duo-sheet">${problem.sheet && html`<div data-sheet></div>`}${problem.calc && html`<div data-calc></div>`}${problem.real && cells(problem.real.cols.map((c) => c.name), problem.real.rows.map((r) => problem.real.cols.map((c) => r[c.k])))}
        ${problem.inputs && html`<div class="sheet-inputs">${problem.inputs.map((f) => html`<label><span>${f.label}</span><input type="text" autocomplete="off" data-input="${f.id}" value="${saved.typed?.[f.id] ?? ''}"></label>`)}</div>`}
        <div class="sheet-out" data-out aria-live="polite"></div></section>`;
  const tabs = isCode ? [['text', 'Soal'], ['code', 'Kode'], ['result', 'Hasil']] : [['text', 'Soal'], ['code', 'Tabel']];
  const second = isCode ? html`<button type="button" class="button is-quiet" data-run>${icon('play')}<span>Jalankan</span></button>`
    : problem.real ? html`<button type="button" class="button is-quiet" data-copy>${icon('copy')}<span>Salin tabel</span></button>` : '';

  return {
    title: problem.name,
    view: learnShell({
      topic, isWork: true, back: `topik/${topic.id}`, label, here: problem.id, clock: Boolean(exam),
      body: html`<div class="mobile-tabs">${tabs.map(([k, name]) => html`<button type="button" data-tab-go="${k}" aria-pressed="${k === 'text'}">${name}</button>`)}</div>
        <main class="duo ${isCode ? '' : 'is-sheet'}" data-tab="text"><section class="duo-text">${text}</section>${right}</main>`,
      foot: html`${!problem.real && !problem.calc && html`<button type="button" class="button is-quiet is-icon" data-reset aria-label="${isCode ? 'Kembalikan kode awal' : 'Kembalikan tabel awal'}">${icon('rotate-ccw')}</button>`}${sayBox}${second}<button type="button" class="button is-main" data-send><span>${exam ? 'Kirim jawaban akhir' : 'Kirim jawaban'}</span></button>`,
    }),
    mount(root) {
      const $ = (s) => root.querySelector(s);
      const box = $('.t');
      const duo = $('.duo');
      let editor; let sheet; let calc; let timer; let finished = false;
      if (!exam) rememberPlace(topic.id, `topik/${topic.id}/latihan/${problem.id}`);
      const stop = startShell(root, topic);
      const alive = () => duo.isConnected;
      const store = (patch) => saveAnswer(topic.id, key, patch);
      const tab = (k) => { duo.dataset.tab = k; root.querySelectorAll('[data-tab-go]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tabGo === k))); };
      const status = (value) => { if ($('[data-status]')) $('[data-status]').textContent = value; };

      if (isCode) {
        (tasks ? new Set(tasks.map((t) => t.lang)) : [problem.lang]).forEach(prepareCode);
        editor = createEditor({ parent: $('[data-editor]'), language: problem.lang, tables: Object.fromEntries(problem.tables.map((t) => [t.name, t.cols])), value: saved.value ?? problem.start, label: 'Jawabanmu', onChange: (value) => store(tasks ? { values: { ...answersOf(topic.id)[key]?.values, [at]: value } } : { value }), onRun: () => run(), onSubmit: () => submit() });
        say(root, 'Kode tersimpan otomatis.');
      } else if (problem.calc) {
        calc = createCalc({ parent: $('[data-calc]'), ...problem.calc, values: saved.formulas, onChange: (_, state) => { store({ formulas: calc.values }); if (state.error) say(root, state.why, 'bad'); else say(root, 'Rumus tersimpan otomatis.'); } });
        say(root, 'Tulis rumus di setiap kotak, dimulai dengan tanda =.', 'hint');
      } else {
        startSheet();
        say(root, problem.real ? 'Kerjakan di Google Sheets, lalu tulis hasilnya di sini.' : 'Tekan tanda panah di judul kolom untuk mengurutkan dan menyaring.', 'hint');
      }
      function startSheet() {
        if (problem.sheet) sheet = createSheet({ parent: $('[data-sheet]'), ...problem.sheet, onChange: (_, message) => { if (message) say(root, message, 'hint'); } });
      }

      // ---------- Bantuan
      function showHelp() {
        if (exam) return;
        const { hints } = problem;
        render($('[data-helps]'), html`${opened > 0 && html`<h2>Petunjuk</h2><ol class="ask">${hints.slice(0, opened).map((h) => html`<li>${md(h)}</li>`)}</ol>`}
          ${opened > hints.length ? html`<h2>Pembahasan</h2>${problem.answer && html`<pre class="expect">${problem.answer}</pre>`}<p class="note">${md(problem.why)}</p>`
          : html`<button type="button" class="link-button" data-hint>${icon('lightbulb')}${opened < hints.length ? `Buka petunjuk ${opened + 1} dari ${hints.length}` : 'Lihat pembahasan'}</button><p class="note">${opened < hints.length ? 'Dengan petunjuk, nilai latihan ini paling tinggi 80.' : 'Dengan pembahasan, nilai latihan ini paling tinggi 40.'}</p>`}`);
      }
      showHelp();

      // ---------- Menjalankan dan memeriksa
      // Tombol yang dimatikan kehilangan fokus. Fokusnya dikembalikan supaya pengguna keyboard tidak mulai dari atas.
      let focused = null;
      const busy = (on, name = '') => {
        if (on) focused = document.activeElement.closest('[data-run], [data-send]');
        root.querySelectorAll('[data-run], [data-send]').forEach((b) => { b.disabled = on; });
        if (!on && document.activeElement === document.body) focused?.focus();
        if (!on) return;
        status(name);
        if (isCode && !codeReady(problem.lang)) say(root, `${NAMES[problem.lang]} sedang disiapkan. Proses pertama memerlukan beberapa detik.`, 'hint');
      };
      const failed = (error) => { busy(false); status(''); render($('[data-out]'), html`<p>Belum ada hasil.</p>`); say(root, `${error.message} Kodemu aman.`, 'bad'); };
      async function run() {
        if ($('[data-run]')?.disabled) return;
        busy(true, 'Menjalankan'); tab('result');
        try {
          const result = await runCode(problem, editor.value, problem.tests[0]);
          if (!alive()) return;
          busy(false); status('Belum dinilai');
          render($('[data-out]'), outView(outOf(result)));
          if (result.error || result.slow) say(root, explain(result, problem.lang), 'bad'); else say(root, 'Jika sudah yakin, kirim jawabanmu.', 'hint');
        } catch (error) { if (alive()) failed(error); }
      }
      async function checkCode(item = problem, code = editor.value) {
        const rows = [];
        for (const test of item.tests) {
          const row = await gradeCode(item, code, test);
          rows.push(row);
          if (row.result.slow) break;
        }
        return rows;
      }
      // Semua soal di satu tes dinilai sekaligus. Soal yang kosong bernilai nol.
      async function checkTasks() {
        const { values = {} } = answersOf(topic.id)[key] ?? {};
        const list = [];
        for (const [i, task] of tasks.entries()) {
          const code = values[i] ?? '';
          const rows = code.trim() ? await checkCode(task, code) : [];
          list.push({ passed: rows.filter((r) => r.ok).length, of: task.tests.length });
        }
        return list;
      }
      const typed = () => Object.fromEntries([...root.querySelectorAll('[data-input]')].map((i) => [i.dataset.input, i.value]));
      const checkSheet = () => problem.tests.map((test) => ({ test, ok: test.cell ? calc.isRight(test.cell) : test.input ? clean(typed()[test.input]) === clean(problem.inputs.find((i) => i.id === test.input).want) : test.ok(sheet) }));

      async function submit({ late = false } = {}) {
        if (finished || (!late && $('[data-send]')?.disabled)) return;
        if (exam && !late && !await confirmDialog({ title: 'Kirim jawaban akhir?', text: `${tasks ? `${tasks.filter((_, i) => stored.values?.[i]?.trim() || (i === at && editor.value.trim())).length} dari ${tasks.length} soal sudah diisi. ` : ''}Tes hanya dinilai sekali. Setelah dikirim, percobaan berikutnya menggunakan soal lain.`, yes: 'Kirim', no: 'Periksa lagi' })) return;
        if (!alive() || finished) return;
        let rows;
        busy(true, 'Menguji');
        if (isCode) tab('result');
        try { rows = tasks ? await checkTasks() : isCode ? await checkCode() : checkSheet(); } catch (error) { if (alive()) failed(error); return; }
        if (!alive()) return;
        busy(false);
        if (tasks) { finished = true; clearInterval(timer); finishSet(rows); return; }
        const good = rows.filter((r) => r.ok).length;
        if (exam) { finished = true; clearInterval(timer); finishExam(good); return; }
        status(`${good} dari ${problem.tests.length} tes lolos`);
        render($('[data-out]'), testList(rows));
        if (good < problem.tests.length) {
          recordTry(topic.id, problem.id, null, { passed: good, of: problem.tests.length });
          const broken = rows.find((r) => r.result?.error || r.result?.slow);
          say(root, broken ? explain(broken.result, problem.lang) : `${good} dari ${problem.tests.length} pemeriksaan lolos. Lihat keterangan di bagian hasil.`, 'bad');
          return;
        }
        if (problem.follow && !solvedBefore) askFollow(); else { say(root, 'Semua pemeriksaan lolos.', 'good'); finish(); }
      }
      function askFollow() {
        say(root, 'Semua pemeriksaan lolos. Jawab satu pertanyaan terakhir di bagian soal.', 'good');
        render($('[data-follow]'), html`<h2 class="ask-text">${md(problem.follow.q)}</h2>${choices(problem.follow)}`);
        if (matchMedia('(max-width: 1023px)').matches) tab('text');
        $('[data-follow]').scrollIntoView({ block: 'end' });
        const list = $('[data-follow] .answers');
        list.addEventListener('click', (event) => {
          const button = event.target.closest('[data-pick]');
          if (!button) return;
          const result = pick(problem.follow, list, Number(button.dataset.pick));
          say(root, result.text, result.right ? 'good' : 'bad');
          if (result.right) finish();
        });
      }
      function finish() {
        if (finished) return;
        finished = true;
        recordTry(topic.id, problem.id, problemScore(opened, problem.hints.length), { hints: opened });
        const link = document.createElement('a');
        link.className = 'button is-main'; link.href = `#/${next}`; link.dataset.next = ''; link.textContent = nextLabel;
        const send = $('[data-send]');
        const hadFocus = send === document.activeElement;
        send?.replaceWith(link);
        if (hadFocus) link.focus();
      }

      // ---------- Tes
      function finishSet(list) {
        recordTry(topic.id, EXAM, setScore(list), { exam: exam.index, passed: list.filter((t) => t.passed === t.of).length, of: list.length, tasks: list, seconds: Math.round((Date.now() - exam.start) / 1000) });
        store({ start: 0, task: 0, values: undefined, last: answersOf(topic.id)[key]?.values });
        go(`topik/${topic.id}/hasil`);
      }
      function finishExam(good) {
        const answer = isCode ? { value: editor.value } : { typed: typed(), formulas: calc?.values };
        recordTry(topic.id, EXAM, examScore(good, problem.tests.length), { exam: exam.index, passed: good, of: problem.tests.length, seconds: Math.round((Date.now() - exam.start) / 1000) });
        store({ start: 0, value: undefined, typed: undefined, formulas: undefined, last: answer });
        go(`topik/${topic.id}/hasil`);
      }
      if (exam) {
        const end = exam.start + problem.minutes * 60000;
        const tick = () => {
          const left = Math.max(0, Math.round((end - Date.now()) / 1000));
          $('[data-clock]').textContent = `${Math.floor(left / 60)}.${String(left % 60).padStart(2, '0')}`;
          if (left === 60) say(root, 'Sisa waktu satu menit. Jawaban dikirim otomatis saat waktu habis.', 'hint');
          if (!left) { clearInterval(timer); submit({ late: true }); }
        };
        timer = setInterval(tick, 1000);
        tick();
      }

      box.addEventListener('input', (event) => { if (event.target.matches('[data-input]')) store({ typed: typed() }); });
      box.addEventListener('click', async (event) => {
        const near = (s) => event.target.closest(s);
        let button;
        if ((button = near('[data-task]'))) { store({ task: Number(button.dataset.task) }); showPage(); } else if (near('[data-run]')) run();
        else if (near('[data-send]')) submit();
        else if (near('[data-reset]')) { if (isCode) editor.set(problem.start); else startSheet(); say(root, isCode ? 'Kode dikembalikan ke awal.' : 'Tabel dikembalikan ke awal.'); } else if (near('[data-hint]')) { opened += 1; store({ hints: opened, helpDay: today() }); showHelp(); } else if ((button = near('[data-tab-go]'))) tab(button.dataset.tabGo);
        else if ((button = near('[data-insert]'))) editor.insert(button.dataset.insert);
        else if ((button = near('[data-copy]'))) {
          const lines = [problem.real.cols.map((c) => c.name), ...problem.real.rows.map((r) => problem.real.cols.map((c) => r[c.k]))];
          try { await navigator.clipboard.writeText(lines.map((r) => r.join('\t')).join('\n')); say(root, 'Tabel sudah disalin. Tempel di sel A1.', 'good'); } catch { say(root, 'Browser tidak mengizinkan penyalinan. Pilih seluruh isi tabel, lalu tekan Ctrl + C.', 'bad'); }
        }
      });
      return () => { clearInterval(timer); stop(); editor?.destroy(); };
    },
  };
}

export const testList = (rows) => html`${rows.map(({ test, result, ok, note }) => html`<div class="test">${icon(ok ? 'circle-check' : 'circle-x', ok ? 'good' : 'bad')}<div class="grow"><b>${test.name}</b><span class="secondary">${ok ? 'Lolos' : 'Belum lolos'}</span>
  ${!ok && (test.hidden || test.say ? html`<p>${md(test.hidden ?? test.say)}${note && ` ${note}`}</p>` : result.grid ? html`<p>${note}</p>` : html`<dl><dt>Diminta</dt><dd>${test.call ? `${test.call} menghasilkan ${test.expect}` : typeof test.want === 'string' ? test.want : 'Tabel di soal'}</dd><dt>Hasilmu</dt><dd>${outOf(result) || 'Tidak ada yang ditampilkan'}</dd></dl>`)}</div></div>`)}`;

// Pembuka tes. Setelah dimulai, waktunya tetap berjalan meskipun halaman dimuat ulang.
export async function topicExamPage({ id }) {
  const topic = await loadTopic(id);
  if (!topic) return { redirect: 'belajar' };
  const answers = answersOf(id);
  const index = nextExam(answers, topic.exams.length);
  const problem = topic.exams[index];
  const start = answers._exam?.start;
  if (start && problem.tasks) {
    const at = Math.min(problem.tasks.length - 1, answers._exam.task ?? 0);
    return workPage(topic, { ...problem.tasks[at], id: EXAM, start: problem.tasks[at].start ?? '', minutes: problem.minutes }, { label: problem.name, exam: { index, start, at, tasks: problem.tasks } });
  }
  if (start) return workPage(topic, { ...problem, id: EXAM, start: problem.start ?? '' }, { label: 'Tes topik', exam: { index, start } });
  const count = answers[EXAM]?.tries?.length ?? 0;
  return {
    title: `Tes ${topic.short}`,
    view: learnShell({
      topic, back: `topik/${id}`, label: topic.short, isText: true,
      body: html`<main class="learn-main"><div class="learn-in is-text"><h1 tabindex="-1">Tes topik</h1><p class="lead">${problem.tasks ? `${problem.tasks.length} soal, dikerjakan dengan urutan bebas.` : problem.about ?? (topic.kind === 'code' ? 'Satu soal kode, dengan bentuk seperti tes kerja.' : 'Satu tabel yang belum diperiksa, dan empat pertanyaan.')}</p>
        <ul class="facts"><li><b>${problem.minutes} menit</b>, tanpa petunjuk dan tanpa AI</li><li><b>Nilai ${PASS}</b> berarti lulus topik ini</li><li><b>Dinilai sekali.</b> Percobaan berikutnya menggunakan soal lain</li></ul>
        <p class="secondary">${hasPassed(id) ? `Kamu sudah lulus dengan nilai ${answers[EXAM].best}. Mengulang tes tidak menurunkan nilai.` : count ? `Kamu sudah mengerjakan tes ini ${count} kali. Nilai terbaikmu ${answers[EXAM].best}.` : 'Jika sudah menguasai topik ini, tes dapat langsung dikerjakan tanpa membuka materi.'}</p></div></main>`,
      foot: html`<a class="button is-quiet is-icon" href="#/topik/${id}" aria-label="Kembali">${icon('arrow-left')}</a>${sayBox}<button type="button" class="button is-main" data-begin>Mulai tes${icon('arrow-right')}</button>`,
    }),
    mount(root) {
      root.querySelector('[data-begin]').addEventListener('click', () => { saveAnswer(id, '_exam', { start: Date.now(), task: 0, value: undefined, values: undefined, typed: undefined, formulas: undefined }); showPage(); });
      return startShell(root, topic);
    },
  };
}
