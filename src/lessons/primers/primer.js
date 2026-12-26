// Bekal singkat untuk sesi yang belum punya soal otomatis: dasar teori, istilah,
// langkah pengerjaan, dan satu soal cek. Dipakai oleh guided-session.js.
//   basics : paragraf HTML, dari yang paling dasar
//   terms  : [istilah, arti]
//   steps  : langkah pengerjaan yang bisa dicentang
//   quiz   : [pertanyaan, pilihan, urutan jawaban benar mulai dari 0, pembahasan]
export const primer = (basics, terms, steps, quiz) => ({
  basics, terms, steps, quiz: { question: quiz[0], options: quiz[1], answer: quiz[2], why: quiz[3] },
});
