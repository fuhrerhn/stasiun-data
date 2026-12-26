// Mesin Python dan PostgreSQL untuk memeriksa materi topik di laptop, dengan kode yang sama seperti worker di situs.
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';
import { PGlite, types } from '@electric-sql/pglite';
import { runWithTables } from '../../src/core/sql-engine.js';
import { STORE_SCHEMA } from '../../src/lessons/store-database.js';
import { sameText } from '../../src/topics/run-code.js';
import { resultGrid, toSql, withRows } from '../../src/topics/tables.js';

export const hasError = (out) => typeof out === 'string' && /(^|\n)(ERROR|\w*Error):/.test(out);
export async function createEngines() {
  const python = await loadPyodide();
  python.runPython(readFileSync(new URL('../../src/workers/python-harness.py', import.meta.url), 'utf8'));
  const db = await PGlite.create();
  await db.exec(STORE_SCHEMA);
  const pythonRun = (code, setup, tests = []) => JSON.parse(python.globals.get('run_code')(JSON.stringify({ code, setup, tests })));
  const sql = (item, code, test, solution) => runWithTables(db, types, { setup: toSql(withRows(item.tables, test?.data)), sql: code, solution, ordered: Boolean(item.ordered) });

  async function run(item, code, test) {
    if (item.lang === 'sql') {
      const r = await sql(item, code, test);
      return r.error ? `ERROR: ${r.error.text}` : r.empty ? '' : resultGrid(r);
    }
    const r = pythonRun(code, test?.setup ?? item.setup ?? '');
    return [r.text.trimEnd(), r.error ? `${r.error.type}: ${r.error.text}` : ''].filter(Boolean).join('\n');
  }
  // Benar atau tidaknya sebuah jawaban untuk satu tes, sama seperti gradeCode() di situs.
  async function passes(item, code, test) {
    if (item.lang === 'sql') { const r = await sql(item, code, test, item.answer); return Boolean(r.tests?.length) && r.tests.every((t) => t.ok); }
    if (test.call) return pythonRun(code, test.setup ?? '', [[test.name, test.call, test.expect]]).tests[0].ok;
    const out = await run(item, code, test);
    return !hasError(out) && sameText(out, test.want);
  }
  // Nomor kelompok setiap baris di peraga. x.key: ekspresi SQL per tabel. x.by: kolom hasil yang memuat kelompoknya.
  async function marks(lesson, x, out) {
    if (!x.key) return {};
    const labels = [];
    const number = (v) => { if (v === null) return -1; if (!labels.includes(v)) labels.push(v); return labels.indexOf(v); };
    const found = {};
    for (const [name, expression] of Object.entries(x.key)) {
      const r = await sql(lesson, `SELECT (${expression})::text FROM ${name} ORDER BY ctid`);
      if (r.error) throw new Error(`${lesson.id} ${x.chip}: ${r.error.text}`);
      found[name] = r.rows.map(([v]) => number(v));
    }
    const at = x.by === undefined ? -1 : out.cols.indexOf(x.by);
    return { marks: found, ...(at >= 0 ? { outMarks: out.rows.map((r) => (r[at] === null ? -1 : labels.includes(String(r[at])) ? labels.indexOf(String(r[at])) : null)) } : {}) };
  }
  return { run, passes, marks, pythonRun };
}
