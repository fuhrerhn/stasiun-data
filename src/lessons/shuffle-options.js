// Mengacak urutan pilihan ganda, supaya jawaban benar tidak berkumpul di satu huruf.
// Acakannya berasal dari id soal, jadi urutannya selalu sama setiap kali dibuka dan
// jawaban yang sudah tersimpan tetap menunjuk pilihan yang benar.
function hash(text) {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function shuffleOptions(question, key) {
  const order = question.options.map((_, i) => i)
    .sort((a, b) => hash(`${key}/${question.id}/${a}`) - hash(`${key}/${question.id}/${b}`));
  return { ...question, options: order.map((i) => question.options[i]), answer: order.indexOf(question.answer) };
}
