// Menyusun langkah sesi menurut urutan id, supaya alurnya terbaca dalam satu baris.
// Contoh: arrangeSteps([teori, soal], 'b1 b2 c1'). Id yang hilang atau terlewat langsung ketahuan.
export function arrangeSteps(groups, order) {
  const all = new Map(groups.flat().map((step) => [step.id, step]));
  const ids = order.trim().split(/\s+/);
  const missing = ids.filter((id) => !all.has(id));
  const unused = [...all.keys()].filter((id) => !ids.includes(id));
  if (missing.length || unused.length) throw new Error(`Susunan sesi salah. Tidak ada: ${missing.join(', ') || '-'}. Belum dipakai: ${unused.join(', ') || '-'}.`);
  return ids.map((id) => all.get(id));
}
export const reading = (id, title, body, { aside, links } = {}) => ({ id, type: 'read', title, body, aside, links });
