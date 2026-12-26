// Menjalankan dan memeriksa SQL. Dipakai oleh worker di browser dan oleh tes di laptop.

const MAX_ROWS = 200;
const NUMERIC_TYPES = ['INT2', 'INT4', 'INT8', 'NUMERIC', 'FLOAT4', 'FLOAT8'];

// Tampilkan nilai persis seperti PostgreSQL menulisnya, misalnya 930.00 dan 2018-01-05.
function options(types) {
  const asText = (value) => value;
  return {
    rowMode: 'array',
    parsers: Object.fromEntries(['NUMERIC', 'INT8', 'FLOAT4', 'FLOAT8', 'DATE', 'TIMESTAMP', 'TIMESTAMPTZ', 'TIME', 'INTERVAL', 'JSON', 'JSONB']
      .map((name) => [types[name], asText])),
  };
}

function readError(error, sql) {
  const position = Number(error.position);
  const line = position ? sql.slice(0, position - 1).split('\n').length : null;
  return { text: error.message, hint: error.hint ?? '', code: error.code ?? '', line };
}

// Tanpa keepChanges, semua perubahan dibatalkan lagi supaya data latihan tetap sama.
export async function runSql(db, types, sql, { keepChanges = false } = {}) {
  const wrap = !keepChanges;
  // Query yang hanya berisi komentar dianggap kosong.
  if (!sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/;/g, '').trim()) return { empty: true };
  try {
    if (wrap) await db.exec('BEGIN');
    const results = await db.exec(sql, options(types));
    const last = results.findLast((r) => r.fields?.length) ?? results.at(-1);
    const numeric = NUMERIC_TYPES.map((name) => types[name]);
    return {
      columns: last.fields.map((f) => ({ name: f.name, isNumber: numeric.includes(f.dataTypeID) })),
      rows: last.rows.slice(0, MAX_ROWS),
      total: last.rows.length,
      changed: last.fields.length ? null : (last.affectedRows ?? 0),
    };
  } catch (error) {
    return { error: readError(error, sql) };
  } finally {
    if (wrap) await db.exec('ROLLBACK').catch(() => {});
  }
}

// Soal topik membawa tabelnya sendiri. Tabel itu dibuat di schema sementara, lalu seluruhnya dibatalkan.
export async function runWithTables(db, types, { setup, sql, solution, ordered }) {
  const fresh = async (text) => {
    try {
      await db.exec('BEGIN; DROP SCHEMA IF EXISTS latihan CASCADE; CREATE SCHEMA latihan; SET LOCAL search_path TO latihan;');
      await db.exec(setup);
      return await runSql(db, types, text, { keepChanges: true });
    } finally { await db.exec('ROLLBACK').catch(() => {}); }
  };
  const answer = await fresh(sql);
  if (!solution || answer.error || answer.empty) return { ...answer, tests: [] };
  const expected = await fresh(solution);
  if (expected.error) throw new Error(`Kunci soal bermasalah: ${expected.error.text}`);
  return { ...answer, ...compareTables(answer, expected, ordered) };
}

export async function gradeSql(db, types, { sql, solution, ordered }) {
  const answer = await runSql(db, types, sql);
  if (answer.error || answer.empty) return { ...answer, tests: [], passed: false };
  const expected = await runSql(db, types, solution);
  if (expected.error) throw new Error(`Kunci soal bermasalah: ${expected.error.text}`);
  const { tests, wrongRow } = compareTables(answer, expected, ordered);
  return { ...answer, tests, wrongRow, passed: tests.every((t) => t.ok) };
}

// ---------- Membandingkan dua tabel
const isNumeric = (value) => value !== null && value !== '' && typeof value !== 'boolean' && Number.isFinite(Number(value));

export function sameCell(a, b) {
  if (a === null || b === null) return a === b;
  // Selisih kecil diterima, misalnya 419.7 dan 419.70, atau beda pembulatan.
  if (isNumeric(a) && isNumeric(b)) return Math.abs(Number(a) - Number(b)) < 0.0051;
  return String(a).trim() === String(b).trim();
}
const sameRow = (a, b) => a.length === b.length && a.every((cell, i) => sameCell(cell, b[i]));

export function compareTables(answer, expected, ordered = false) {
  const tests = [];
  const add = (name, ok, note = '') => { tests.push({ name, ok, note: ok ? '' : note }); return ok; };

  const wanted = expected.columns.length;
  if (!add('Jumlah kolom', answer.columns.length === wanted, `Soal meminta ${wanted} kolom, hasilmu ${answer.columns.length} kolom.`)) return { tests };
  const enough = add('Jumlah baris', answer.total === expected.total, `Seharusnya ${expected.total} baris, hasilmu ${answer.total} baris.`);
  if (!enough) return { tests };

  // Cocokkan isi tanpa melihat urutan: setiap baris hanya boleh dipakai sekali.
  const left = [...expected.rows];
  let wrongRow = null;
  answer.rows.forEach((row, i) => {
    const found = left.findIndex((other) => sameRow(row, other));
    if (found >= 0) left.splice(found, 1);
    else wrongRow ??= i;
  });
  const swapped = wrongRow !== null && wanted > 1 && expected.rows.length
    && answer.rows.every((row) => expected.rows.some((other) => sameRow([...row].map(String).sort(), [...other].map(String).sort())));
  if (!add('Isi tabel', wrongRow === null, swapped ? 'Nilainya sudah benar, tetapi urutan kolomnya tertukar.' : `Baris ke-${wrongRow + 1} belum sesuai.`)) return { tests, wrongRow };

  if (ordered) {
    const firstWrong = answer.rows.findIndex((row, i) => !sameRow(row, expected.rows[i]));
    add('Urutan baris', firstWrong < 0, `Isinya sudah benar. Periksa urutannya mulai baris ke-${firstWrong + 1}.`);
    if (firstWrong >= 0) return { tests, wrongRow: firstWrong };
  }
  return { tests, wrongRow: null };
}
