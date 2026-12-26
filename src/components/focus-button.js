// Tombol waktu fokus di halaman sesi, beserta pengaturannya.
import { html, raw, render } from '../core/html.js';
import { countdown } from '../core/dates.js';
import { breakAfter, focus, LIMITS, playBell, PRESETS, readTimerSettings, saveTimerSettings, timerSettings } from '../core/focus-timer.js';
import { icon } from './icons.js';
import { openDialog, toast } from './overlays.js';

export const focusControls = () => html`<div class="focus-controls"><button type="button" class="button is-quiet" id="focus-button"></button>
  <button type="button" class="button is-quiet is-icon" id="focus-settings" aria-label="Atur waktu fokus" title="Atur waktu fokus">${icon('settings')}</button></div>`;

// onChange dipanggil setiap kali waktu mulai, berhenti, atau dijeda.
export function mountFocus(root, onChange) {
  const button = root.querySelector('#focus-button');
  const show = () => {
    const running = focus.current;
    const paused = focus.isPaused();
    render(button, running
      ? html`${icon(focus.isBreak() ? 'coffee' : 'timer')}<span><span class="wide-only">${focus.isBreak() ? 'Istirahat' : 'Fokus'} </span><b>${countdown(focus.secondsLeft())}</b></span>${icon(paused ? 'play' : 'pause')}`
      : html`${icon('timer')}<span><span class="wide-only">Mulai fokus </span>${timerSettings().focus} menit</span>`);
    button.setAttribute('aria-label', running ? (paused ? 'Lanjutkan waktu' : 'Jeda waktu') : `Mulai fokus ${timerSettings().focus} menit`);
    onChange();
  };
  button.addEventListener('click', () => { if (focus.current) focus.togglePause(); else focus.start(); show(); });
  root.querySelector('#focus-settings').addEventListener('click', async () => { await openSettings(); show(); });
  show();

  let asking = false;
  const tick = setInterval(async () => {
    const running = focus.current;
    if (!running || asking) return;
    if (focus.secondsLeft() > 0) { if (!focus.isPaused()) show(); return; }
    asking = true;
    if (timerSettings().sound) playBell();
    if (running.kind === 'focus') await takeBreak(running.finishedRounds + 1);
    else finishBreak(running.finishedRounds);
    show();
    asking = false;
  }, 500);
  return () => clearInterval(tick);
}

let roundsDone = 0;  // Dilanjutkan saat fokus berikutnya dimulai dari dialog.

async function takeBreak(finishedRounds) {
  const kind = breakAfter(finishedRounds, timerSettings());
  const minutes = timerSettings()[kind];
  focus.start(kind, finishedRounds);
  const answer = await openDialog({
    title: `${kind === 'longBreak' ? 'Istirahat panjang' : 'Istirahat'} ${minutes} menit`,
    body: html`<p class="secondary">Fokus ke-${finishedRounds} selesai. Berdiri, minum, atau lihat ke kejauhan. Jawaban terakhirmu sudah tersimpan.</p>
      <p class="big-clock" data-left>${countdown(minutes * 60)}</p>`,
    actions: [{ label: 'Mulai fokus lagi', value: 'focus', icon: 'play' }, { label: 'Selesai', value: 'stop' }],
    onOpen(dialog, close) {
      const timer = setInterval(() => {
        if (!dialog.isConnected) { clearInterval(timer); return; }
        dialog.querySelector('[data-left]').textContent = countdown(focus.secondsLeft());
        if (!focus.secondsLeft()) { clearInterval(timer); close('done'); }
      }, 500);
    },
  });
  if (answer === 'focus') focus.start('focus', finishedRounds);
  else if (answer === 'stop') focus.stop();
  else if (answer === 'done') { if (timerSettings().sound) playBell(); finishBreak(finishedRounds); }
  // Ditutup dengan Escape: istirahat tetap berjalan di tombol waktu.
}

function finishBreak(finishedRounds) {
  roundsDone = finishedRounds;
  focus.stop();
  toast('Istirahat selesai.', { action: { label: 'Mulai fokus lagi', run: () => focus.start('focus', roundsDone) }, seconds: 20 });
}

// ---------- Pengaturan
async function openSettings() {
  let values = timerSettings();
  const running = Boolean(focus.current);
  const field = (name) => {
    const { label, unit, min, max } = LIMITS[name];
    return html`<label class="stepper-row"><span class="grow">${label}</span>
      <span class="stepper"><button type="button" data-step="${name}:-1" aria-label="Kurangi ${label.toLowerCase()}">${icon('minus')}</button>
        <input type="number" inputmode="numeric" name="${name}" min="${min}" max="${max}" value="${values[name]}">
        <button type="button" data-step="${name}:1" aria-label="Tambah ${label.toLowerCase()}">${icon('plus')}</button></span>
      <span class="stepper-unit secondary">${unit}</span></label>`;
  };
  const answer = await openDialog({
    title: 'Atur waktu fokus',
    body: html`<div class="presets" role="group" aria-label="Pilihan cepat">${PRESETS.map((p, i) => html`<button type="button" data-preset="${i}">
        <b>${p.name}</b><span class="muted">${p.focus} dan ${p.break} menit</span></button>`)}</div>
      ${Object.keys(LIMITS).map(field)}
      <label class="stepper-row"><span class="grow">Bunyikan tanda saat waktu habis</span><input type="checkbox" name="sound" ${raw(values.sound ? 'checked' : '')}></label>
      ${running && html`<p class="muted" style="margin-top:12px">Pengaturan baru berlaku mulai waktu berikutnya.</p>`}`,
    actions: running
      ? [{ label: 'Simpan', value: 'save' }, { label: 'Hentikan waktu', value: 'stop' }]
      : [{ label: 'Simpan dan mulai', value: 'start', icon: 'play' }, { label: 'Simpan saja', value: 'save' }],
    onOpen(dialog) {
      const input = (name) => dialog.querySelector(`[name="${name}"]`);
      const read = () => {
        values = readTimerSettings({ ...Object.fromEntries(Object.keys(LIMITS).map((n) => [n, input(n).value])), sound: input('sound').checked });
        dialog.querySelectorAll('[data-preset]').forEach((b) => {
          const p = PRESETS[b.dataset.preset];
          b.setAttribute('aria-pressed', String(Object.keys(LIMITS).every((n) => p[n] === values[n])));
        });
      };
      const fill = (source) => Object.keys(LIMITS).forEach((n) => { input(n).value = source[n]; });
      dialog.addEventListener('click', (event) => {
        const preset = event.target.closest('[data-preset]');
        const step = event.target.closest('[data-step]');
        if (preset) fill(PRESETS[preset.dataset.preset]);
        if (step) {
          const [name, direction] = step.dataset.step.split(':');
          // Lompat 5 menit supaya cepat, kecuali untuk angka kecil.
          const size = name === 'rounds' || values[name] + Number(direction) < 5 ? 1 : 5;
          const next = size === 1 ? values[name] + Number(direction) : (Math[direction > 0 ? 'floor' : 'ceil'](values[name] / 5) + Number(direction)) * 5;
          input(name).value = Math.min(LIMITS[name].max, Math.max(LIMITS[name].min, next));
        }
        if (preset || step) read();
      });
      dialog.addEventListener('input', read);
      dialog.addEventListener('change', () => fill(values));  // Angka di luar batas dibetulkan.
      read();
    },
  });
  if (answer === null) return;
  if (answer === 'stop') { focus.stop(); return; }
  saveTimerSettings(values);
  if (answer === 'start') focus.start();
}
