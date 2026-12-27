// Materi satu subtopik dalam tiga langkah: Amati, Praktikkan, Periksa.
import { html, raw, render } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { createEditor } from '../../components/code-editor.js';
import { createCalc } from '../../components/calc.js';
import { createSheet } from '../../components/sheet.js';
import { loadTopic } from '../../topics/index.js';
import { answersOf, recordTry, rememberPlace, saveAnswer } from '../../topics/progress.js';
import { isDone, quizScore } from '../../topics/rules.js';
import { codeReady, explain, NAMES, prepareCode, runCode } from '../../topics/run-code.js';
import { asGrid, isOrdered, sameGrid } from '../../topics/tables.js';
import { choices, current, grid, learnShell, mark, md, outOf, outView, pairs, pick, plainTable, say, sayBox, startShell } from './shared.js';

const STEPS = ['Amati', 'Praktikkan', 'Periksa'];
const STAGES = ['is-see', 'is-try', 'is-check'];

export async function topicLessonPage({ id, lesson: lessonId, step: stepText }) {
  const topic = await loadTopic(id);
  const lesson = topic?.lessons.find((x) => x.id === lessonId);
  if (!lesson) return { redirect: topic ? `topik/${id}` : 'belajar' };
  const step = Math.min(3, Math.max(1, Number(stepText) || 1));
  const answers = answersOf(id);
  const group = topic.lessons.filter((x) => Boolean(x.need) === Boolean(lesson.need));
  const all = topic.lessons.indexOf(lesson);
  const [before, after] = [topic.lessons[all - 1], topic.lessons[all + 1]];
  const base = `topik/${id}/belajar`;
  const back = step > 1 ? `${base}/${lessonId}/${step - 1}` : before ? `${base}/${before.id}/3` : `topik/${id}`;
  const next = step < 3 ? `${base}/${lessonId}/${step + 1}` : after ? `${base}/${after.id}/1` : `topik/${id}/latihan/${topic.problems[0].id}`;
  const label = step === 1 ? lesson.code ? 'Praktikkan kode' : 'Praktikkan' : step === 2 ? 'Periksa pemahaman' : after ? 'Subtopik berikutnya' : 'Mulai latihan';
  // Centang berarti langkahnya sudah dikerjakan, bukan hanya dilewati.
  const worked = [answers[seenKey(lesson)]?.done, answers[taskKey(lesson)]?.done, isDone(answers, lessonId)];
  const stage = [seeStep, tryStep, checkStep][step - 1](topic, lesson, answers);

  return {
    title: lesson.name,
    view: learnShell({
      topic, back: `topik/${id}`, here: lessonId,
      label: `${lesson.need ? 'Wajib dikuasai' : 'Perlu dikenal'}, ${group.indexOf(lesson) + 1} dari ${group.length}`,
      rail: html`<div class="mini-rail" aria-hidden="true">${group.map((g) => html`<i class="${isDone(answers, g.id) ? 'is-done' : ''} ${g === lesson ? 'is-now' : ''}"></i>`)}</div>`,
      body: html`<main class="learn-main"><div class="learn-in"><div class="learn-head"><div><h1 tabindex="-1">${lesson.name}</h1><p class="lead">${md(lesson.core)}</p></div>
        <nav class="steps" aria-label="Langkah">${STEPS.map((name, i) => html`<a href="#/${base}/${lessonId}/${i + 1}" ${current(i + 1 === step, 'step')}>${mark(worked[i] ? 'is-done' : '')}${name}</a>`)}</nav></div>
        <section class="stage ${STAGES[step - 1]} ${stage.kind ?? ''}" data-stage>${stage.view}</section></div></main>`,
      foot: html`<a class="button is-quiet is-icon" href="#/${back}" aria-label="Kembali">${icon('arrow-left')}</a>${sayBox}<a class="button is-main is-waiting" data-next href="#/${next}">${label}${icon('arrow-right')}</a>`,
    }),
    mount(root) {
      rememberPlace(id, `${base}/${lessonId}/${step}`);
      if (topic.kind === 'code') prepareCode(lesson.lang);
      const stop = startShell(root, topic);
      const button = root.querySelector('[data-next]');
      const seen = () => { if (step === 1 && !answersOf(id)[seenKey(lesson)]?.done) { saveAnswer(id, seenKey(lesson), { done: true }); markStep(root, 0); } };
      // Tombol berwarna selalu tindakan berikutnya: jalankan dahulu, kemudian lanjut.
      const clean = stage.mount(root, ({ justRead = false } = {}) => {
        button.classList.remove('is-waiting');
        root.querySelector('.is-run')?.classList.replace('is-main', 'is-quiet');
        if (justRead) button.addEventListener('click', seen); else seen();
      });
      return () => { stop(); clean?.(); };
    },
  };
}

const seenKey = (lesson) => `${lesson.id}-lihat`;
const taskKey = (lesson) => `${lesson.id}-coba`;
function markStep(root, i) {
  const dot = root.querySelectorAll('.steps .station')[i];
  dot.classList.add('is-done');
  render(dot, icon('check'));
}

const meaning = (lesson) => {
  const table = lesson.pic?.table && !lesson.pic.late ? lesson.pic : null;
  return html`<h2>${lesson.meanTitle ?? (lesson.code ? 'Arti setiap bagian' : 'Artinya')}</h2><dl class="${lesson.code ? '' : 'is-words'}">${lesson.mean.map(([term, text]) => html`<div><dt>${lesson.code ? html`<code>${term}</code>` : term}</dt><dd>${md(text)}</dd></div>`)}</dl>${table && plainTable(table.table)}`;
};

// ---------- Langkah 1
function seeStep(topic, lesson) {
  if (lesson.see) return seeTables(lesson);
  if (lesson.calc) return seeCalc(lesson);
  if (topic.kind === 'code') return seePairs(topic.visuals[lesson.id], lesson);
  if (lesson.sheet) return seeSheet(lesson);
  return {
    kind: 'is-reading',
    view: html`<p class="story">${md(lesson.story)}</p><div class="reading-pair"><div class="mean-side">${meaning({ ...lesson, pic: null })}</div>${lesson.pic.table && html`<div>${plainTable(lesson.pic.table, 'is-card')}<p class="note">${md(lesson.pic.note)}</p></div>`}</div>`,
    mount(root, ready) { say(root, 'Baca contohnya, lalu lanjutkan ke latihan singkat.', 'hint'); ready({ justRead: true }); },
  };
}

function seeSheet(lesson) {
  return {
    kind: 'is-sheet',
    view: html`<p class="story">${md(lesson.story)}</p><div class="stage-mid" data-sheet></div><div class="tries"><h2>${lesson.demo.ask}</h2><div class="chips"><button type="button" class="chip" data-demo>${lesson.demo.button}</button></div></div>`,
    mount(root, ready) {
      const sheet = createSheet({ parent: root.querySelector('[data-sheet]'), ...lesson.sheet, tools: false });
      say(root, 'Perkirakan hasilnya, lalu tekan tombolnya.', 'hint');
      root.querySelector('[data-demo]').addEventListener('click', (event) => {
        if (lesson.demo.view) sheet.set(lesson.demo.view);
        if (lesson.demo.sum) sheet.sum();
        event.currentTarget.setAttribute('aria-pressed', 'true');
        say(root, lesson.demo.say, 'hint');
        ready();
      });
    },
  };
}

function seeCalc(lesson) {
  const { calc, demo } = lesson;
  return {
    kind: 'is-sheet',
    view: html`<p class="story">${md(lesson.story)}</p><div class="stage-mid" data-calc></div><div class="tries"><h2>${demo.ask}</h2><div class="chips">${demo.tries.map(([chip], i) => html`<button type="button" class="chip" data-try="${i}" aria-pressed="false">${chip}</button>`)}</div></div>`,
    mount(root, ready) {
      const sheet = createCalc({ parent: root.querySelector('[data-calc]'), ...calc, canType: false });
      say(root, 'Perkirakan hasilnya, lalu tekan tombolnya.', 'hint');
      root.querySelector('.chips').addEventListener('click', (event) => {
        const button = event.target.closest('[data-try]');
        if (!button) return;
        const [, formula, text] = demo.tries[button.dataset.try];
        sheet.set(calc.targets[0].cell, formula);
        root.querySelectorAll('[data-try]').forEach((chip) => chip.setAttribute('aria-pressed', String(chip === button)));
        say(root, text);
        ready();
      });
    },
  };
}

// Tabel asal di kiri, query dan hasilnya di kanan. Baris yang sewarna berasal dari kelompok yang sama.
function seeTables(lesson) {
  const { see } = lesson;
  const sources = see.show.map((name) => lesson.tables.find((t) => t.name === name));
  const most = Math.max(...see.tries.map((x) => x.out.rows?.length ?? 1));
  const draw = (marks = {}) => html`${sources.map((t) => grid(asGrid(t), { name: t.name, marks: marks[t.name] }))}`;
  return {
    kind: sources.length > 1 ? 'is-tables is-stacked' : 'is-tables',
    view: html`<p class="story">${md(lesson.story)}</p><div class="stage-mid" style="--rows:${most}"><div data-source>${draw()}</div><i class="link-rail" aria-hidden="true"></i><div class="see-out" aria-live="polite"><pre data-expr></pre><div data-result></div></div></div>
      <div class="tries"><h2>${see.ask}</h2><div class="chips">${see.tries.map((x, i) => html`<button type="button" class="chip" data-try="${i}" aria-pressed="false">${x.chip}</button>`)}</div></div>`,
    mount(root, ready) {
      const $ = (s) => root.querySelector(s);
      const tried = new Set();
      say(root, 'Pilih salah satu tombol, lalu amati perubahannya.', 'hint');
      $('.chips').addEventListener('click', (event) => {
        const button = event.target.closest('[data-try]');
        if (!button) return;
        const i = Number(button.dataset.try);
        const shown = see.tries[i];
        root.querySelectorAll('[data-try]').forEach((chip, n) => chip.setAttribute('aria-pressed', String(n === i)));
        render($('[data-source]'), draw(shown.marks));
        $('[data-expr]').textContent = shown.sql;
        render($('[data-result]'), typeof shown.out === 'string' ? outView(shown.out) : grid(shown.out, { marks: shown.outMarks }));
        say(root, shown.say);
        tried.add(i);
        if (tried.size >= Math.min(2, see.tries.length)) ready();
        // Gulir hanya jika hasilnya tertutup oleh pilihan yang berada di bawahnya.
        const [box, out] = [$('.tries').getBoundingClientRect(), $('.see-out').getBoundingClientRect()];
        const hidden = out.bottom - box.top;
        if (hidden > 0 && box.top > out.top) $('.learn-main').scrollBy(0, hidden + 8);
      });
    },
  };
}

function seePairs(visual, lesson) {
  const chips = visual.toggle ? visual.toggle.map(([k, v]) => `${k}: ${v}`) : visual.tries.map((t) => t.chip);
  return {
    view: html`<p class="story">${md(lesson.story)}</p><div class="stage-mid"><p class="board-name">${visual.name ?? ''}</p><div data-pairs class="${visual.slots > 3 ? 'is-many' : ''}">${pairs(visual.start, visual.slots, visual.head)}</div><div class="result-line"><code data-expr></code><b data-result></b></div></div>
      <div class="tries"><h2>${visual.ask}</h2><div class="chips">${chips.map((chip, i) => html`<button type="button" class="chip" data-try="${i}" aria-pressed="false">${chip}</button>`)}</div></div>`,
    mount(root, ready) {
      const $ = (s) => root.querySelector(s);
      const tried = new Set();
      let on = [];
      say(root, 'Pilih salah satu tombol, lalu amati perubahannya.', 'hint');
      $('.chips').addEventListener('click', (event) => {
        const button = event.target.closest('[data-try]');
        if (!button) return;
        const i = Number(button.dataset.try);
        let shown;
        if (visual.toggle) {
          on = on.includes(i) ? on.filter((n) => n !== i) : [...on, i];
          const rows = on.map((n) => [...visual.toggle[n], n === i ? 'on' : '']);
          shown = { rows, expr: visual.name, out: `{${rows.map(([k, v]) => `${k.replaceAll('"', "'")}: ${v}`).join(', ')}}`, say: visual.say };
        } else shown = visual.tries[i];
        root.querySelectorAll('[data-try]').forEach((chip, n) => chip.setAttribute('aria-pressed', String(visual.toggle ? on.includes(n) : n === i)));
        render($('[data-pairs]'), pairs(shown.rows, visual.slots, visual.head));
        $('[data-expr]').textContent = shown.expr;
        $('[data-result]').textContent = shown.out || 'Tidak ada yang ditampilkan';
        $('[data-result]').className = /Error/.test(shown.out) ? 'is-error' : '';
        say(root, shown.say);
        tried.add(i);
        if (tried.size >= Math.min(2, chips.length)) ready();
        // Di layar pendek, hasil bisa berada di balik pilihan yang menempel. Gulir hanya jika memang tertutup.
        const hidden = $('.stage-mid').getBoundingClientRect().bottom - $('.tries').getBoundingClientRect().top;
        if (hidden > 0 && $('.tries').getBoundingClientRect().left < $('.stage-mid').getBoundingClientRect().right) $('.learn-main').scrollBy(0, hidden + 8);
      });
    },
  };
}

// ---------- Langkah 2
function tryStep(topic, lesson, answers) {
  if (lesson.code) return tryCode(topic, lesson, answers);
  if (lesson.calc) return tryCalc(topic, lesson, answers);
  return lesson.sheet ? trySheet(topic, lesson, answers) : tryGroup(topic, lesson, answers);
}
const taskLine = (lesson, answers) => html`<div class="task-line" data-task>${mark(answers[taskKey(lesson)]?.done ? 'is-done' : '')}<p><b>${lesson.code ? 'Ubah kode.' : 'Praktikkan.'}</b> ${md(lesson.task)}</p></div>`;
function finishTask(root, topic, lesson) {
  saveAnswer(topic.id, taskKey(lesson), { done: true });
  const dot = root.querySelector('[data-task] .station');
  if (dot) { dot.classList.add('is-done'); render(dot, icon('check')); }
  markStep(root, 1);
}

// Rumus diterima jika hasilnya sama, juga setelah angka di tabel diganti.
function tryCalc(topic, lesson, answers) {
  return {
    kind: 'is-sheet',
    view: html`<div><div data-calc></div>${taskLine(lesson, answers)}<button type="button" class="link-button" data-again>${icon('rotate-ccw')}Ulangi dari awal</button></div><div class="mean-side">${meaning(lesson)}</div>`,
    mount(root, ready) {
      const start = () => {
        const sheet = createCalc({ parent: root.querySelector('[data-calc]'), ...lesson.calc, onChange(cell, state) {
          if (sheet.isRight(cell)) { finishTask(root, topic, lesson); say(root, 'Benar.', 'good'); ready(); return; }
          say(root, state.error ? state.why : state.isFormula ? 'Rumusnya berjalan, tetapi hasilnya belum sesuai dengan yang diminta.' : 'Tulis rumusnya, dimulai dengan tanda =.', 'hint');
        } });
        say(root, 'Tulis rumus, lalu tekan Enter.', 'hint');
      };
      if (answers[taskKey(lesson)]?.done) ready();
      root.querySelector('[data-again]').addEventListener('click', start);
      start();
    },
  };
}

// Tinggi editor dihitung dengan baris panjang yang dilipat.
const tall = (code) => code.split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 46)), 0);

function tryCode(topic, lesson, answers) {
  const isSql = lesson.lang === 'sql';
  const shown = isSql ? (lesson.show ?? lesson.see.show).map((name) => lesson.tables.find((t) => t.name === name)) : [];
  const matches = (out) => (typeof out === 'string' || typeof lesson.want === 'string' ? out === lesson.want : sameGrid(out, lesson.want, isOrdered(lesson.fix)));
  const isStart = (out) => (typeof out === 'string' || typeof lesson.out === 'string' ? out === lesson.out : sameGrid(out, lesson.out, true));
  return {
    kind: isSql ? 'is-sql' : '',
    view: html`<div class="code-side"><div class="code-box"><div data-editor style="--lines:${Math.max(tall(lesson.code), tall(lesson.fix))}"></div><div class="code-result"><div data-out aria-live="polite"><pre><span class="secondary">Menurutmu, apa hasilnya?</span></pre></div></div>
        <div class="code-tools"><button type="button" class="link-button" data-peek>Tampilkan hasil</button><button type="button" class="button is-run is-main" data-run>${icon('play')}<span>Jalankan kode</span></button></div></div>${taskLine(lesson, answers)}</div>
      <div class="mean-side">${shown.map((t) => grid(asGrid(t), { name: t.name }))}${lesson.file && html`<p class="grid-name"><code>${lesson.file.name}</code></p><pre class="expect">${lesson.file.text.trimEnd()}</pre>`}${meaning(lesson)}</div>`,
    mount(root, ready) {
      const $ = (s) => root.querySelector(s);
      const editor = createEditor({ parent: $('[data-editor]'), language: lesson.lang, tables: Object.fromEntries(lesson.tables.map((t) => [t.name, t.cols])), value: lesson.code, label: 'Kode contoh', onRun: () => run() });
      const show = (out) => { render($('[data-out]'), outView(out)); ready(); };
      const isLoaded = () => codeReady(lesson.lang);
      say(root, 'Perkirakan hasilnya, lalu jalankan kode.', 'hint');
      async function run() {
        const button = $('[data-run]');
        if (button.disabled) return;
        const hadFocus = button === document.activeElement;
        button.disabled = true;
        button.lastElementChild.textContent = isLoaded() ? 'Menjalankan' : 'Menyiapkan';
        if (!isLoaded()) say(root, `${NAMES[lesson.lang]} sedang disiapkan. Proses pertama memerlukan beberapa detik.`, 'hint');
        try {
          const result = await runCode(lesson, editor.value);
          if (!button.isConnected) return;
          const out = outOf(result);
          const sameAsStart = isStart(out);
          show(out);
          if (matches(out)) { finishTask(root, topic, lesson); say(root, 'Perubahanmu sudah benar.', 'good'); } else if (result.error || result.slow) say(root, explain(result, lesson.lang), sameAsStart ? 'hint' : 'bad');
          else say(root, sameAsStart ? 'Bandingkan dengan perkiraanmu, lalu kerjakan bagian Ubah kode.' : 'Kode berjalan, tetapi hasilnya belum sesuai dengan yang diminta di bagian Ubah kode.', 'hint');
        } catch (error) { if (button.isConnected) say(root, `${error.message} Kamu juga dapat memilih Tampilkan hasil.`, 'bad'); }
        button.disabled = false;
        if (hadFocus && document.activeElement === document.body) button.focus();
        button.lastElementChild.textContent = 'Jalankan kode';
      }
      $('[data-run]').addEventListener('click', run);
      $('[data-peek]').addEventListener('click', () => { show(lesson.out); say(root, 'Ini hasil dari kode awal.', 'hint'); });
      return () => editor.destroy();
    },
  };
}

// Tabelnya melanjutkan keadaan di langkah Amati. goals bisa lebih dari satu langkah.
function trySheet(topic, lesson, answers) {
  return {
    kind: 'is-sheet',
    view: html`<div><div data-sheet></div>${taskLine(lesson, answers)}<button type="button" class="link-button" data-again>${icon('rotate-ccw')}Ulangi dari awal</button></div><div class="mean-side">${meaning(lesson)}</div>`,
    mount(root, ready) {
      let at;
      const start = () => {
        at = 0;
        const { sheet, demo } = lesson;
        const table = createSheet({ parent: root.querySelector('[data-sheet]'), ...sheet, tools: sheet.tools ?? true, view: demo.view ?? sheet.view, onChange(now, message) {
          if (message) { say(root, message, 'hint'); return; }
          if (at >= lesson.goals.length) return;
          if (!lesson.goals[at](now)) { say(root, 'Belum sesuai dengan yang diminta. Lanjutkan.', 'hint'); return; }
          at += 1;
          if (at < lesson.goals.length) { say(root, 'Langkah pertama benar. Lanjutkan.', 'good'); return; }
          finishTask(root, topic, lesson);
          say(root, 'Benar.', 'good');
          ready();
        } });
        if (demo.sum) table.sum();
        say(root, 'Tabel ini dapat kamu ubah langsung.', 'hint');
      };
      if (answers[taskKey(lesson)]?.done) ready();
      root.querySelector('[data-again]').addEventListener('click', start);
      start();
    },
  };
}

function tryGroup(topic, lesson, answers) {
  const { group } = lesson;
  return {
    kind: 'is-group',
    view: html`<div class="group-box"><h2>${group.ask}</h2>${group.items.map(([text], i) => html`<div class="group-row" data-item="${i}"><p>${text}</p><div class="group-options" role="group" aria-label="${text}">${group.options.map((option, n) => html`<button type="button" aria-pressed="false" data-option="${n}">${option}</button>`)}</div><small></small></div>`)}
      <button type="button" class="button is-run is-main" data-check>${icon('check')}<span>Periksa jawaban</span></button></div>`,
    mount(root, ready) {
      const chosen = {};
      say(root, 'Pilih jawaban untuk setiap baris.', 'hint');
      if (answers[taskKey(lesson)]?.done) ready();
      root.querySelector('.group-box').addEventListener('click', (event) => {
        const button = event.target.closest('[data-option]');
        if (button) {
          const row = button.closest('[data-item]');
          chosen[row.dataset.item] = Number(button.dataset.option);
          row.querySelectorAll('[data-option]').forEach((other) => { other.setAttribute('aria-pressed', String(other === button)); other.className = ''; });
          row.querySelector('small').textContent = '';
          return;
        }
        if (!event.target.closest('[data-check]')) return;
        const left = group.items.filter((_, i) => chosen[i] === undefined).length;
        if (left) { say(root, `Masih ada ${left} baris yang belum dipilih.`, 'hint'); return; }
        const right = group.items.filter(([, wanted, why], i) => {
          const row = root.querySelector(`[data-item="${i}"]`);
          const ok = chosen[i] === wanted;
          row.querySelector('[aria-pressed="true"]').className = ok ? 'is-right' : 'is-wrong';
          row.querySelector('small').textContent = `${ok ? 'Benar.' : 'Belum tepat.'} ${why}`;
          return ok;
        }).length;
        if (right < group.items.length) { say(root, `${right} dari ${group.items.length} benar. Ubah yang belum tepat, lalu periksa lagi.`, 'bad'); return; }
        saveAnswer(topic.id, taskKey(lesson), { done: true });
        markStep(root, 1);
        say(root, 'Semuanya benar.', 'good');
        ready();
      });
    },
  };
}

// ---------- Langkah 3
function checkStep(topic, lesson, answers) {
  return {
    view: html`<div class="ask-box"><h2 class="ask-text">${md(lesson.quiz.q)}</h2>${choices(lesson.quiz)}</div>`,
    mount(root, ready) {
      let tries = 0;
      let solved = false;
      if (isDone(answers, lesson.id)) { say(root, 'Pertanyaan ini sudah pernah kamu jawab dengan benar.', 'good'); ready(); } else say(root, 'Pilih satu jawaban.', 'hint');
      const box = root.querySelector('.answers');
      box.addEventListener('click', (event) => {
        const button = event.target.closest('[data-pick]');
        if (!button) return;
        const { right, text } = pick(lesson.quiz, box, Number(button.dataset.pick));
        say(root, text, right ? 'good' : 'bad');
        if (solved) return;
        tries += 1;
        if (right) {
          solved = true;
          recordTry(topic.id, lesson.id, quizScore(tries));
          markStep(root, 2);
          ready();
        } else if (tries === 1) recordTry(topic.id, lesson.id, null, { pick: Number(button.dataset.pick) });
      });
    },
  };
}
