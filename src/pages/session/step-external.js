// Tugas yang dikerjakan di luar aplikasi, misalnya Tableau atau GitHub.
import { html, raw } from '../../core/html.js';
import { mountActions, references, stepActions } from './session.js';

export function view(ctx) {
  const { step } = ctx;
  const answer = ctx.answer();
  const ticked = answer.tasks ?? [];
  return html`<div class="essay"><div>
      <h1 class="is-small" tabindex="-1">${step.title}</h1><div class="prose">${raw(step.body)}</div>
      ${step.tasks?.length > 0 && html`<div style="margin-top:20px">${step.tasks.map((task, i) => html`<label class="task">
        <input type="checkbox" data-task="${i}" ${raw(ticked.includes(i) ? 'checked' : '')}><span>${raw(task)}</span></label>`)}</div>`}
      ${stepActions(ctx)}</div>
    <aside class="side"><label class="field" style="margin:0"><span>Bukti dan catatan</span>
        <textarea class="textarea" id="proof" placeholder="${step.proof ?? 'Tempel tautan atau tulis hasilnya.'}">${answer.value ?? ''}</textarea></label>
      <p class="muted" style="margin-top:8px">Tersimpan otomatis dan tidak dinilai. Jangan tulis kata sandi atau kunci API di sini.</p>
      ${references(step.links)}</aside></div>`;
}

export function mount(root, ctx) {
  const box = root.querySelector('#proof');
  const readTasks = () => [...root.querySelectorAll('[data-task]:checked')].map((c) => Number(c.dataset.task));
  let timer;
  const save = () => { clearTimeout(timer); ctx.save({ value: box.value, tasks: readTasks(), done: true }); };
  const changed = () => box.value !== (ctx.answer().value ?? '') || readTasks().length !== (ctx.answer().tasks ?? []).length;
  box.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(save, 400); });
  root.querySelectorAll('[data-task]').forEach((c) => c.addEventListener('change', save));
  mountActions(root, ctx);
  return () => { if (changed()) save(); };
}
