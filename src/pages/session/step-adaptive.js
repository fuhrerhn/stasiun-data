// Latihan bertingkat: soal berikutnya mengikuti jawaban sebelumnya.
// Gagasannya dari Moogle Practice (proyek tim STACK 2026), ditulis ulang untuk aplikasi ini.
import { html, raw } from '../../core/html.js';
import { adaptiveScore, LEVELS, nextLevel, pickQuestion } from '../../core/scoring.js';
import { QUESTION_BANKS } from '../../lessons/question-banks.js';
import { icon } from '../../components/icons.js';
import { choiceList, explanation, mountChoices, shortcutNote } from './step-quiz.js';
import { mountActions, references, stepActions } from './session.js';

const START_LEVEL = 2;

function readState(ctx) {
  const answer = ctx.answer();
  const history = answer.history ?? [];
  const bank = QUESTION_BANKS[ctx.step.bank];
  const last = history.at(-1);
  const level = last ? nextLevel(last.level, last.correct) : START_LEVEL;
  const finished = history.length >= ctx.step.count;
  // "reviewing": jawaban terakhir baru dikirim dan pembahasannya masih dibuka.
  const reviewing = Boolean(answer.reviewing && last);
  const question = reviewing ? bank.find((q) => q.id === last.id)
    : finished ? null : pickQuestion(bank, history.map((h) => h.id), level, answer.retry ?? 0);
  return { history, last, level, finished, reviewing, question };
}

const levelBar = (level) => html`<div class="level">${LEVELS.map((name, i) => html`${i > 0 && html`<span class="track is-ahead"></span>`}
    <span class="station ${i + 1 === level ? 'is-current' : ''}" style="--c:var(--rail)"></span>`)}</div>
  <div class="level-names">${LEVELS.map((name, i) => (i + 1 === level ? html`<b>${name}</b>` : html`<span>${name}</span>`))}</div>`;

export function view(ctx) {
  const s = readState(ctx);
  if (!s.question) return summary(ctx, s);
  const shownLevel = s.question.level;
  const upcoming = nextLevel(s.last?.level ?? START_LEVEL, s.last?.correct);
  const twoWrong = s.reviewing && s.history.slice(-2).length === 2 && s.history.slice(-2).every((h) => !h.correct);
  const note = !s.reviewing ? 'Benar menaikkan tingkat, salah menurunkannya.'
    : s.finished ? 'Ini soal terakhir di latihan ini.'
    : upcoming === shownLevel ? 'Soal berikutnya setingkat dengan yang ini.'
    : `Soal berikutnya sedikit lebih ${upcoming > shownLevel ? 'sulit karena jawabanmu benar' : 'mudah karena jawabanmu belum tepat'}.`;
  return html`<div class="question"><div>
      <p class="secondary" style="margin-bottom:4px">${ctx.step.title}, soal ${s.reviewing ? s.history.length : s.history.length + 1} dari ${ctx.step.count}</p>
      <h1 class="is-small" tabindex="-1">${raw(s.question.question)}</h1>
      ${choiceList(s.question, s.reviewing ? s.last.choice : null, s.reviewing)}
      ${s.reviewing && explanation(s.question, s.last.correct)}
      ${twoWrong && html`<div class="notice">${icon('coffee')}<span class="grow"><b>Dua soal terakhir belum tepat.</b> <span class="secondary">Coba baca ulang materinya, atau istirahat lima menit sebelum lanjut.</span></span></div>`}
      ${stepActions(ctx, { canNext: false, canSkip: !s.reviewing, extra: s.reviewing
        ? html`<button type="button" class="button" data-more>${s.finished ? 'Lihat hasil' : 'Soal berikutnya'}${icon('arrow-right')}</button>`
        : html`<button type="button" class="button" data-send disabled>Kirim jawaban</button>` })}</div>
    <aside class="side"><h3>${icon('route')}Tingkat soal</h3><div style="margin-top:16px">${levelBar(shownLevel)}</div>
      <p class="secondary" style="margin-top:12px">${note}</p>${references(ctx.step.links)}${shortcutNote(s.question.options.length)}</aside></div>`;
}

function summary(ctx, { history }) {
  const correct = history.filter((h) => h.correct).length;
  const bank = QUESTION_BANKS[ctx.step.bank];
  return html`<div class="question"><div>
      <h1 class="is-small" tabindex="-1">${correct} dari ${history.length} soal benar</h1>
      <p class="secondary" style="margin:4px 0 16px">Nilai latihan ini ${adaptiveScore(history)}. Soal sulit berbobot lebih besar daripada soal mudah.</p>
      ${history.map((h) => html`<div class="row"><span class="is-bold" style="color:var(--${h.correct ? 'ok' : 'no'})">${icon(h.correct ? 'circle-check' : 'circle-x')}</span>
        <span class="grow">${raw(bank.find((q) => q.id === h.id)?.question ?? '')}</span><span class="muted">${LEVELS[h.level - 1]}</span></div>`)}
      ${stepActions(ctx)}</div>
    <aside class="side">${references(ctx.step.links)}</aside></div>`;
}

export function mount(root, ctx) {
  mountActions(root, ctx);
  const s = readState(ctx);
  if (!s.question) return null;
  const more = () => { ctx.save({ reviewing: false }); ctx.refresh(); };
  root.querySelector('[data-more]')?.addEventListener('click', more);
  return mountChoices(root, {
    count: s.question.options.length,
    sent: s.reviewing,
    onNext: more,
    onSend(choice) {
      const correct = choice === s.question.answer;
      const history = [...s.history, { id: s.question.id, choice, correct, level: s.question.level }];
      ctx.save({ history, reviewing: true });
      if (history.length >= ctx.step.count) {
        const score = adaptiveScore(history);
        ctx.grade(score, score === 100 ? '' : `${history.filter((h) => h.correct).length} dari ${history.length} benar`, { done: true });
      }
      ctx.refresh();
    },
  });
}
