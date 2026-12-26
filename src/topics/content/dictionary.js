// Topik 2.6. Materi, peraga, latihan, dan dua paket tes yang setara.
import { LESSONS, SUMMARY } from './dictionary-lessons.js';
import { EXAMS, PROBLEMS } from './dictionary-problems.js';
import { VISUALS } from './dictionary-visuals.js';

export default { id: 'dictionary', kind: 'code', short: 'Dictionary', lead: 'Simpan data dengan nama, misalnya barang dan jumlahnya.', cover: { rows: [['"pena"', '3', 'on'], ['"buku"', '2']] },
  lessons: LESSONS, visuals: VISUALS, problems: PROBLEMS, exams: EXAMS, summary: SUMMARY.map(([a, b]) => [a, `\`${b}\``]) };
