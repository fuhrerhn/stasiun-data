// Menjalankan kode Python dan menjelaskan error dengan kalimat biasa.
import { python } from '../core/runners.js';

export const pythonReady = () => python.isReady;
export const preparePython = () => { python.prepare().catch(() => {}); };
export async function runPython(code, setup = '') {
  const result = await python.send({ type: 'run', code, setup, tests: [] });
  if (result.timeout) return { out: '', slow: true };
  const { error } = result;
  return { out: result.text.trimEnd(), error: error ? `${error.type}: ${error.text}` : '', line: error?.line };
}

const REASONS = {
  KeyError: 'Key itu tidak ada di dictionary. Periksa ejaannya, atau gunakan get().',
  NameError: 'Ada nama yang belum dikenal Python. Periksa ejaannya, tanda kutipnya, atau bagian ___ yang belum diisi.',
  SyntaxError: 'Ada tanda yang kurang atau berlebih. Periksa kurung, tanda kutip, titik dua, dan koma.',
  IndentationError: 'Indentasi pada awal baris belum tepat. Isi for dan if harus menjorok 4 spasi.',
  TypeError: 'Jenis datanya tidak cocok, misalnya angka dijumlahkan dengan string.',
  AttributeError: 'Data ini tidak memiliki method tersebut. Kemungkinan yang dimaksud adalah function, misalnya len(stok).',
  ValueError: 'Nilainya tidak dapat digunakan di sini, atau banyaknya variable tidak sama dengan isi barisnya.',
  IndexError: 'Nomor urut itu tidak ada di list. Urutannya dimulai dari 0.',
  ZeroDivisionError: 'Ada pembagian dengan nol.',
};
export function explain({ error = '', line, slow }) {
  if (slow) return 'Kode dihentikan karena terlalu lama. Mungkin perulangannya tidak pernah selesai.';
  return `${line ? `Baris ${line}. ` : ''}${REASONS[error.split(':')[0]] ?? 'Baca pesan di atas, lalu periksa baris yang disebut.'}`;
}
