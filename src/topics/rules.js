// Aturan nilai per topik. Semua fungsi murni dan diuji di tests/topics.test.js.
export const PASS = 80;
export const FULL = 100;
const WITH_HINT = 80;
const WITH_ANSWER = 40;
const AFTER_MISTAKE = 60;
export const EXAM = 'tes';

// Soal cek: benar pada pilihan pertama bernilai penuh.
export const quizScore = (tries) => (tries === 1 ? FULL : AFTER_MISTAKE);
export const problemScore = (opened, hints) => (!opened ? FULL : opened > hints ? WITH_ANSWER : WITH_HINT);
export const examScore = (passed, total) => Math.round((passed / total) * 100);

// Tes berisi beberapa soal: setiap soal berbobot sama.
export const setScore = (tasks) => Math.round((tasks.reduce((sum, t) => sum + t.passed / t.of, 0) / tasks.length) * 100);
// Alamat pertama sebuah topik. Topik latihan tidak memiliki materi, dan topik tes hanya memiliki tes.
export const firstPlace = ({ id, lessons, problems }) => (lessons[0] ? `topik/${id}/belajar/${lessons[0].id}/1` : problems[0] ? `topik/${id}/latihan/${problems[0].id}` : `topik/${id}/tes`);

export const parts = (topic) => [...topic.lessons, ...topic.problems];
export const isDone = (answers, id) => typeof answers[id]?.best === 'number';
export const countDone = (answers, list) => list.filter((item) => isDone(answers, item.id)).length;

// Paket tes berikutnya selalu berbeda dari yang terakhir dikerjakan.
export const nextExam = (answers, total) => (answers[EXAM]?.tries?.length ?? 0) % total;

export function topicState(answers) {
  if ((answers[EXAM]?.best ?? 0) >= PASS) return 'lulus';
  return Object.keys(answers).length ? 'berjalan' : 'baru';
}

// Yang pernah salah atau dikerjakan dengan bantuan, sampai berhasil tanpa bantuan.
export function toRepeat(topic, answers) {
  const tried = (item) => (answers[item.id]?.tries?.length ?? 0) > 0;
  const weak = (item) => tried(item) && (answers[item.id].best ?? 0) < FULL;
  return [
    ...topic.lessons.filter(weak).map((x) => ({ name: x.name, why: 'Jawaban pertama belum tepat', to: `topik/${topic.id}/belajar/${x.id}/3` })),
    ...topic.problems.filter((x) => tried(x) && isDone(answers, x.id) && answers[x.id].best < FULL)
      .map((x) => ({ name: x.name, why: answers[x.id].best < WITH_HINT ? 'Dikerjakan dengan pembahasan' : 'Dikerjakan dengan petunjuk', to: `topik/${topic.id}/latihan/${x.id}` })),
  ];
}
