// Soal kode Python dan SQL: teks soal di kiri, editor dan hasil di kanan.
import { html, raw, render } from '../../core/html.js';
import { onSyncChange, state } from '../../core/store.js';
import { MAX_CLEAN, MAX_HINT, MAX_SOLUTION, maxScore } from '../../core/scoring.js';
import { clockOf, today } from '../../core/dates.js';
import * as runners from '../../core/runners.js';
import { TABLES } from '../../lessons/store-database.js';
import { icon } from '../../components/icons.js';
import { confirmDialog, toast } from '../../components/overlays.js';
import { outputStatus, pythonOutput, sqlOutput, testOutput } from '../../components/output-panel.js';
import { mountActions, references, stepActions } from './session.js';

const SYMBOLS = { python: ['(', ')', '[', ']', '=', '"', ':', '_'], sql: ['(', ')', ',', '.', '=', "'", '_', '*'] };
const runnerOf = (step) => runners[step.type];

export function view(ctx) {
  const { step } = ctx;
  const answer = ctx.answer();
  const isSql = step.type === 'sql';
  return html`<div class="mobile-tabs" role="group" aria-label="Bagian soal">${[['text', 'Soal'], ['code', 'Kode'], ['result', 'Hasil']].map(([key, label], i) =>
      html`<button type="button" data-pane="${key}" aria-pressed="${i === 0}">${label}</button>`)}</div>
  <div class="work" data-tab="text">
    <div class="work-text">
      <h1 class="is-small" tabindex="-1">${step.title}</h1><div class="prose">${raw(step.body)}</div>
      ${isSql && step.tables?.length > 0 && html`<h3>${icon('table')}Tabel yang digunakan</h3><div class="table-list">${step.tables.map((name) =>
        html`<div><b>${name}</b> ${TABLES[name].join(', ')}</div>`)}</div>`}
      ${references(step.links)}
      <div class="help" id="help">${helpBox(step, answer)}</div>
      ${stepActions(ctx, { canNext: answer.best !== undefined, extra: html`<button type="button" class="button phone-only" data-pane="code">${icon('code')}Tulis jawaban</button>` })}
    </div>
    <div class="editor">
      <div class="editor-top"><span class="editor-file mono">${icon(isSql ? 'database' : 'file')}${isSql ? 'jawaban.sql' : 'latihan.py'}</span>
        <button type="button" class="editor-tool" data-hint title="Petunjuk">${icon('lightbulb')}<span>Petunjuk</span></button>
        <button type="button" class="editor-tool" data-reset title="Ulangi dari kode awal">${icon('rotate-ccw')}<span>Ulangi</span></button>
        <button type="button" class="editor-tool" data-wide title="Perbesar editor" aria-label="Perbesar editor">${icon('maximize')}</button></div>
      <div class="editor-code"></div>
      <div class="symbol-bar">${SYMBOLS[step.type].map((s) => html`<button type="button" data-symbol="${s}">${s}</button>`)}</div>
      <div class="editor-actions"><button type="button" class="button is-quiet" data-run title="Ctrl+Enter">${icon('play')}Jalankan</button>
        <button type="button" class="button" data-submit title="Ctrl+Shift+Enter">${icon('send')}Kirim jawaban</button>
        <span class="inline muted save-state" style="margin-left:auto" role="status"></span>
        <div id="verdict" role="status"></div></div>
      <div class="loading-bar" hidden></div>
      <div class="output"><div class="output-tabs" role="tablist"><button type="button" role="tab" data-output="result" aria-selected="true">${isSql ? 'Hasil query' : 'Hasil'}</button>
          <button type="button" role="tab" data-output="tests" aria-selected="false">Hasil tes</button><span class="output-status"></span></div>
        <div class="output-body" tabindex="0"><p class="output-note">Tekan Jalankan untuk mencoba kode tanpa dinilai. Tekan Kirim jawaban untuk memeriksanya.</p></div></div>
    </div></div>`;
}

// ---------- Petunjuk dan solusi
function helpBox(step, answer) {
  const opened = answer.hints ?? 0;
  const solved = answer.best !== undefined && answer.done;
  const canSeeSolution = !answer.solution;
  if (!opened && !answer.solution && !solved) return '';
  if (solved && !opened && !answer.solution && !answer.showExample) return html`<button type="button" class="button is-outline" data-example>Lihat contoh jawaban</button>`;
  return html`<div class="panel" style="padding:16px 20px">
    ${opened > 0 && html`<h3><span class="inline grow">${icon('lightbulb')}${step.hints.length > 1 ? `Petunjuk ${opened} dari ${step.hints.length}` : 'Petunjuk'}</span>
        ${!solved && html`<span class="muted">Nilai maksimal ${maxScore(answer)}</span>`}</h3>
      <ul class="help-list secondary">${step.hints.slice(0, opened).map((hint) => html`<li>${raw(hint)}</li>`)}</ul>`}
    ${(answer.solution || answer.showExample) && html`<h3 ${raw(opened ? 'style="margin-top:12px"' : '')}>${solved && !answer.solution ? 'Contoh jawaban' : 'Solusi'}</h3>
      <p class="secondary">${solved ? 'Bandingkan dengan jawabanmu. Cara yang berbeda tetap boleh.' : 'Pahami terlebih dahulu, lalu tulis ulang sendiri di editor.'}</p>
      <pre class="code" style="margin-top:8px;font-size:14px;line-height:22px;padding:12px 16px">${step.solution.trim()}</pre>`}
    ${(opened < step.hints.length || canSeeSolution) && html`<div class="inline" style="margin-top:12px;flex-wrap:wrap">
      ${!solved && opened > 0 && opened < step.hints.length && html`<button type="button" class="button is-outline" data-hint>Petunjuk berikutnya</button>`}
      ${solved && canSeeSolution && !answer.showExample && html`<button type="button" class="button is-outline" data-example>Lihat contoh jawaban</button>`}
      ${!solved && canSeeSolution && html`<button type="button" class="button is-outline" data-solution>Lihat solusi</button>`}</div>`}</div>`;
}

const saveLabel = () => ({
  saving: html`${icon('cloud-upload')}Menyimpan`,
  offline: html`${icon('cloud-off')}Aman di perangkat ini, menunggu koneksi`,
  saved: state.savedAt ? html`${icon('cloud')}Tersimpan pukul ${clockOf(state.savedAt)}` : '',
}[state.sync]);

export function mount(root, ctx) {
  const { step } = ctx;
  const runner = runnerOf(step);
  const isSql = step.type === 'sql';
  const $ = (selector) => root.querySelector(selector);
  const work = $('.work');
  let editor = null;
  let closed = false;
  let last = { run: null, tests: null };
  let shown = 'result';
  let saveTimer;

  // ---------- Simpan otomatis
  const saveCode = () => {
    clearTimeout(saveTimer);
    if (editor && editor.value !== (ctx.answer().value ?? step.starter)) ctx.save({ value: editor.value });
  };
  const stopSync = onSyncChange(() => render($('.save-state'), saveLabel()));

  // ---------- Hasil
  const showOutput = (which = shown) => {
    shown = which;
    root.querySelectorAll('[data-output]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.output === which)));
    if (which === 'tests') render($('.output-body'), html`${testOutput(last.tests)}`);
    else if (last.run) render($('.output-body'), html`${(isSql ? sqlOutput : pythonOutput)(last.run)}`);
  };
  const showPane = (pane) => {
    work.dataset.tab = pane;
    root.querySelectorAll('.mobile-tabs [data-pane]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
  };
  const setBusy = (busy, submitting) => {
    $('.loading-bar').hidden = !busy;
    for (const [selector, label, name, active] of [['[data-run]', 'Jalankan', 'play', !submitting], ['[data-submit]', 'Kirim jawaban', 'send', submitting]]) {
      const button = $(selector);
      button.disabled = busy;
      render(button, busy && active ? html`${icon('loader', 'spin')}${submitting ? 'Memeriksa' : 'Menjalankan'}` : html`${icon(name)}${label}`);
    }
  };
  const showStage = ({ stage }) => {
    if (!stage) return;
    render($('.output-status'), html`<span class="muted">${stage}. Hanya lama saat pertama kali.</span>`);
  };
  const stopStage = runner.onStage(showStage);

  async function execute(submitting) {
    if ($('[data-run]').disabled) return;
    saveCode();
    setBusy(true, submitting);
    render($('#verdict'), '');
    $('.editor').classList.remove('is-solved');
    showPane('result');
    const code = editor.value;
    const request = isSql
      ? { type: submitting ? 'grade' : 'run', sql: code, solution: step.solution, ordered: Boolean(step.ordered) }
      : { type: 'run', code, setup: step.setup ?? '', tests: submitting ? step.tests : [] };
    try {
      const result = await runner.send(request);
      if (closed) return;
      last.run = result;
      if (submitting) last.tests = result;
      showOutput(submitting && !result.error && !result.timeout ? 'tests' : 'result');
      render($('.output-status'), outputStatus(result));
      if (submitting) finishSubmit(result);
    } catch (error) {
      if (closed) return;
      render($('.output-status'), '');
      render($('.output-body'), html`<p class="output-note bad" role="alert">${error.message}</p>`);
    } finally {
      if (!closed) setBusy(false, submitting);
    }
  }

  function finishSubmit(result) {
    const passed = !result.error && !result.timeout && result.tests?.length > 0 && result.tests.every((t) => t.ok);
    if (!passed) { ctx.save({ attempts: (ctx.answer().attempts ?? 0) + 1 }); return; }
    const answer = ctx.answer();
    const score = maxScore(answer);
    const note = { [MAX_CLEAN]: '', [MAX_HINT]: 'Dengan petunjuk', [MAX_SOLUTION]: 'Melihat solusi' }[score];
    const firstTime = answer.best === undefined;
    ctx.grade(score, note, { done: true });
    render($('#verdict'), html`<div class="verdict"><span>Nilai soal ini <b>${score}</b></span>
      <button type="button" class="button" data-next>${ctx.isLast ? 'Selesaikan sesi' : 'Lanjut'}${icon(ctx.isLast ? 'check' : 'arrow-right')}</button></div>`);
    $('.editor').classList.add('is-solved');
    $('#verdict [data-next]').addEventListener('click', () => ctx.next());
    $('#verdict [data-next]').focus({ preventScroll: true });
    showHelp();
    // Tombol Lanjut sudah ada di editor, jadi tombol di kiri cukup untuk kembali.
    $('.step-actions [data-skip], .step-actions [data-next]')?.remove();
    if (firstTime) {
      const here = document.querySelector('.progress-strip [aria-current]')?.nextElementSibling;
      here?.classList.remove('is-ahead');
    }
  }

  // ---------- Bantuan. Batas nilai diberi tahu sebelum dibuka.
  const showHelp = () => { render($('#help'), html`${helpBox(step, ctx.answer())}`); };
  async function openHint() {
    const answer = ctx.answer();
    const opened = answer.hints ?? 0;
    if (opened >= step.hints.length) { showPane('text'); toast('Semua petunjuk sudah terbuka.'); return; }
    const scoreMatters = !answer.done && !opened && !answer.solution;
    if (scoreMatters && !await confirmDialog({
      title: 'Buka petunjuk?', text: `Nilai maksimal soal ini menjadi ${MAX_HINT}.`, yes: 'Buka petunjuk', no: 'Kerjakan tanpa petunjuk' })) return;
    ctx.save({ hints: opened + 1, helpDay: today() });
    showHelp();
    showPane('text');
    $('#help').scrollIntoView({ block: 'nearest' });
  }
  async function openSolution() {
    if (!await confirmDialog({ title: 'Lihat solusi?', text: `Nilai maksimal soal ini menjadi ${MAX_SOLUTION}.`, yes: 'Lihat solusi' })) return;
    ctx.save({ solution: true, helpDay: today() });
    showHelp();
    $('#help').scrollIntoView({ block: 'nearest' });
  }
  function reset() {
    const old = editor.value;
    if (old === step.starter) return;
    editor.set(step.starter);
    toast('Kode dikembalikan ke awal.', { undo: () => editor.set(old) });
  }

  // ---------- Tombol
  root.addEventListener('click', onClick);
  function onClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('run' in d) execute(false);
    else if ('submit' in d) execute(true);
    else if ('hint' in d) openHint();
    else if ('solution' in d) openSolution();
    else if ('example' in d) { ctx.save({ showExample: true }); showHelp(); }
    else if ('reset' in d) reset();
    else if ('wide' in d) toggleWide(button);
    else if (d.symbol) editor.insert(d.symbol);
    else if (d.output) showOutput(d.output);
    else if (d.pane) showPane(d.pane);
    else if (d.line) { showPane('code'); editor.goToLine(Number(d.line)); editor.focus(); }
  }
  function toggleWide(button) {
    const wide = work.style.gridTemplateColumns === '';
    work.style.gridTemplateColumns = wide ? '1fr' : '';
    $('.work-text').hidden = wide;
    button.title = wide ? 'Kecilkan editor' : 'Perbesar editor';
    button.setAttribute('aria-label', button.title);
    render(button, icon(wide ? 'minimize' : 'maximize'));
  }
  mountActions(root, ctx);

  // Editor dimuat terpisah supaya halaman lain tetap ringan.
  import('../../components/code-editor.js').then(({ createEditor }) => {
    if (closed) return;
    editor = createEditor({
      parent: $('.editor-code'), language: step.type, tables: TABLES,
      value: ctx.answer().value ?? step.starter,
      label: `Editor jawaban ${step.title}`,
      onChange() { clearTimeout(saveTimer); saveTimer = setTimeout(saveCode, 500); },
      onRun: () => execute(false),
      onSubmit: () => execute(true),
    });
  });
  runner.prepare().then(() => {
    if (closed || last.run) return;
    render($('.output-status'), html`<span class="muted inline">${icon('circle-check')}${isSql ? 'PostgreSQL siap' : 'Python siap'}</span>`);
  }).catch((error) => { if (!closed && !last.run) render($('.output-status'), html`<span class="bad">${error.message}</span>`); });

  return () => {
    saveCode();
    closed = true;
    stopSync();
    stopStage();
    root.removeEventListener('click', onClick);
    editor?.destroy();
  };
}
