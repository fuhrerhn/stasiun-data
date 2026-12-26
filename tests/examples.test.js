// Contoh kode di materi harus benar-benar berjalan, dan hasil yang tampil harus yang terbaru.
import test from 'node:test';
import assert from 'node:assert/strict';
import { runExamples } from '../tools/build-example-results.js';
import saved from '../src/lessons/example-results.json' with { type: 'json' };
import { EXAMPLES } from '../src/lessons/code-example.js';

const EXPECTED_ERRORS = ['error-angka'];
const fresh = await runExamples();

test('semua contoh punya hasil terbaru', () => {
  assert.deepEqual(Object.keys(saved).sort(), [...EXAMPLES.keys()].sort());
  for (const [name, result] of Object.entries(fresh)) {
    // Gambar bisa berbeda sedikit antarversi, jadi cukup dipastikan ada.
    const plain = ({ image, ...rest }) => ({ ...rest, image: Boolean(image) });
    assert.deepEqual(plain(saved[name]), plain(result), `${name}: jalankan node tools/build-example-results.js`);
  }
});
test('contoh hanya error jika memang disengaja', () => {
  assert.deepEqual(Object.keys(fresh).filter((name) => fresh[name].error), EXPECTED_ERRORS);
});
test('baris contoh cukup pendek supaya tidak terlipat', () => {
  for (const { name, code } of EXAMPLES.values()) for (const line of code.split('\n')) assert.ok(line.length <= 68, `${name}: ${line}`);
});
