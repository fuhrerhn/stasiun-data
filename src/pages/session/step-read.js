// Langkah membaca materi.
import { html, raw, render } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { mountExamples } from '../../components/live-example.js';
import { mountActions, references, stepActions } from './session.js';

export function view(ctx) {
  const { step } = ctx;
  const saved = ctx.answer().bookmarked;
  const actions = stepActions(ctx, {
    extra: html`<button type="button" class="button is-quiet bookmark" data-bookmark aria-pressed="${Boolean(saved)}">${icon('bookmark')}${saved ? 'Tersimpan' : 'Simpan untuk dibaca ulang'}</button>`,
  });
  const side = Boolean(step.aside || step.links?.length);
  return html`<div class="reading" ${raw(side ? '' : 'style="grid-template-columns:minmax(0,760px)"')}>
    <article><h1 class="is-small" tabindex="-1">${step.title}</h1><div class="prose">${raw(step.body)}</div>${actions}</article>
    ${side && html`<aside class="side">${step.aside && html`<div class="panel prose">${raw(step.aside)}</div>`}${references(step.links)}</aside>`}
  </div>`;
}

export function mount(root, ctx) {
  mountActions(root, ctx);
  if (!ctx.answer().done) ctx.save({ done: true });
  const button = root.querySelector('[data-bookmark]');
  button.addEventListener('click', () => {
    const saved = !ctx.answer().bookmarked;
    ctx.save({ bookmarked: saved });
    // Hanya tombolnya yang berubah, supaya contoh kode yang sedang dicoba tidak hilang.
    button.setAttribute('aria-pressed', String(saved));
    render(button, html`${icon('bookmark')}${saved ? 'Tersimpan' : 'Simpan untuk dibaca ulang'}`);
  });
  return mountExamples(root);
}
