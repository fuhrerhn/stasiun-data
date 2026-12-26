// Python berjalan di sini, terpisah dari tampilan, supaya halaman tidak macet
// saat kode berat. Jika kode berputar tanpa henti, worker ini dihentikan dari luar.
import { PYODIDE_URL } from '../core/config.js';
import harness from './python-harness.py?raw';

const DATA_FILES = ['customers.csv', 'orders.csv', 'order_items.csv', 'products.csv', 'payments.csv', 'reviews.csv',
  'orders_raw.csv', 'coffee_sales.csv', 'transactions.csv'];
let ready = null;

const report = (stage) => self.postMessage({ stage });

async function start() {
  report('Mengunduh Python');
  const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);
  const python = await loadPyodide({ indexURL: PYODIDE_URL });
  report('Memuat pandas');
  await python.loadPackage(['numpy', 'pandas'], { messageCallback() {} });
  python.runPython(harness);
  await Promise.all(DATA_FILES.map(async (name) => {
    const response = await fetch(`/data/${name}`);
    if (response.ok) python.FS.writeFile(name, await response.text());
  }));
  python.runPython('import pandas');  // Impor pertama lambat, jadi dilakukan sekarang.
  return python;
}

// Pustaka yang belum ada dicari di Pyodide dulu, lalu di PyPI.
async function installMissing(python, code) {
  // Grafik dari pandas, misalnya data.plot(), memakai matplotlib walau tidak di-import.
  if (/\.(plot|hist|boxplot)\b/.test(code)) code += '\nimport matplotlib';
  const find = () => JSON.parse(python.globals.get('missing_modules')(code));
  if (!find().length) return;
  report('Memasang pustaka');
  await python.loadPackagesFromImports(code, { messageCallback() {} });
  const rest = find();
  if (!rest.length) return;
  await python.loadPackage('micropip', { messageCallback() {} });
  const micropip = python.pyimport('micropip');
  for (const name of rest) {
    try { await micropip.install(name); } catch { /* Python akan memberi ModuleNotFoundError yang jelas. */ }
  }
}

self.onmessage = async ({ data }) => {
  try {
    ready ??= start();
    const python = await ready;
    if (data.type === 'prepare') { self.postMessage({ id: data.id, result: true }); return; }
    await installMissing(python, `${data.setup ?? ''}\n${data.code}`);
    self.postMessage({ id: data.id, started: true });  // Batas waktu dihitung mulai dari sini.
    const began = performance.now();
    const result = JSON.parse(python.globals.get('run_code')(JSON.stringify(data)));
    self.postMessage({ id: data.id, result: { ...result, ms: performance.now() - began } });
  } catch (error) {
    ready = null;
    self.postMessage({ id: data.id, failure: error?.message ?? String(error) });
  }
};
