// Menjalankan semua kunci SQL di PostgreSQL yang sama dengan di aplikasi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compareTables, gradeSql, runSql, sameCell } from '../src/core/sql-engine.js';
import { openStore, stepsOfType } from './helpers.js';

const { db, types } = await openStore();

for (const { step, name } of await stepsOfType('sql')) {
  test(name, async () => {
    const key = await gradeSql(db, types, { sql: step.solution, solution: step.solution, ordered: step.ordered });
    assert.equal(key.error, undefined, key.error?.text);
    assert.ok(key.total > 0, 'kunci tidak menghasilkan baris');
    assert.ok(key.passed, 'kunci tidak lolos pemeriksaannya sendiri');
    const start = await gradeSql(db, types, { sql: step.starter, solution: step.solution, ordered: step.ordered });
    assert.equal(start.passed, false, 'kode awal sudah lolos tes');
    if (process.env.SHOW) console.log(name, JSON.stringify(key.rows));
  });
}

test('pemeriksa membedakan jenis kesalahan', async () => {
  const solution = "SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY COUNT(*) DESC, status";
  const check = (sql, ordered = false) => gradeSql(db, types, { sql, solution, ordered });
  assert.ok((await check('SELECT status, COUNT(*) FROM orders GROUP BY status')).passed);
  assert.match((await check('SELECT status FROM orders GROUP BY status')).tests[0].note, /2 kolom, hasilmu 1/);
  assert.match((await check("SELECT status, COUNT(*) FROM orders WHERE status <> 'shipped' GROUP BY status")).tests[1].note, /4 baris, hasilmu 3/);
  assert.match((await check('SELECT COUNT(*), status FROM orders GROUP BY status')).tests[2].note, /urutan kolomnya tertukar/);
  assert.match((await check('SELECT status, COUNT(*) + 1 FROM orders GROUP BY status')).tests[2].note, /belum sesuai/);
  assert.match((await check('SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status', true)).tests[3].note, /Periksa urutannya/);
  assert.equal((await check('SELECT statu FROM orders')).error.line, 1);
  assert.ok((await check('')).empty || (await check('')).tests.length === 0);
});

test('perubahan data dibatalkan lagi', async () => {
  await runSql(db, types, 'DELETE FROM reviews');
  assert.equal((await runSql(db, types, 'SELECT COUNT(*) FROM reviews')).rows[0][0], '12');
});

test('perbandingan sel', () => {
  assert.ok(sameCell('419.70', 419.7));
  assert.ok(!sameCell('419.70', 419.6));
  assert.ok(sameCell(null, null));
  assert.ok(!sameCell(null, 0));
  const t = (rows) => ({ columns: rows[0].map(() => ({})), rows, total: rows.length });
  assert.equal(compareTables(t([[1], [1], [2]]), t([[1], [2], [2]])).tests.at(-1).ok, false);
});
