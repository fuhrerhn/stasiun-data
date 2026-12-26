// Rekap setelah sesi selesai: nilai, daftar soal, dan saran berikutnya.
import { html, raw } from '../../core/html.js';
import { getRow, state } from '../../core/store.js';
import { bestScore, isScored, NEEDS_REVIEW } from '../../core/scoring.js';
import { capitalize, duration, numberWord } from '../../core/dates.js';
import { answerNote, laneScores, rounded, stopsFor, trackStatus } from '../../core/journey.js';
import { loadSteps, SESSIONS, trackOf } from '../../lessons/index.js';
import { header, tabBar } from '../../components/header.js';
import { avatar } from '../../components/avatar.js';
import { icon } from '../../components/icons.js';
import { gradeRows, laneColor, pageHead, questionRow, station } from '../../components/parts.js';

export async function recapPage({ id }) {
  const session = SESSIONS[id];
  const row = getRow(id);
  if (!session || row.status !== 'finished') return { redirect: session ? `sesi/${id}` : 'materi-lama' };
  const steps = await loadSteps(id);
  const track = trackOf(id, state.profile.track);
  const status = trackStatus(track);
  const score = rounded(row.score);

  const questions = steps.map((step, i) => ({ step, i })).filter(({ step }) => isScored(step)).map(({ step, i }) => ({
    step, i, title: step.title, score: rounded(bestScore(row.answers[step.id]) ?? 0), note: answerNote(step, row.answers[step.id]),
    href: `#/sesi/${id}/${i + 1}`,
  }));
  const next = status.next;
  const justFinished = sessionStorage.getItem('stasiun-baru-selesai') === id;
  sessionStorage.removeItem('stasiun-baru-selesai');

  const lanes = laneScores(status.ids).map((l) => ({ ...l,
    note: l.lane === session.lane ? 'Nilai baru' : l.score === null ? firstDate(l.first) : 'Tetap' }));

  return {
    title: `Nilai ${session.title}`,
    view: html`${header('nilai', { old: true })}${tabBar('nilai')}<main class="page">
      ${pageHead({
        title: score === null ? `${session.title} selesai` : `Nilai ${session.title}: ${score}`,
        about: summaryText(questions),
        stats: [[duration(row.seconds), 'Lama sesi'], [`${status.done} dari ${status.total}`, 'Sesi selesai']],
        action: next ? html`<a class="button" href="#/sesi/${next}">Sesi berikutnya${icon('arrow-right')}</a>`
          : html`<a class="button" href="#/jalur">Pilih jalur berikutnya${icon('arrow-right')}</a>`,
      })}
      ${walkway(status, id)}
      <div class="two-columns"><div><h2 class="section-title">Nilai per kategori</h2>${gradeRows(lanes)}
          ${suggestions(id, steps, questions)}</div>
        <div><h2 class="section-title">Soal di sesi ini</h2>${questions.map(questionRow)}</div></div></main>`,
    mount: (root) => { if (justFinished) walk(root); },
  };
}

const firstDate = (id) => {
  const [stop] = id ? stopsFor([id]) : [];
  return stop?.date ? `Mulai ${Number(stop.date.slice(8))} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(stop.date.slice(5, 7)) - 1]}` : 'Belum ada nilai';
};

// "Enam soal benar tanpa bantuan, dua dengan petunjuk, dan satu setelah melihat solusi."
function summaryText(questions) {
  const own = questions.filter((q) => q.note === 'Dinilai sendiri').length;
  const auto = questions.filter((q) => q.note !== 'Dinilai sendiri');
  const count = (test) => auto.filter(test).length;
  const parts = [
    [count((q) => q.score === 100), 'benar tanpa bantuan'],
    [count((q) => q.note === 'Dengan petunjuk'), 'dengan petunjuk'],
    [count((q) => q.note === 'Melihat solusi'), 'setelah melihat solusi'],
    [count((q) => q.score < 100 && !['Dengan petunjuk', 'Melihat solusi', 'Dilewati'].includes(q.note)), 'belum sepenuhnya tepat'],
    [count((q) => q.note === 'Dilewati'), 'dilewati'],
    [own, 'dinilai sendiri'],
  ].filter(([n]) => n > 0).map(([n, label], i) => `${numberWord(n)}${i ? '' : ' soal'} ${label}`);
  if (!parts.length) return 'Sesi ini tidak punya soal yang dinilai.';
  const last = parts.pop();
  return `${capitalize(parts.length ? `${parts.join(', ')}${parts.length > 1 ? ',' : ''} dan ${last}` : last)}.`;
}

function suggestions(id, steps, questions) {
  const weak = questions.filter((q) => q.score < 100 && q.step.type !== 'essay' || q.score < NEEDS_REVIEW).sort((a, b) => a.score - b.score);
  if (!weak.length) {
    return html`<h2 class="section-title">Saran berikutnya</h2><p class="empty-note">Tidak ada soal yang perlu diulang dari sesi ini.</p>`;
  }
  const [first] = weak;
  const reading = steps.slice(0, first.i).findLastIndex((s) => s.type === 'read');
  const line = (name, title, text, href, label) => html`<div class="row is-tall">${icon(name)}<span class="grow"><b>${title}</b><br><span class="secondary">${text}</span></span><a class="button is-quiet" href="${href}">${label}</a></div>`;
  return html`<h2 class="section-title">Saran berikutnya</h2>
    ${line('rotate-ccw', first.title, first.note === 'Dilewati' ? 'Belum dijawab.' : first.step.type === 'essay' ? 'Tulis ulang dengan lebih lengkap.' : 'Coba lagi tanpa bantuan.', `#/sesi/${id}/${first.i + 1}?ulang=1`, 'Ulangi soal')}
    ${reading >= 0 && line('book-open', steps[reading].title, `Materi untuk soal ${first.title}.`, `#/sesi/${id}/${reading + 1}`, 'Baca materi')}`;
}

// ---------- Karakter berjalan dari stasiun ini ke stasiun berikutnya
function walkway(status, id) {
  const from = status.ids.indexOf(id);
  const start = Math.max(0, Math.min(from - 2, status.ids.length - 6));
  const shown = status.ids.slice(start, start + 6);
  const position = status.next ? shown.indexOf(status.next) : -1;
  if (position < 0) return '';
  return html`<div class="walkway" style="${laneColor(SESSIONS[id].lane)}" aria-hidden="true">${shown.map((sid, i) => html`
    ${i > 0 && html`<span class="track ${i <= position ? '' : 'is-ahead'}"></span>`}
    ${i === position ? avatar(state.profile.character, 48, true) : html`<span data-stop="${sid === id ? 'from' : ''}">${station(getRow(sid).status === 'finished' ? 'done' : '', SESSIONS[sid].lane)}</span>`}`)}
    <span class="track is-ahead" ${raw(start + 6 >= status.ids.length ? 'hidden' : '')}></span></div>`;
}
function walk(root) {
  const me = root.querySelector('.walkway .avatar');
  const from = root.querySelector('[data-stop="from"]');
  if (!me || !from) return;
  const zoom = Number(document.body.style.zoom) || 1;
  const distance = (from.getBoundingClientRect().left - me.getBoundingClientRect().left) / zoom;
  me.style.transition = 'none';
  me.style.transform = `translateX(${distance}px)`;
  requestAnimationFrame(() => requestAnimationFrame(() => { me.style.transition = ''; me.style.transform = ''; }));
}
