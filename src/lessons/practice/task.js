// Pembuat soal kode untuk sesi mandiri. Kode awal, persiapan, dan kunci disusun
// dari bagian yang sama, supaya nama fungsi di ketiganya tidak pernah berbeda.
//   signature : 'dot(a, b)'            sample : contoh panggilan yang dicetak di kode awal
//   tests     : [nama, panggilan, hasil yang diharapkan]
//   top       : impor atau data yang ditulis di atas fungsi
import { example } from '../code-example.js';

const indent = (code) => code.trim().split('\n').map((line) => (line ? `    ${line}` : '')).join('\n');

export function task(id, title, body, signature, sample, tests, hints, answer, { top = '' } = {}) {
  const head = top ? `${top.trim()}\n\n\n` : '';
  return {
    id, type: 'python', title, tests, hints,
    body: body.startsWith('<') ? body : `<p>${body}</p>`,
    setup: top ? `${top.trim()}\n` : undefined,
    starter: `${head}def ${signature}:\n    # Tulis kodemu di sini\n    return None\n\n\nprint(${sample})\n`,
    solution: `${head}def ${signature}:\n${indent(answer)}\n`,
  };
}

export const sqlTask = (id, title, body, tables, starter, hints, solution, ordered = true) =>
  ({ id, type: 'sql', title, body: `<p>${body}</p>`, tables, ordered, starter: `${starter.trim()}\n`, hints, solution: `${solution.trim()}\n` });

// Contoh yang bisa dijalankan, disertai cara membaca hasilnya.
export const demo = (name, code, reading, language = 'python') => `${example(name, language, code)}<p>${reading}</p>`;

// Soal dengan kode awal bebas, misalnya untuk menulis class.
export const codeTask = (id, title, body, starter, tests, hints, solution) =>
  ({ id, type: 'python', title, tests, hints, body: body.startsWith('<') ? body : `<p>${body}</p>`, starter: `${starter.trim()}\n`, solution: `${solution.trim()}\n` });

export const quiz = (id, title, question, options, answer, why) => ({ id, type: 'quiz', title, question, options, answer, why });
