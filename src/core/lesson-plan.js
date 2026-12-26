// Memperkirakan lama setiap langkah, supaya isi satu hari terlihat jelas sebelum dimulai.
// Angkanya untuk pemula yang membaca pelan dan mencoba contohnya.
const MINUTES = { quiz: 2, python: 11, sql: 9, essay: 9, external: 40 };
const words = (html) => (html ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

export function stepMinutes(step) {
  if (step.type === 'read') {
    const examples = (step.body ?? '').split('data-example=').length - 1;
    return Math.max(1, Math.round(words(step.body) / 110 + words(step.aside) / 160 + examples * 2));
  }
  if (step.type === 'adaptive') return Math.round(step.count * 1.5);
  return step.minutes ?? MINUTES[step.type];
}

export const TYPE_NAMES = { read: 'materi', python: 'soal Python', sql: 'soal SQL', quiz: 'pilihan ganda', adaptive: 'latihan bertingkat', essay: 'uraian', external: 'tugas mandiri' };
export const TYPE_ICONS = { read: 'book-open', python: 'file', sql: 'database', quiz: 'circle-check', adaptive: 'route', essay: 'pencil', external: 'external-link' };

export function lessonPlan(steps) {
  const counts = {};
  steps.forEach((step) => { counts[step.type] = (counts[step.type] ?? 0) + 1; });
  return {
    minutes: steps.reduce((sum, step) => sum + stepMinutes(step), 0),
    summary: Object.keys(TYPE_NAMES).filter((type) => counts[type]).map((type) => `${counts[type]} ${TYPE_NAMES[type]}`).join(', '),
  };
}
