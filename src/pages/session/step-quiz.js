// Soal pilihan ganda. Tampilannya juga dipakai oleh latihan bertingkat.
import { html, raw } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { mountActions, references, stepActions } from './session.js';

const KEYS = 'ABCDEF';

// chosen: pilihan yang ditandai. sent: jawaban sudah dikirim dan dinilai.
export function choiceList(question, chosen, sent) {
  return html`<div class="choices" role="radiogroup" aria-label="Pilihan jawaban">${question.options.map((option, i) => {
    const right = sent && i === question.answer;
    const wrong = sent && i === chosen && i !== question.answer;
    return html`<button type="button" class="choice ${right ? 'is-right' : ''} ${wrong ? 'is-wrong' : ''}" role="radio"
      aria-checked="${!sent && i === chosen}" data-choice="${i}" ${raw(sent ? 'disabled' : '')}>
      <span class="key">${KEYS[i]}</span><span class="grow">${raw(option)}</span>
      ${right && html`<span class="mark is-bold">${icon('circle-check')}${i === chosen ? 'Jawabanmu benar' : 'Jawaban benar'}</span>`}
      ${wrong && html`<span class="mark is-bold">${icon('circle-x')}Jawabanmu</span>`}</button>`;
  })}</div>`;
}

export const explanation = (question, correct) => html`<div class="panel" role="status">
  <h3>${correct ? 'Benar' : 'Belum tepat'}</h3><p class="secondary" style="margin-top:4px">${raw(question.why)}</p></div>`;

export const shortcutNote = (count) => html`<h3 style="margin-top:20px">${icon('keyboard')}Pintasan</h3>
  <p class="secondary" style="margin-top:4px">Tekan A sampai ${KEYS[count - 1]} untuk memilih, lalu Enter untuk mengirim dan melanjutkan.</p>`;

// Pilih dengan klik atau keyboard, kirim dengan tombol atau Enter.
export function mountChoices(root, { count, sent, onSend, onNext }) {
  let chosen = null;
  const send = root.querySelector('[data-send]');
  const choose = (i) => {
    chosen = i;
    root.querySelectorAll('.choice').forEach((c) => c.setAttribute('aria-checked', String(Number(c.dataset.choice) === i)));
    send.disabled = false;
  };
  root.querySelectorAll('.choice').forEach((c) => c.addEventListener('click', () => choose(Number(c.dataset.choice))));
  send?.addEventListener('click', () => { if (chosen !== null) onSend(chosen); });
  const onKey = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    const letter = KEYS.indexOf(event.key.toUpperCase());
    if (!sent && event.key.length === 1 && letter >= 0 && letter < count) { choose(letter); return; }
    if (event.key !== 'Enter' || event.target.closest?.('a, button:not(.choice)')) return;
    event.preventDefault();
    if (sent) onNext(); else if (chosen !== null) onSend(chosen);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

export function view(ctx) {
  const { step } = ctx;
  const answer = ctx.answer();
  const sent = answer.value !== undefined;
  const lesson = ctx.steps.slice(0, ctx.index).findLastIndex((s) => s.type === 'read');
  return html`<div class="question"><div>
      <h1 class="is-small" tabindex="-1">${raw(step.question)}</h1>
      ${choiceList(step, answer.value, sent)}
      ${sent && explanation(step, answer.value === step.answer)}
      ${stepActions(ctx, { canNext: sent, extra: !sent && html`<button type="button" class="button" data-send disabled>Kirim jawaban</button>` })}</div>
    <aside class="side">${lesson >= 0 && references([[ctx.steps[lesson].title, `#/sesi/${ctx.sessionId}/${lesson + 1}`]], 'Materi terkait')}
      ${references(step.links)}${shortcutNote(step.options.length)}</aside></div>`;
}

export function mount(root, ctx) {
  mountActions(root, ctx);
  const { step } = ctx;
  return mountChoices(root, {
    count: step.options.length,
    sent: ctx.answer().value !== undefined,
    onNext: () => ctx.next(),
    onSend(choice) {
      const correct = choice === step.answer;
      ctx.grade(correct ? 100 : 0, correct ? '' : 'Belum tepat', { value: choice, done: true });
      ctx.refresh();
    },
  });
}
