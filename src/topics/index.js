// Kurikulum per topik. Topik tanpa isi tetap tercantum, dengan tanda "Belum tersedia".
import CATALOG from './catalog.json' with { type: 'json' };
import { fill } from './fill.js';

const CONTENT = {
  'kerja-data': () => import('./content/work-and-tables.js'),
  'menghitung-di-google-she': () => import('./content/sheet-formulas.js'),
  variable: () => import('./content/variables.js'),
  if: () => import('./content/conditions.js'),
  'list-for': () => import('./content/lists-and-loops.js'),
  dictionary: () => import('./content/dictionary.js'),
  'latihan-variable-dan-if': () => import('./content/practice-conditions.js'),
  'latihan-list-dan-for-loo': () => import('./content/practice-lists.js'),
  'membuat-perintah-sendiri': () => import('./content/functions.js'),
  'string-cleaning-dan-erro': () => import('./content/cleaning-and-errors.js'),
  'membaca-file-csv': () => import('./content/csv-files.js'),
  'proyek-mini-1-laporan-pe': () => import('./content/first-project.js'),
  'bertanya-ke-database-sel': () => import('./content/select-and-where.js'),
  'meringkas-count-sum-grou': () => import('./content/group-by.js'),
  'menggabungkan-tabel-join': () => import('./content/joins.js'),
  'sepuluh-soal-sql-dasar': () => import('./content/sql-practice.js'),
  'tes-gabungan-python-dan': () => import('./content/mixed-test.js'),
  'double-counting-jebakan': () => import('./content/double-counting.js'),
  'query-bertahap-dengan-ct': () => import('./content/ctes.js'),
  'peringkat-row-number-dan': () => import('./content/ranking.js'),
  'membandingkan-baris-lag': () => import('./content/lag-and-running-total.js'),
  'date-functions-dan-pertu': () => import('./content/dates-and-growth.js'),
  'tes-sql-60-menit-dan-pem': () => import('./content/sql-test.js'),
};
// Hasil contoh dan kunci topik ini dihitung oleh tools/build-topic-results.js dengan mesin yang sama seperti di situs.
const RESULTS = {
  'latihan-variable-dan-if': () => import('./content/results/latihan-variable-dan-if.js'),
  'latihan-list-dan-for-loo': () => import('./content/results/latihan-list-dan-for-loo.js'),
  'membuat-perintah-sendiri': () => import('./content/results/membuat-perintah-sendiri.js'),
  'string-cleaning-dan-erro': () => import('./content/results/string-cleaning-dan-erro.js'),
  'membaca-file-csv': () => import('./content/results/membaca-file-csv.js'),
  'proyek-mini-1-laporan-pe': () => import('./content/results/proyek-mini-1-laporan-pe.js'),
  'bertanya-ke-database-sel': () => import('./content/results/bertanya-ke-database-sel.js'),
  'meringkas-count-sum-grou': () => import('./content/results/meringkas-count-sum-grou.js'),
  'menggabungkan-tabel-join': () => import('./content/results/menggabungkan-tabel-join.js'),
  'sepuluh-soal-sql-dasar': () => import('./content/results/sepuluh-soal-sql-dasar.js'),
  'tes-gabungan-python-dan': () => import('./content/results/tes-gabungan-python-dan.js'),
  'double-counting-jebakan': () => import('./content/results/double-counting-jebakan.js'),
  'query-bertahap-dengan-ct': () => import('./content/results/query-bertahap-dengan-ct.js'),
  'peringkat-row-number-dan': () => import('./content/results/peringkat-row-number-dan.js'),
  'membandingkan-baris-lag': () => import('./content/results/membandingkan-baris-lag.js'),
  'date-functions-dan-pertu': () => import('./content/results/date-functions-dan-pertu.js'),
  'tes-sql-60-menit-dan-pem': () => import('./content/results/tes-sql-60-menit-dan-pem.js'),
};
export const STAGES = CATALOG;
export const TOPICS = STAGES.flatMap((stage) => stage.topics.map((topic) => ({ ...topic, stage })));
export const findTopic = (id) => TOPICS.find((topic) => topic.id === id);
export const isReady = (id) => Object.hasOwn(CONTENT, id);
export const READY = TOPICS.filter((topic) => isReady(topic.id));

export async function loadTopic(id, { bare = false } = {}) {
  const topic = findTopic(id);
  if (!topic || !isReady(id)) return null;
  const [content, results] = await Promise.all([CONTENT[id](), bare ? null : RESULTS[id]?.()]);
  return fill({ ...topic, ...content.default }, results?.default);
}
export const hasResults = (id) => Object.hasOwn(RESULTS, id);
