// Editor bebas untuk Python dan SQL. Kode terakhir disimpan, hasilnya tidak dinilai.
import { html, render } from '../core/html.js';
import { state, updateProfile } from '../core/store.js';
import * as runners from '../core/runners.js';
import { trackStudyTime } from '../core/study-timer.js';
import { showPage } from '../core/router.js';
import { TABLES } from '../lessons/store-database.js';
import { header, tabBar } from '../components/header.js';
import { icon } from '../components/icons.js';
import { openDialog, toast } from '../components/overlays.js';
import { outputStatus, pythonOutput, sqlOutput } from '../components/output-panel.js';

const STARTERS = {
  python: `# Impor pustaka yang dibutuhkan
import pandas as pd

# Baca data pesanan
pesanan = pd.read_csv("orders.csv")

# Hitung jumlah pesanan per bulan, lalu buat grafiknya
pesanan["bulan"] = pesanan["purchase_date"].str[:7]
per_bulan = pesanan.groupby("bulan").size()
per_bulan.plot(kind="bar", rot=0, color="#b87a00", title="Pesanan per bulan")
print(per_bulan)
`,
  sql: `-- Tabel yang tersedia: customers, orders, order_items, products, payments, reviews
SELECT status, COUNT(*) AS jumlah
FROM orders
GROUP BY status
ORDER BY jumlah DESC;
`,
};
const LIBRARIES = [['pandas', 'Mengolah tabel'], ['numpy', 'Perhitungan angka'], ['matplotlib', 'Membuat grafik'], ['scipy', 'Uji statistik'],
  ['statsmodels', 'Regresi dan deret waktu'], ['scikit-learn', 'Machine learning']];
const FILES = [['orders.csv', 'Pesanan toko, 14 baris'], ['order_items.csv', 'Barang di setiap pesanan'], ['customers.csv', 'Pelanggan'], ['products.csv', 'Produk dan kategori'],
  ['payments.csv', 'Pembayaran'], ['reviews.csv', 'Skor ulasan'], ['orders_raw.csv', 'Pesanan yang masih kotor'], ['coffee_sales.csv', 'Penjualan kedai kopi, 240 baris']];

export function freeEditorPage() {
  const saved = state.profile.scratchpad ?? {};
  const language = saved.language === 'sql' ? 'sql' : 'python';
  const isSql = language === 'sql';
  return {
    title: 'Editor bebas',
    view: html`${header('editor')}${tabBar('editor')}<main class="page">
      <div class="free-editor-head"><div class="grow"><h1 class="is-small" tabindex="-1">Editor bebas</h1><p class="secondary">Tulis dan jalankan kode di sini. Hasilnya tidak dinilai.</p></div>
        <div class="segmented" role="group" aria-label="Bahasa">${[['python', 'Python'], ['sql', 'SQL']].map(([key, label]) => html`<button type="button" data-language="${key}" aria-pressed="${key === language}">${label}</button>`)}</div></div>
      <div class="editor free-editor"><div>
          <div class="editor-top"><span class="editor-file mono">${icon(isSql ? 'database' : 'file')}${isSql ? 'coba.sql' : 'latihan.py'}</span>
            ${!isSql && html`<button type="button" class="editor-tool" data-info="libraries">${icon('package')}<span>Pustaka</span></button>`}
            <button type="button" class="editor-tool" data-info="${isSql ? 'tables' : 'files'}">${icon('folder')}<span>Data</span></button></div>
          <div class="editor-code"></div>
          <div class="editor-actions"><button type="button" class="button" data-run title="Ctrl+Enter">${icon('play')}Jalankan</button>
            <button type="button" class="button is-quiet" data-reset>${icon('rotate-ccw')}Ulangi</button></div></div>
        <div class="output"><div class="output-tabs"><b style="padding-left:12px">Hasil</b><span class="output-status"></span></div><div class="loading-bar" hidden></div>
          <div class="output-body" tabindex="0"><p class="output-note">Tekan Jalankan atau Ctrl+Enter untuk melihat hasilnya.</p></div></div></div></main>`,
    mount: (root) => mountEditor(root, language),
  };
}

function mountEditor(root, language) {
  const isSql = language === 'sql';
  const runner = runners[language];
  const $ = (s) => root.querySelector(s);
  let editor = null;
  let closed = false;
  let timer;
  const save = () => {
    clearTimeout(timer);
    const pad = state.profile?.scratchpad ?? {};
    if (editor && editor.value !== (pad[language] ?? STARTERS[language])) updateProfile({ scratchpad: { ...pad, [language]: editor.value } });
  };
  const status = (content) => render($('.output-status'), html`${content}`);

  async function run() {
    const button = $('[data-run]');
    if (button.disabled || !editor) return;
    save();
    button.disabled = true;
    $('.loading-bar').hidden = false;
    render(button, html`${icon('loader', 'spin')}Menjalankan`);
    try {
      // Di editor bebas, perubahan pada tabel SQL tetap ada sampai tombol Ulangi ditekan.
      const result = await runner.send(isSql ? { type: 'run', sql: editor.value, keepChanges: true } : { type: 'run', code: editor.value });
      if (closed) return;
      render($('.output-body'), html`${(isSql ? sqlOutput : pythonOutput)(result)}`);
      status(outputStatus(result));
    } catch (error) {
      if (!closed) render($('.output-body'), html`<p class="output-note bad" role="alert">${error.message}</p>`);
    }
    if (closed) return;
    button.disabled = false;
    $('.loading-bar').hidden = true;
    render(button, html`${icon('play')}Jalankan`);
  }

  const stopStage = runner.onStage(({ stage }) => { if (stage) status(html`<span class="muted">${stage}. Hanya lama saat pertama kali.</span>`); });
  root.addEventListener('click', onClick);
  async function onClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { dataset: d } = button;
    if ('run' in d) run();
    else if (d.language && d.language !== language) { save(); updateProfile({ scratchpad: { ...state.profile.scratchpad, language: d.language } }); showPage(); }
    else if ('reset' in d) {
      const old = editor.value;
      editor.set(STARTERS[language]);
      if (isSql) runner.send({ type: 'reset' }).catch(() => {});
      toast(isSql ? 'Kode dan isi tabel dikembalikan ke awal.' : 'Kode dikembalikan ke awal.', { undo: () => editor.set(old) });
    } else if (d.line) { editor.goToLine(Number(d.line)); editor.focus(); } else if (d.info) showInfo(d.info);
  }

  import('../components/code-editor.js').then(({ createEditor }) => {
    if (closed) return;
    editor = createEditor({ parent: $('.editor-code'), language, tables: TABLES, label: 'Editor bebas', onRun: run,
      value: state.profile.scratchpad?.[language] ?? STARTERS[language],
      onChange() { clearTimeout(timer); timer = setTimeout(save, 800); } });
  });
  runner.prepare().then(() => { if (!closed && !$('.output-status').textContent.includes('Selesai')) status(html`<span class="muted inline">${icon('circle-check')}${isSql ? 'PostgreSQL siap' : 'Python siap'}</span>`); })
    .catch((error) => { if (!closed) status(html`<span class="bad">${error.message}</span>`); });
  const stopTime = trackStudyTime('editor');

  return () => { save(); closed = true; stopStage(); stopTime(); root.removeEventListener('click', onClick); editor?.destroy(); };
}

function showInfo(kind) {
  const list = (rows) => html`<div style="margin-top:12px">${rows.map(([name, text]) => html`<div class="row"><code>${name}</code><span class="grow secondary right">${text}</span></div>`)}</div>`;
  const content = {
    libraries: ['Pustaka Python', html`<p class="secondary">Tulis <code>import</code> seperti biasa. Pustaka diunduh otomatis saat pertama kali digunakan.</p>${list(LIBRARIES)}
      <p class="muted" style="margin-top:12px">Pustaka lain dicari di PyPI. TensorFlow dan PyTorch tidak bisa berjalan di browser, jadi gunakan Google Colab.</p>`],
    files: ['File data', html`<p class="secondary">Buka dengan <code>pd.read_csv("nama_file.csv")</code>. Semua datanya buatan.</p>${list(FILES)}`],
    tables: ['Tabel SQL', html`<p class="secondary">Bentuknya seperti dataset Olist, tetapi semua datanya buatan.</p><div class="table-list" style="margin-top:12px">${Object.entries(TABLES).map(([name, columns]) => html`<div><b>${name}</b> ${columns.join(', ')}</div>`)}</div>`],
  }[kind];
  openDialog({ title: content[0], body: content[1], actions: [{ label: 'Tutup', value: 'close' }] });
}
