// Nilai: rata-rata, per kategori, riwayat, dan soal yang perlu diulang.
import { html } from '../core/html.js';
import { getRow, state } from '../core/store.js';
import { MAX_CLEAN, MAX_HINT, MAX_SOLUTION } from '../core/scoring.js';
import { capitalize, duration, numberWord, shortDate, toKey } from '../core/dates.js';
import { activeTrack, laneScores, rounded, trackStatus, weakQuestions } from '../core/journey.js';
import { LANES, loadSteps, SESSIONS } from '../lessons/index.js';
import { loadTopic } from '../topics/index.js';
import { answersOf, startedTopics } from '../topics/progress.js';
import { countDone, EXAM, PASS, parts } from '../topics/rules.js';
import { header, tabBar } from '../components/header.js';
import { icon } from '../components/icons.js';
import { gradeRows, pageHead, questionRow, station, textLink } from '../components/parts.js';

async function savedReadings() {
  const lists = await Promise.all(Object.keys(state.progress).filter((id) => SESSIONS[id]).map(async (id) => {
    const { answers } = getRow(id);
    if (!Object.values(answers).some((a) => a.bookmarked)) return [];
    const steps = await loadSteps(id);
    return steps.map((step, i) => ({ step, i })).filter(({ step }) => answers[step.id]?.bookmarked)
      .map(({ step, i }) => textLink(`${step.title}, ${SESSIONS[id].title}`, `#/sesi/${id}/${i + 1}`));
  }));
  return lists.flat();
}

// Nilai per topik: satu baris untuk setiap topik yang sudah dibuka.
async function topicGrades() {
  const topics = await Promise.all(startedTopics().map((t) => loadTopic(t.id)));
  return html`<h2 class="section-title">Topik</h2>${topics.length ? topics.map((topic) => {
    const answers = answersOf(topic.id);
    const all = parts(topic);
    const best = answers[EXAM]?.best;
    const note = `${countDone(answers, all)} dari ${all.length} bagian selesai${best === undefined ? ', belum tes' : `, ${best >= PASS ? 'lulus' : 'belum lulus'}`}`;
    return html`<a class="row is-tall" href="#/topik/${topic.id}/hasil">${icon(best >= PASS ? 'circle-check' : 'route')}<span class="grow">${topic.no} ${topic.short}<br><span class="muted">${note}</span></span><b class="score">${best ?? ''}</b></a>`;
  }) : html`<p class="empty-note">Nilai muncul setelah kamu membuka satu topik dan mengambil tesnya.</p>`}`;
}

export async function gradesPage() {
  if (!state.profile.track) {
    return { title: 'Nilai', view: html`${header('nilai')}${tabBar('nilai')}<main class="page">${pageHead({ title: 'Nilai', about: `Kamu lulus sebuah topik dengan nilai tes minimal ${PASS}.` })}${await topicGrades()}</main>` };
  }
  const track = activeTrack();
  const status = trackStatus(track);
  const [weak, saved] = await Promise.all([weakQuestions(status.finished), savedReadings()]);
  const history = [...status.finished].sort((a, b) => (getRow(b).finished_at ?? '').localeCompare(getRow(a).finished_at ?? ''));
  const lanes = laneScores(status.ids).map((l) => ({ ...l, note: l.score === null ? 'Belum ada nilai' : `${l.count} sesi` }));
  const rules = [['circle-check', 'Benar tanpa bantuan', MAX_CLEAN], ['lightbulb', 'Benar setelah membuka petunjuk', `Maksimal ${MAX_HINT}`],
    ['eye', 'Benar setelah melihat solusi', `Maksimal ${MAX_SOLUTION}`], ['pencil', 'Jawaban uraian', 'Dinilai sendiri']];

  const head = status.done
    ? pageHead({ title: status.average === null ? 'Nilai belajarmu' : `Rata-rata nilai ${status.average}`,
        about: `Dihitung dari ${numberWord(status.done)} sesi yang sudah selesai di jalur ${track.name}.`,
        stats: [[`${status.done} dari ${status.total}`, 'Sesi selesai'], [`${weak.length} soal`, 'Perlu dipelajari kembali']],
        action: weak.length > 0 && html`<a class="button" href="${weak[0].href}">${icon('rotate-ccw')}Ulangi soal terlemah</a>` })
    : pageHead({ title: 'Belum ada nilai', about: 'Nilai pertamamu muncul setelah satu sesi selesai.',
        action: html`<a class="button" href="#/sesi/${status.next}">${icon('play')}${state.progress[status.next] ? 'Lanjutkan sesi' : 'Mulai sesi pertama'}</a>` });

  return {
    title: 'Nilai',
    view: html`${header('nilai')}${tabBar('nilai')}<main class="page"><h1 tabindex="-1" class="is-small page-title">Nilai</h1>${await topicGrades()}<h2 class="section-title">Materi lama</h2>${head}
      <div class="two-columns"><div><h2 class="section-title">Nilai per kategori</h2>${gradeRows(lanes)}
          <h2 class="section-title">Cara nilai dihitung</h2>${rules.map(([name, label, value]) =>
            html`<div class="row">${icon(name)}<span class="grow">${label}</span><span class="secondary">${value}</span></div>`)}
          <p class="muted" style="margin-top:12px">Nilai sesi adalah rata-rata semua soal di dalamnya. Mengulang soal hanya bisa menaikkan nilai.</p></div>
        <div><h2 class="section-title">Riwayat sesi</h2>${history.length ? history.map((id) => {
            const row = getRow(id);
            return html`<a class="row is-tall" href="#/sesi/${id}/rekap">${station('done', SESSIONS[id].lane)}
              <span class="grow">${SESSIONS[id].title}<br><span class="muted">${row.finished_at && `${shortDate(toKey(new Date(row.finished_at)))}, `}${LANES[SESSIONS[id].lane]}</span></span>
              <span class="secondary">${duration(row.seconds)}</span><b class="score">${rounded(row.score)}</b></a>`;
          }) : html`<p class="empty-note">Sesi yang selesai tercatat di sini.</p>`}
          <h2 class="section-title">Perlu dipelajari kembali</h2>${weak.length ? weak.map(questionRow)
            : html`<p class="empty-note">${capitalize(status.done ? 'tidak ada soal yang perlu diulang.' : 'soal yang kamu jawab dengan bantuan dikumpulkan di sini.')}</p>`}
          ${saved.length > 0 && html`<h2 class="section-title">Materi tersimpan</h2>${saved}`}</div></div></main>`,
  };
}
