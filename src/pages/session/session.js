// Halaman sesi belajar. Satu langkah tampil penuh dalam satu layar:
// materi, soal, atau tugas. Posisi terakhir selalu diingat.
import { html, raw, render } from '../../core/html.js';
import { emptyRow, getRow, state, updateAnswer, updateRow } from '../../core/store.js';
import { isScored, sessionScore, startRetry } from '../../core/scoring.js';
import { today } from '../../core/dates.js';
import { go, showPage } from '../../core/router.js';
import { trackStudyTime } from '../../core/study-timer.js';
import { focus } from '../../core/focus-timer.js';
import { loadSteps, SESSIONS } from '../../lessons/index.js';
import { header } from '../../components/header.js';
import { focusControls, mountFocus } from '../../components/focus-button.js';
import { icon } from '../../components/icons.js';
import { laneColor, textLink } from '../../components/parts.js';
import { confirmDialog, openDialog, toast } from '../../components/overlays.js';
import * as read from './step-read.js';
import * as quiz from './step-quiz.js';
import * as code from './step-code.js';
import * as essay from './step-essay.js';
import * as external from './step-external.js';
import * as adaptive from './step-adaptive.js';

const STEP_TYPES = { read, quiz, python: code, sql: code, essay, external, adaptive };

export async function sessionPage({ id, step: stepParam }, query) {
  const session = SESSIONS[id];
  if (!session) return { redirect: 'materi-lama' };
  const row = getRow(id);
  if (!stepParam) return { redirect: row.status === 'finished' ? `sesi/${id}/rekap` : `sesi/${id}/${row.step + 1}` };

  const steps = await loadSteps(id);
  const index = Number(stepParam) - 1;
  if (!steps[index]) return { redirect: `sesi/${id}/1` };
  const step = steps[index];

  // Mulai percobaan baru jika datang dari tombol "Ulangi soal".
  if (query.get('ulang') && isScored(step)) {
    const old = getRow(id).answers[step.id] ?? {};
    const fresh = startRetry(old, today());
    updateAnswer(id, step.id, fresh);
    if (fresh.solution || fresh.hints) toast('Nilai penuh untuk soal ini terbuka lagi besok, karena bantuannya baru dibuka hari ini.');
    return { redirect: `sesi/${id}/${index + 1}` };
  }
  if (!state.progress[id] || index > row.step) updateRow(id, { ...emptyRow(id), ...getRow(id), step: Math.max(index, row.step) });

  const ctx = createContext(id, steps, index);
  const type = STEP_TYPES[step.type];
  return {
    title: `${step.title}, ${session.title}`,
    view: html`${header('', { inSession: true })}<main class="page is-session">
      ${sessionBar(session, index, steps.length)}${progressStrip(steps, index, getRow(id), session.lane)}
      <div id="step">${type.view(ctx)}</div></main>`,
    mount(root) {
      const stops = [type.mount?.(root.querySelector('#step'), ctx), mountBar(root, id), mountStrip(root, id)];
      return () => stops.forEach((stop) => stop?.());
    },
  };
}

// Alat yang dipakai setiap jenis langkah.
function createContext(id, steps, index) {
  const step = steps[index];
  const answer = () => getRow(id).answers[step.id] ?? {};
  const isLast = index === steps.length - 1;
  const rescore = () => {
    const row = getRow(id);
    if (row.status === 'finished') updateRow(id, { score: sessionScore(steps, row.answers) });
  };
  return {
    sessionId: id, step, steps, index, isLast, answer,
    save: (patch) => updateAnswer(id, step.id, patch),
    // Simpan nilai. Hasil terbaik tidak pernah turun walau soal diulang.
    grade(score, note, patch = {}) {
      const old = answer();
      const better = old.best === undefined || score >= old.best;
      updateAnswer(id, step.id, { ...patch, score, best: better ? score : old.best, bestNote: better ? note : old.bestNote, skipped: false });
      rescore();
    },
    refresh: showPage,
    next() { if (isLast) finishSession(id, steps); else go(`sesi/${id}/${index + 2}`); },
    async skip() {
      const sure = await confirmDialog({
        title: 'Lewati soal ini?', text: 'Nilainya 0 untuk sementara. Kamu bisa mengerjakannya kapan saja.',
        yes: 'Lewati soal', no: 'Tetap di sini',
      });
      if (!sure) return;
      updateAnswer(id, step.id, { skipped: true });
      this.next();
    },
  };
}

// Tombol di bagian bawah setiap langkah.
export function stepActions(ctx, { canNext = true, canSkip = !canNext, extra = '' } = {}) {
  const nextStep = ctx.steps[ctx.index + 1];
  const label = ctx.isLast ? 'Selesaikan sesi' : isScored(nextStep) ? 'Lanjut ke soal' : 'Lanjut';
  return html`<div class="step-actions">
    ${canNext && html`<button type="button" class="button" data-next>${label}${icon(ctx.isLast ? 'check' : 'arrow-right')}</button>`}
    ${extra}
    ${ctx.index > 0 && html`<a class="button is-quiet" href="#/sesi/${ctx.sessionId}/${ctx.index}">${icon('arrow-left')}Sebelumnya</a>`}
    ${canSkip && isScored(ctx.step) && html`<button type="button" class="button is-quiet" data-skip>${ctx.isLast ? 'Lewati dan selesaikan' : 'Lewati soal'}</button>`}
  </div>`;
}
export function mountActions(root, ctx) {
  root.querySelector('[data-next]')?.addEventListener('click', () => ctx.next());
  root.querySelector('[data-skip]')?.addEventListener('click', () => ctx.skip());
}
export const references = (links = [], title = 'Referensi') => links.length > 0
  && html`<h3>${icon('book-open')}${title}</h3>${links.map(([label, url]) => textLink(label, url))}`;

async function finishSession(id, steps) {
  const { answers } = getRow(id);
  const open = steps.map((step, i) => ({ step, i })).filter(({ step }) => isScored(step) && answers[step.id]?.best === undefined);
  if (open.length) {
    const answer = await openDialog({
      title: `${open.length} soal belum dijawab`,
      body: html`<p class="secondary">Soal yang belum dijawab bernilai 0. Kamu bisa mengerjakannya nanti dari halaman Nilai.</p>
        <ul style="margin-top:12px">${open.slice(0, 5).map(({ step, i }) => html`<li>${textLink(step.title, `#/sesi/${id}/${i + 1}`)}</li>`)}</ul>`,
      actions: [{ label: 'Lanjutkan mengerjakan', value: 'back' }, { label: 'Selesaikan sekarang', value: 'finish' }],
      onOpen: (dialog, close) => dialog.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => close('link'))),
    });
    if (answer === 'back') { go(`sesi/${id}/${open[0].i + 1}`); return; }
    if (answer !== 'finish') return;
  }
  const row = getRow(id);
  updateRow(id, { status: 'finished', finished_at: row.finished_at ?? new Date().toISOString(), score: sessionScore(steps, row.answers), step: 0 });
  sessionStorage.setItem('stasiun-baru-selesai', id);
  go(`sesi/${id}/rekap`);
}

// ---------- Baris atas: kembali, jam belajar, dan waktu fokus
function sessionBar(session, index, total) {
  return html`<div class="session-bar">
    <a href="#/materi-lama" aria-label="Kembali ke materi lama">${icon('arrow-left')}<b>${session.title}</b>
      <span class="secondary wide-only">Langkah ${index + 1} dari ${total}</span></a>
    <span class="inline secondary wide-only" id="session-time" hidden>${icon('clock')}<span></span></span>
    ${focusControls()}</div>`;
}

function mountBar(root, id) {
  const clockBox = root.querySelector('#session-time');
  let seconds = getRow(id).seconds ?? 0;
  const showTime = () => {
    // Saat waktu fokus berjalan, hanya satu penunjuk waktu yang tampil.
    clockBox.hidden = Boolean(focus.current) || seconds < 60;
    clockBox.lastElementChild.textContent = `${Math.floor(seconds / 60)} menit di sesi ini`;
  };
  const stopFocus = mountFocus(root, showTime);
  const stopTracking = trackStudyTime(id, (total) => { seconds = total; showTime(); });
  return () => { stopFocus(); stopTracking(); };
}

// ---------- Titik kemajuan. Langkah yang sudah dibuka bisa diklik.
function progressStrip(steps, index, row, lane) {
  const reached = row.status === 'finished' ? steps.length : Math.max(row.step, index);
  const isDone = (step, i) => (isScored(step) ? row.answers[step.id]?.best !== undefined : i < reached || row.answers[step.id]?.done);
  return html`<nav class="progress-strip" style="${laneColor(lane)}" aria-label="Langkah sesi">${steps.map((step, i) => html`
    ${i > 0 && html`<span class="track ${i <= reached ? '' : 'is-ahead'}"></span>`}
    <button type="button" data-step="${i + 1}" title="${step.title}" aria-label="Langkah ${i + 1}: ${step.title}" ${raw(i === index ? 'aria-current="step"' : '')} ${raw(i > reached ? 'disabled' : '')}>
      <span class="station ${isDone(step, i) && i !== index ? 'is-done' : ''} ${i === index ? 'is-current' : ''}">${isDone(step, i) && i !== index && icon('check')}</span></button>`)}</nav>`;
}
function mountStrip(root, id) {
  root.querySelector('.progress-strip').addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (button) go(`sesi/${id}/${button.dataset.step}`);
  });
}
