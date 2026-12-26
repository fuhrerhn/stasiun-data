// Menjalankan semua kunci Python di Pyodide, mesin yang sama dengan di browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';
import { stepsOfType } from './helpers.js';

const python = await loadPyodide();
const quiet = { messageCallback() {} };
await python.loadPackage(['numpy', 'pandas', 'matplotlib', 'scipy', 'statsmodels', 'scikit-learn', 'networkx'], quiet);
python.runPython(readFileSync(new URL('../src/workers/python-harness.py', import.meta.url), 'utf8'));
const data = new URL('../public/data/', import.meta.url);
for (const file of readdirSync(data)) python.FS.writeFile(file, readFileSync(new URL(file, data)));
const run = (request) => JSON.parse(python.globals.get('run_code')(JSON.stringify(request)));

for (const { step, name } of await stepsOfType('python')) {
  test(name, () => {
    const key = run({ code: step.solution, setup: step.setup, tests: step.tests });
    assert.equal(key.error, null, JSON.stringify(key.error));
    for (const t of key.tests) assert.ok(t.ok, `kunci gagal di "${t.name}": ${JSON.stringify(t)}`);
    const start = run({ code: step.starter, setup: step.setup, tests: step.tests });
    assert.equal(start.error, null, `kode awal error: ${JSON.stringify(start.error)}`);
    assert.ok(start.tests.some((t) => !t.ok), 'kode awal sudah lolos tes');
  });
}

test('teks, nilai baris terakhir, dan grafik tertangkap', () => {
  const r = run({ code: 'import matplotlib.pyplot as plt\nplt.plot([1, 2])\nplt.show()\nprint("halo")\n1 + 1' });
  assert.equal(r.text, 'halo\n2\n');
  assert.equal(r.images.length, 1);
});
test('error menyebut baris di kode pengguna', () => {
  assert.deepEqual(run({ code: 'a = 1\nprint(b)' }).error, { type: 'NameError', text: "name 'b' is not defined", line: 2 });
  assert.equal(run({ code: 'def f(:\n  pass' }).error.type, 'SyntaxError');
  assert.match(run({ code: 'input("x")' }).error.text, /tidak tersedia/);
  assert.equal(run({ code: 'exit()' }).error?.type, 'SystemExit');
});
test('keluaran panjang dipotong', () => {
  assert.ok(run({ code: 'for i in range(200000): print(i)' }).text.length < 70000);
});
test('pustaka yang belum ada dikenali', () => {
  assert.equal(python.globals.get('missing_modules')('import math, pandas as pd\nfrom tensorflow import keras'), '["tensorflow"]');
});
