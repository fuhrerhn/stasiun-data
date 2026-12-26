import { loadSteps } from '../../src/lessons/index.js';

// Pencatat hasil sederhana: setiap langkah dicetak sebagai LOLOS atau GAGAL.
export function createChecks(t, name) {
  let failed = 0;
  return {
    async step(label, fn) {
      const began = Date.now();
      try { await fn(); console.log(`LOLOS  ${name}: ${label} (${Date.now() - began} ms)`); } catch (error) {
        failed++;
        console.log(`GAGAL  ${name}: ${label}\n       ${error.message.split('\n').slice(0, 3).join(' ')}`);
        await t.shot(`gagal-${name}-${failed}`).catch(() => {});
      }
    },
    async finish() {
      for (const p of t.problems) { failed++; console.log(`GAGAL  ${name}: ${p}`); }
      await t.close();
      process.exitCode = failed ? 1 : 0;
    },
  };
}
// Alamat sebuah langkah dicari dari id-nya, jadi tes tidak rusak saat urutan materi berubah.
export async function pathOf(sessionId, stepId) {
  const index = (await loadSteps(sessionId)).findIndex((s) => s.id === stepId);
  if (index < 0) throw new Error(`Langkah ${sessionId}/${stepId} tidak ada`);
  return `sesi/${sessionId}/${index + 1}`;
}
export function expect(value, message) { if (!value) throw new Error(message); }
