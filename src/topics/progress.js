// Progres topik disimpan di tabel yang sama dengan progres sesi, dengan id "t-<topik>".
// Progres sesi lama tidak pernah disentuh dari sini.
import { getRow, state, updateAnswer, updateRow } from '../core/store.js';
import { mergeHistory } from '../core/merge.js';
import { EXAM, PASS, topicState } from './rules.js';
import { isReady, READY } from './index.js';

export const rowId = (topicId) => `t-${topicId}`;
export const answersOf = (topicId) => getRow(rowId(topicId)).answers ?? {};
export const stateOf = (topicId) => topicState(answersOf(topicId));
export const saveAnswer = (topicId, id, patch) => updateAnswer(rowId(topicId), id, patch);

// Setiap percobaan dicatat. Nilai terbaik tidak pernah turun.
export function recordTry(topicId, id, score, extra = {}) {
  const old = answersOf(topicId)[id] ?? {};
  const attempt = { at: Date.now(), score, ...extra };
  const best = score === null ? old.best : Math.max(old.best ?? 0, score);
  saveAnswer(topicId, id, { tries: mergeHistory(old.tries, [attempt]), ...(best === undefined ? {} : { best }) });
  if (id === EXAM && score >= PASS) {
    const row = getRow(rowId(topicId));
    updateRow(rowId(topicId), { status: 'finished', score: Math.max(Number(row.score ?? 0), score), finished_at: row.finished_at ?? new Date().toISOString() });
  }
}

export const lastPlace = (topicId) => answersOf(topicId)._last?.value;
export function rememberPlace(topicId, path) { if (lastPlace(topicId) !== path) saveAnswer(topicId, '_last', { value: path }); }

// Topik yang terakhir dibuka dan belum lulus. Kalau belum ada, topik pertama yang tersedia.
export function currentTopic() {
  const opened = READY.filter((t) => state.progress[rowId(t.id)] && stateOf(t.id) !== 'lulus')
    .sort((a, b) => Date.parse(getRow(rowId(b.id)).updated_at ?? 0) - Date.parse(getRow(rowId(a.id)).updated_at ?? 0));
  return opened[0] ?? READY.find((t) => stateOf(t.id) !== 'lulus') ?? null;
}
export const startedTopics = () => READY.filter((t) => state.progress[rowId(t.id)]);
export const hasOldProgress = () => Object.keys(state.progress).some((id) => !id.startsWith('t-'));
export { isReady };
