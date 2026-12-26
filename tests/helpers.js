import { PGlite, types } from '@electric-sql/pglite';
import { loadSteps, SESSIONS } from '../src/lessons/index.js';
import { STORE_SCHEMA } from '../src/lessons/store-database.js';

export async function openStore() {
  const db = await PGlite.create();
  await db.exec(STORE_SCHEMA);
  return { db, types };
}
// Semua langkah berjenis tertentu dari semua sesi.
// SESI=^m7 npm test hanya memeriksa sesi yang cocok, supaya bisa dijalankan terpisah.
const wanted = new RegExp(process.env.SESI ?? '');
export async function stepsOfType(type) {
  const list = [];
  for (const id of Object.keys(SESSIONS).filter((name) => wanted.test(name))) for (const step of await loadSteps(id)) if (step.type === type && !step.id.startsWith('ulang-')) list.push({ id, step, name: `${id}/${step.id} ${step.title}` });
  return list;
}
