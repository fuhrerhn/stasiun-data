// Daftar jalur, sesi, dan pemuat materi.
import catalog from './catalog.json' with { type: 'json' };
import { buildGuidedSession } from './guided-session.js';
import { loadGuide } from './practice/index.js';
import { shuffleOptions } from './shuffle-options.js';
import { isScored } from '../core/scoring.js';

export const LANES = {
  py: 'Python dan Pandas',
  sql: 'SQL',
  ml: 'Statistik dan model',
  proyek: 'Proyek',
  umum: 'Karier dan evaluasi',
};
export const TRACKS = catalog.tracks;
export const SESSIONS = catalog.sessions;
export const getTrack = (id) => TRACKS.find((t) => t.id === id);
export const trackSessions = (track) => track.stages.flatMap((stage) => stage.sessions);
// Jalur sebuah sesi: jalur yang sedang dipilih jika memuatnya, atau jalur lain yang memuatnya.
export const trackOf = (sessionId, preferredId) => [getTrack(preferredId), ...TRACKS].find((t) => t && trackSessions(t).includes(sessionId));

// Sesi dengan materi dan soal otomatis. Isinya baru diunduh saat sesi dibuka.
const LESSONS = {
  'm1-s1': () => import('./data-analyst/csv-with-python.js'),
  'm1-s2': () => import('./data-analyst/data-cleaning-with-pandas.js'),
  'm1-s3': () => import('./data-analyst/exploring-a-new-dataset.js'),
  'm2-s1': () => import('./data-analyst/sql-basics-and-joins.js'),
  'm2-s2': () => import('./data-analyst/joins-without-double-counting.js'),
  'm2-s3': () => import('./data-analyst/cte-and-window-functions.js'),
  'm2-s4': () => import('./data-analyst/window-function-practice.js'),
  'm2-s5': () => import('./data-analyst/sql-timed-test.js'),
  'm3-s1': () => import('./data-analyst/olist-data-quality-audit.js'),
  'm3-s2': () => import('./data-analyst/olist-business-analysis.js'),
  'm3-s3': () => import('./data-analyst/olist-kpi-validation.js'),
  'm3-s4': () => import('./data-analyst/late-delivery-and-reviews.js'),
  'm4-s1': () => import('./data-analyst/dashboard-planning.js'),
  'm4-s2': () => import('./data-analyst/operations-dashboard.js'),
  'm4-s3': () => import('./data-analyst/customer-dashboard.js'),
  'm4-s4': () => import('./data-analyst/publishing-the-olist-project.js'),
  'm5-s1': () => import('./data-analyst/cv-repository-and-applications.js'),
  'm5-s3': () => import('./data-analyst/diagnostic-test.js'),
  'm6-s1': () => import('./statistics/probability-and-bayes.js'),
  'm6-s3': () => import('./statistics/base-rate-in-fraud-detection.js'),
};
export const hasLesson = (id) => id in LESSONS;
export const lessonIds = Object.keys(LESSONS);

// Soal lama yang diulang di sesi lain, ditulis 'm2-s3/s1' di folder practice.
async function borrowSteps(references = []) {
  const steps = [];
  for (const reference of references) {
    const [sessionId, stepId] = reference.split('/');
    const step = (await loadSteps(sessionId)).find((s) => s.id === stepId);
    if (!step) throw new Error(`Soal yang dipinjam tidak ada: ${reference}`);
    steps.push({ ...step, id: `ulang-${sessionId}-${stepId}` });
  }
  return steps;
}
async function buildGuide(sessionId) {
  const { practice, ...guide } = await loadGuide(sessionId);
  const borrowed = await borrowSteps(practice?.borrow);
  return { ...guide, practice: { demo: practice?.demo, tasks: [...borrowed, ...(practice?.tasks ?? [])] } };
}

const loaded = new Map();
export async function loadSteps(sessionId) {
  if (!loaded.has(sessionId)) {
    const steps = hasLesson(sessionId)
      ? (await LESSONS[sessionId]()).default
      : buildGuidedSession(SESSIONS[sessionId], catalog.reviews, await buildGuide(sessionId));
    loaded.set(sessionId, steps.map((step) => (step.type === 'quiz' ? shuffleOptions(step, sessionId) : step)));
  }
  return loaded.get(sessionId);
}

export const countScored = (steps) => steps.filter(isScored).length;

// Peta menampilkan paling banyak 18 stasiun. Tahap yang lebih panjang dibagi rata.
export const MAX_STOPS = 18;
export function stageParts(stage) {
  const count = Math.ceil(stage.sessions.length / MAX_STOPS);
  const size = Math.ceil(stage.sessions.length / count);
  return Array.from({ length: count }, (_, i) => stage.sessions.slice(i * size, (i + 1) * size));
}
export const trackParts = (track) => track.stages.flatMap((stage) =>
  stageParts(stage).map((ids, i, all) => ({
    ids, stage: stage.name, label: all.length > 1 ? `${stage.name}, bagian ${i + 1} dari ${all.length}` : stage.name,
  })));
