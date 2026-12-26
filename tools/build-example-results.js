// Menjalankan semua contoh kode di materi dan menyimpan hasilnya.
// Jalankan setiap kali contoh berubah: node tools/build-example-results.js
// Hanya sebagian sesi: SESI=^m17 node tools/build-example-results.js (hasil lain dipertahankan)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PGlite, types } from '@electric-sql/pglite';
import { loadPyodide } from 'pyodide';
import { EXAMPLES } from '../src/lessons/code-example.js';
import { SESSIONS, loadSteps } from '../src/lessons/index.js';
import { STORE_SCHEMA } from '../src/lessons/store-database.js';
import { runSql } from '../src/core/sql-engine.js';

export async function runExamples() {
  const wanted = new RegExp(process.env.SESI ?? '');
  for (const id of Object.keys(SESSIONS).filter((name) => wanted.test(name))) await loadSteps(id);
  const db = await PGlite.create();
  await db.exec(STORE_SCHEMA);
  const python = await loadPyodide();
  await python.loadPackage(['numpy', 'pandas', 'matplotlib', 'scipy', 'statsmodels', 'scikit-learn', 'networkx'], { messageCallback() {} });
  python.runPython(readFileSync(new URL('../src/workers/python-harness.py', import.meta.url), 'utf8'));
  const data = new URL('../public/data/', import.meta.url);
  for (const file of readdirSync(data)) python.FS.writeFile(file, readFileSync(new URL(file, data)));

  const results = {};
  for (const { name, language, code } of EXAMPLES.values()) {
    if (language === 'sql') {
      const r = await runSql(db, types, code);
      results[name] = r.error ? { error: `ERROR: ${r.error.text}` } : { columns: r.columns.map((c) => c.name), numbers: r.columns.map((c) => c.isNumber), rows: r.rows.map((row) => row.map((v) => (v === null ? null : String(v)))) };
    } else {
      const r = JSON.parse(python.globals.get('run_code')(JSON.stringify({ code })));
      results[name] = { ...(r.text && { text: r.text }), ...(r.images[0] && { image: r.images[0] }), ...(r.error && { error: `${r.text}${r.error.type}: ${r.error.text}` }) };
    }
  }
  await db.close();
  return results;
}

if (process.argv[1]?.endsWith('build-example-results.js')) {
  const target = new URL('../src/lessons/example-results.json', import.meta.url);
  const results = await runExamples();
  const kept = process.env.SESI ? JSON.parse(readFileSync(target, 'utf8')) : {};
  writeFileSync(target, `${JSON.stringify({ ...kept, ...results }, null, 1)}\n`);
  for (const [name, r] of Object.entries(results)) {
    console.log(`${r.error ? 'ERROR ' : ''}${name}: ${(r.error ?? (r.columns ? `${r.columns.join('|')} / ${r.rows.slice(0, 6).map((x) => x.join('|')).join(' ; ')}` : `${r.image ? '[grafik] ' : ''}${r.text ?? ''}`)).replace(/\n/g, ' ⏎ ').slice(0, 230)}`);
  }
  process.exit(0);
}
