// Mencari bekal (dasar, istilah, langkah), teori lanjutan, dan soal milik satu sesi.
// Setiap berkas baru diunduh saat sesinya dibuka.
const PRIMERS = [
  [/^m([7-9]|1[0-6])-/, () => import('../primers/statistics-and-ml.js')],
  [/^m(1[7-9]|2[0-8])-/, () => import('../primers/fraud-and-experiments.js')],
  [/^m(29|3\d|40)-/, () => import('../primers/advanced-and-engineering.js')],
  [/^f\d/, () => import('../primers/python-certification.js')],
];
const PRACTICE = [
  [/^m\d+-s7$|^m13-s1$|^m23-s5$/, () => import('./sql-review.js')],
  [/^m[78]-/, () => import('./statistics.js')],
  [/^m(9|1[0-6])-/, () => import('./machine-learning.js')],
  [/^m(1[7-9]|2[0-3])-/, () => import('./fraud-and-risk.js')],
  [/^m2[4-8]-/, () => import('./experiments-and-forecasting.js')],
  [/^m(29|3\d|40)-/, () => import('./advanced-and-engineering.js')],
  [/^f\d/, () => import('./python-certification.js')],
  [/^m\d+-s[1-6]$/, () => import('./business-and-english.js')],
];
async function find(list, id) {
  for (const [pattern, load] of list) {
    const found = pattern.test(id) && (await load()).default[id];
    if (found) return found;
  }
  return undefined;
}
const DEEPER = [[/^m\d+-s[1-6]$/, () => import('../theory/going-deeper.js')]];
export const loadGuide = async (id) => ({
  primer: await find(PRIMERS, id), practice: await find(PRACTICE, id), deeper: await find(DEEPER, id),
});
