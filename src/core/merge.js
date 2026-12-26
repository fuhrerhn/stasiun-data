// Menggabungkan dua versi progres sesi yang sama, misalnya dari laptop dan ponsel.
// Aturannya: jawaban terbaru dipakai, nilai terbaik tidak pernah hilang.

export function mergeAnswers(a = {}, b = {}) {
  const merged = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const [x, y] = [a[id], b[id]];
    if (!x || !y) { merged[id] = x ?? y; continue; }
    const newest = (y.at ?? 0) >= (x.at ?? 0) ? y : x;
    const scores = [x.best, y.best].filter((s) => typeof s === 'number');
    merged[id] = scores.length ? { ...newest, best: Math.max(...scores) } : newest;
    if (x.tries || y.tries) merged[id] = { ...merged[id], tries: mergeHistory(x.tries, y.tries) };
  }
  return merged;
}

// Riwayat percobaan topik (kolom "tries"). Soal adaptif di materi lama punya "history" sendiri, tanpa waktu,
// jadi tidak digabung di sini. Yang sama hanya ditulis sekali, urut dari yang paling lama.
export const MAX_HISTORY = 30;
export function mergeHistory(a = [], b = []) {
  const byTime = new Map([...a, ...b].map((attempt) => [attempt.at, attempt]));
  return [...byTime.values()].sort((x, y) => x.at - y.at).slice(-MAX_HISTORY);
}

export function mergeDays(a = {}, b = {}) {
  const days = { ...a };
  for (const [day, seconds] of Object.entries(b)) days[day] = Math.max(days[day] ?? 0, seconds);
  return days;
}

// before: catatan sebelum diubah di perangkat ini. Dari situ ketahuan siapa yang mengubahnya.
const NOTES_LIMIT = 19000;
export function mergeNotes(server = '', local = '', before = null) {
  if (server === local || local === before) return server;
  if (server === before || local.includes(server)) return local;
  if (server.includes(local)) return server;
  const both = `${server}\n\n${local}`;
  return both.length > NOTES_LIMIT ? local : both;
}

const time = (row) => Date.parse(row.updated_at ?? 0) || 0;
const highest = (a, b) => (a === null || a === undefined ? b ?? null : b === null || b === undefined ? a : Math.max(Number(a), Number(b)));

export function mergeRow(server, local, notesBefore = null) {
  if (!local) return server;
  const newest = time(local) >= time(server) ? local : server;
  const daily = mergeDays(server.daily_seconds, local.daily_seconds);
  const finished = server.status === 'finished' || local.status === 'finished';
  return {
    ...server,
    ...newest,
    status: finished ? 'finished' : 'active',
    finished_at: server.finished_at ?? local.finished_at ?? null,
    step: finished ? newest.step : Math.max(server.step ?? 0, local.step ?? 0),
    score: highest(server.score, local.score),
    notes: mergeNotes(server.notes, local.notes, notesBefore),
    answers: mergeAnswers(server.answers, local.answers),
    daily_seconds: daily,
    seconds: Object.values(daily).reduce((sum, s) => sum + s, 0),
  };
}

// Menggabungkan pengaturan dan jadwal: hanya bagian yang benar-benar diubah di
// perangkat ini yang dikirim. Sisanya mengikuti server.
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
// Urutan nama di dalam jsonb bisa berubah setelah disimpan, jadi dibandingkan isinya.
const sorted = (value) => (Array.isArray(value) ? value.map(sorted) : isObject(value) ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, sorted(value[k])])) : value);
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
export function mergeChanges(before, server, local) {
  if (same(local, before)) return server;
  if (same(server, before) || !isObject(server) || !isObject(local)) return local;
  const merged = {};
  for (const key of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const value = mergeChanges(isObject(before) ? before[key] : undefined, server[key], local[key]);
    if (value !== undefined) merged[key] = value;
  }
  return merged;
}
