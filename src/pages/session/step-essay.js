// Soal uraian. Pengguna menulis dulu, baru melihat kunci dan menilai diri sendiri.
import { html, raw } from '../../core/html.js';
import { SELF_GRADES } from '../../core/scoring.js';
import { icon } from '../../components/icons.js';
import { mountActions, references, stepActions } from './session.js';

const LABELS = { belum: 'Belum', sebagian: 'Sebagian', tepat: 'Tepat' };

export function view(ctx) {
  const { step } = ctx;
  const answer = ctx.answer();
  return html`<div class="essay"><div>
      <h1 class="is-small" tabindex="-1">${raw(step.question)}</h1>
      ${step.detail && html`<div class="prose" style="margin-bottom:16px">${raw(step.detail)}</div>`}
      <label class="visually-hidden" for="essay">Jawabanmu</label>
      <textarea class="textarea" id="essay" placeholder="Tulis dengan kata-katamu sendiri.">${answer.value ?? ''}</textarea>
      <p class="muted" style="margin-top:8px">Jawaban tersimpan otomatis. Tidak tahu juga boleh ditulis, supaya kamu tahu apa yang perlu diulang.</p>
      ${stepActions(ctx, { canNext: Boolean(answer.done), extra: !answer.opened && html`<button type="button" class="button" data-compare>${icon('eye')}Bandingkan dengan kunci</button>` })}</div>
    <aside class="side">${answer.opened
      ? html`<div class="panel"><h3>Kunci jawaban</h3><p style="margin-top:4px">${raw(step.key)}</p></div>
          <h3 style="margin-top:20px">Seberapa tepat jawabanmu?</h3>
          <p class="secondary">Nilai dengan jujur. Nilai rendah membuat soal ini muncul lagi di daftar ulangan.</p>
          <div class="self-grade">${Object.entries(LABELS).map(([key, label]) =>
            html`<button type="button" class="button ${answer.self === key ? '' : 'is-outline'}" data-grade="${key}" aria-pressed="${answer.self === key}">${label}</button>`)}</div>`
      : html`<div class="panel"><h3>Tuliskan jawaban sebelum membuka kunci</h3><p class="secondary" style="margin-top:4px">Mengingat sendiri sebelum melihat jawaban membuat materi lebih lama menempel.</p></div>`}
      ${references(step.links)}</aside></div>`;
}

export function mount(root, ctx) {
  mountActions(root, ctx);
  const box = root.querySelector('#essay');
  let timer;
  const save = () => { clearTimeout(timer); if (box.value !== (ctx.answer().value ?? '')) ctx.save({ value: box.value }); };
  box.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(save, 400); });
  root.querySelector('[data-compare]')?.addEventListener('click', () => {
    save();
    if (!box.value.trim()) { box.focus(); box.placeholder = 'Tuliskan jawaban terlebih dahulu, meskipun hanya satu kalimat.'; return; }
    ctx.save({ opened: true });
    ctx.refresh();
  });
  root.querySelectorAll('[data-grade]').forEach((button) => button.addEventListener('click', () => {
    save();
    const { grade } = button.dataset;
    ctx.grade(SELF_GRADES[grade], 'Dinilai sendiri', { self: grade, done: true });
    ctx.refresh();
  }));
  return save;
}
