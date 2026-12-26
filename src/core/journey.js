// Ringkasan perjalanan belajar yang dihitung dari progres: posisi, nilai, dan soal lemah.
import { getRow, state } from './store.js';
import { average, bestScore, isScored, NEEDS_REVIEW } from './scoring.js';
import { getTrack, loadSteps, SESSIONS, trackParts, trackSessions, LANES } from '../lessons/index.js';

export const isFinished = (id) => state.progress[id]?.status === 'finished';
export const isStarted = (id) => Boolean(state.progress[id]);
export const dateOf = (id) => state.profile.schedule?.sessions?.[id] ?? null;
export const activeTrack = () => getTrack(state.profile.track);
export const rounded = (score) => (score === null || score === undefined ? null : Math.round(score));

export function trackStatus(track) {
  const ids = trackSessions(track);
  const finished = ids.filter(isFinished);
  return {
    ids,
    finished,
    done: finished.length,
    total: ids.length,
    next: ids.find((id) => !isFinished(id)) ?? null,
    average: rounded(average(finished.map((id) => state.progress[id].score).filter((s) => s !== null && s !== undefined).map(Number))),
  };
}

// Data stasiun untuk peta.
export const stopsFor = (ids) => ids.map((id) => {
  const session = SESSIONS[id];
  const [date, start] = dateOf(id) ?? [];
  return {
    id, title: session.title, lane: session.lane, minutes: session.minutes, date, start,
    done: isFinished(id), score: isFinished(id) ? rounded(state.progress[id].score) : null,
  };
});

// Bagian peta yang memuat sesi berikutnya.
export function currentPart(track) {
  const parts = trackParts(track);
  const { next } = trackStatus(track);
  const index = next ? parts.findIndex((p) => p.ids.includes(next)) : parts.length - 1;
  return { parts, index };
}

// Nilai rata-rata tiap kategori. Setiap sesi masuk tepat satu kategori.
export function laneScores(ids) {
  const lanes = Object.keys(LANES).filter((lane) => ids.some((id) => SESSIONS[id].lane === lane));
  return lanes.map((lane) => {
    const own = ids.filter((id) => SESSIONS[id].lane === lane);
    const scores = own.filter(isFinished).map((id) => state.progress[id].score).filter((s) => s !== null && s !== undefined).map(Number);
    return { lane, score: rounded(average(scores)), count: scores.length, first: own.find((id) => !isFinished(id)) };
  });
}

// Keterangan bantuan yang dipakai untuk satu soal.
export function answerNote(step, answer) {
  if (!answer || answer.best === undefined) return 'Dilewati';
  if (step.type === 'essay') return 'Dinilai sendiri';
  return answer.bestNote ?? '';
}

// Soal yang nilainya masih rendah, dari yang paling lemah.
export async function weakQuestions(ids) {
  const lists = await Promise.all(ids.filter(isFinished).map(async (id) => {
    const steps = await loadSteps(id);
    const { answers } = getRow(id);
    return steps.map((step, i) => ({ step, i })).filter(({ step }) => isScored(step))
      .map(({ step, i }) => ({
        sessionId: id, title: step.title, note: answerNote(step, answers[step.id]),
        score: rounded(bestScore(answers[step.id]) ?? 0), href: `#/sesi/${id}/${i + 1}?ulang=1`,
      }));
  }));
  return lists.flat().filter((q) => q.score < NEEDS_REVIEW).sort((a, b) => a.score - b.score);
}
