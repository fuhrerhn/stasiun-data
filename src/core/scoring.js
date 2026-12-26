// Aturan nilai. Semua fungsi di sini murni: masukan sama selalu memberi hasil sama,
// jadi mudah diuji di tests/scoring.test.js.

export const MAX_CLEAN = 100;    // benar tanpa bantuan
export const MAX_HINT = 80;      // benar setelah membuka petunjuk
export const MAX_SOLUTION = 40;  // benar setelah melihat solusi
export const NEEDS_REVIEW = 60;  // di bawah ini masuk daftar "Perlu dipelajari kembali"

export const SELF_GRADES = { belum: 0, sebagian: 50, tepat: 100 };
export const SCORED_TYPES = ['quiz', 'python', 'sql', 'essay', 'adaptive'];
export const isScored = (step) => SCORED_TYPES.includes(step.type);

// Nilai tertinggi yang masih bisa dicapai pada percobaan ini.
export function maxScore(answer = {}) {
  if (answer.solution) return MAX_SOLUTION;
  if (answer.hints) return MAX_HINT;
  return MAX_CLEAN;
}

// Nilai sebuah soal adalah hasil terbaik dari semua percobaan.
export const bestScore = (answer) => (answer?.best ?? null);

export function average(numbers) {
  if (!numbers.length) return null;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

// Nilai sesi: rata-rata semua soal. Soal yang dilewati bernilai 0.
export function sessionScore(steps, answers) {
  const scores = steps.filter(isScored).map((step) => bestScore(answers[step.id]) ?? 0);
  const result = average(scores);
  return result === null ? null : Math.round(result * 100) / 100;
}

// Soal pilihan ganda menyesuaikan kemampuan: benar naik satu tingkat, salah turun satu.
export const LEVELS = ['Mudah', 'Sedang', 'Sulit'];
export const nextLevel = (level, wasCorrect) => Math.min(3, Math.max(1, level + (wasCorrect ? 1 : -1)));

// Pilih soal yang belum dipakai dengan tingkat terdekat. "seed" membuat urutannya
// tetap untuk percobaan yang sama, tetapi berbeda pada percobaan berikutnya.
export function pickQuestion(bank, usedIds, level, seed = 0) {
  const free = bank.filter((q) => !usedIds.includes(q.id));
  if (!free.length) return null;
  const nearest = Math.min(...free.map((q) => Math.abs(q.level - level)));
  const pool = free.filter((q) => Math.abs(q.level - level) === nearest);
  return pool[(seed + usedIds.length) % pool.length];
}

// Soal sulit berbobot lebih besar, jadi benar di tingkat sulit lebih berharga.
export function adaptiveScore(history) {
  const total = history.reduce((sum, h) => sum + h.level, 0);
  const earned = history.reduce((sum, h) => sum + (h.correct ? h.level : 0), 0);
  return total ? Math.round((earned / total) * 100) : 0;
}

// Bantuan yang dibuka hari ini masih membatasi nilai. Besok batasnya hilang,
// supaya mengulang soal tidak sekadar menyalin solusi yang baru dibaca.
export function startRetry(answer, today) {
  const sameDay = answer?.helpDay === today;
  return {
    ...answer,
    value: undefined,
    done: false,
    skipped: false,
    history: undefined,
    hints: sameDay ? answer.hints : 0,
    solution: sameDay ? answer.solution : false,
    retry: (answer?.retry ?? 0) + 1,
  };
}
