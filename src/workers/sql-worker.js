// PostgreSQL asli yang berjalan di browser (PGlite).
import { PGlite, types } from '@electric-sql/pglite';
import { STORE_SCHEMA } from '../lessons/store-database.js';
import { gradeSql, runSql, runWithTables } from '../core/sql-engine.js';

let ready = null;
async function start() {
  const db = await PGlite.create();
  await db.exec(STORE_SCHEMA);
  return db;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'reset') { const old = await ready; ready = null; await old?.close(); }
    ready ??= start();
    const db = await ready;
    if (data.type === 'prepare' || data.type === 'reset') { self.postMessage({ id: data.id, result: true }); return; }
    self.postMessage({ id: data.id, started: true });
    const began = performance.now();
    const result = data.type === 'grade'
      ? await gradeSql(db, types, data)
      : data.type === 'topic' ? await runWithTables(db, types, data)
      : await runSql(db, types, data.sql, { keepChanges: data.keepChanges });
    self.postMessage({ id: data.id, result: { ...result, ms: performance.now() - began } });
  } catch (error) {
    ready = null;
    self.postMessage({ id: data.id, failure: error?.message ?? String(error) });
  }
};
