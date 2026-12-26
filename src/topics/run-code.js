// Menjalankan kode Python dan SQL di halaman topik, menilai jawabannya, dan menjelaskan error dengan kalimat biasa.
import { python, sql } from '../core/runners.js';
import { resultGrid, toSql, withRows } from './tables.js';

const RUNNERS = { python, sql };
export const NAMES = { python: 'Python', sql: 'SQL' };
export const codeReady = (lang) => RUNNERS[lang].isReady;
export const prepareCode = (lang) => { RUNNERS[lang].prepare().catch(() => {}); };

// Hasilnya selalu { out, grid, error, line, slow }. grid hanya ada untuk SQL.
export async function runCode(item, code, test) {
  if (item.lang === 'sql') return readSql(await sql.send({ type: 'topic', setup: toSql(withRows(item.tables, test?.data)), sql: code }));
  // Soal function: hasil pemanggilan pertama ikut ditampilkan.
  const program = test?.call ? `${code}\nprint(repr(${test.call}))` : code;
  const result = await python.send({ type: 'run', code: program, setup: test?.setup ?? item.setup ?? '', tests: [] });
  return readPython(result);
}
function readPython(result) {
  if (result.timeout) return { out: '', slow: true };
  const { error } = result;
  return { out: result.text.trimEnd(), error: error ? `${error.type}: ${error.text}` : '', line: error?.line, checks: result.tests };
}
function readSql(result) {
  if (result.timeout) return { out: '', slow: true };
  if (result.empty) return { out: '', error: '' };
  if (result.error) return { out: '', error: `ERROR: ${result.error.text}`, code: result.error.code, line: result.error.line };
  return { out: '', grid: resultGrid(result), checks: result.tests };
}

const isNumber = (text) => /^-?\d+(\.\d+)?$/.test(text);
// 95 dan 95.0 dianggap sama. Spasi di akhir baris diabaikan.
export function sameText(a, b) {
  const [x, y] = [a, b].map((text) => text.trimEnd().split('\n').map((line) => line.trimEnd()));
  return x.length === y.length && x.every((line, i) => line === y[i] || (isNumber(line) && isNumber(y[i]) && Math.abs(line - y[i]) < 1e-9));
}

export async function gradeCode(item, code, test) {
  if (item.lang === 'sql') {
    const result = readSql(await sql.send({ type: 'topic', setup: toSql(withRows(item.tables, test.data)), sql: code, solution: item.answer, ordered: Boolean(item.ordered) }));
    const wrong = result.checks?.find((c) => !c.ok);
    return { test, result, ok: Boolean(result.checks?.length) && !wrong, note: wrong?.note };
  }
  if (test.call) {
    const result = readPython(await python.send({ type: 'run', code, setup: test.setup ?? '', tests: [[test.name, test.call, test.expect]] }));
    const check = result.checks?.[0];
    return { test, result: result.error || result.slow ? result : { out: check.got ?? check.note ?? '' }, ok: !result.error && !result.slow && check.ok };
  }
  const result = await runCode(item, code, test);
  return { test, result, ok: !result.error && !result.slow && sameText(result.out, test.want) };
}

const REASONS = {
  KeyError: 'Key itu tidak ada di dictionary. Periksa ejaannya, atau gunakan get().',
  NameError: 'Ada nama yang belum dikenal Python. Periksa ejaannya, tanda kutipnya, atau bagian ___ yang belum diisi.',
  SyntaxError: 'Ada tanda yang kurang atau berlebih. Periksa kurung, tanda kutip, titik dua, dan koma.',
  IndentationError: 'Indentasi pada awal baris belum tepat. Isi for, if, dan def harus menjorok 4 spasi.',
  TypeError: 'Jenis datanya tidak cocok, misalnya angka dijumlahkan dengan string, atau argument-nya kurang.',
  AttributeError: 'Data ini tidak memiliki method tersebut. Kemungkinan yang dimaksud adalah function, misalnya len(stok).',
  ValueError: 'Nilainya tidak dapat digunakan di sini, atau banyaknya variable tidak sama dengan isi barisnya.',
  IndexError: 'Nomor urut itu tidak ada di list. Urutannya dimulai dari 0.',
  ZeroDivisionError: 'Ada pembagian dengan nol.',
  FileNotFoundError: 'File itu tidak ditemukan. Periksa nama file dan letaknya.',
};
const SQL_REASONS = {
  42601: 'Susunan query belum tepat. Periksa koma, tanda kurung, urutan perintah, dan bagian ___ yang belum diisi.',
  42703: 'Kolom itu tidak ada di tabel. Periksa ejaannya. Teks harus diapit tanda kutip tunggal, bukan kutip ganda.',
  '42P01': 'Tabel atau alias itu tidak ada. Periksa ejaannya di FROM dan JOIN.',
  42803: 'Kolom yang tidak diringkas harus ditulis di GROUP BY. SUM() dan COUNT() juga tidak dapat digunakan di WHERE.',
  42702: 'Nama kolom itu ada di dua tabel. Tulis alias tabel di depannya, misalnya t.id.',
  '42P20': 'Window function tidak dapat digunakan di WHERE. Hitung di dalam CTE, lalu saring di luarnya.',
  42883: 'Function atau perbandingan itu tidak cocok dengan jenis datanya.',
  '22P02': 'Ada teks yang tidak dapat dibaca sebagai angka atau tanggal.',
  22012: 'Ada pembagian dengan nol. Gunakan NULLIF() pada penyebutnya.',
  21000: 'Subquery ini menghasilkan lebih dari satu baris, padahal yang dibutuhkan hanya satu nilai.',
};
export function explain({ error = '', line, slow, code }, lang = 'python') {
  if (slow) return lang === 'sql' ? 'Query dihentikan karena terlalu lama. Periksa syarat JOIN-nya.' : 'Kode dihentikan karena terlalu lama. Mungkin perulangannya tidak pernah selesai.';
  const reason = lang === 'sql' ? SQL_REASONS[code] : REASONS[error.split(':')[0]];
  return `${line ? `Baris ${line}. ` : ''}${reason ?? 'Baca pesan di atas, lalu periksa baris yang disebut.'}`;
}
