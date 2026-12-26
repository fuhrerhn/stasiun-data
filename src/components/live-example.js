// Mengubah contoh kode di materi menjadi editor kecil yang bisa dijalankan.
import { html, render } from '../core/html.js';
import * as runners from '../core/runners.js';
import { TABLES } from '../lessons/store-database.js';
import { EXAMPLES } from '../lessons/code-example.js';
import { icon } from './icons.js';
import { pythonOutput, sqlOutput } from './output-panel.js';

export function mountExamples(root) {
  const stops = [...root.querySelectorAll('[data-example]')].map((box) => mountOne(box, EXAMPLES.get(box.dataset.example)));
  return () => stops.forEach((stop) => stop());
}

function mountOne(box, { language, code }) {
  let editor = null;
  let closed = false;
  let stopStage = () => {};
  const runner = runners[language];
  const result = box.querySelector('[data-result]');
  const original = result.innerHTML;

  async function open() {
    const { createEditor } = await import('./code-editor.js');
    if (closed || editor) return;
    const place = box.querySelector('.example-code');
    const holder = document.createElement('div');
    holder.className = 'example-editor';
    place.replaceWith(holder);
    editor = createEditor({ parent: holder, language, value: code, tables: TABLES, label: 'Editor contoh', onRun: run });
    render(box.querySelector('.example-top'), html`<span>Contoh</span>
      <button type="button" class="editor-tool" data-restore>${icon('rotate-ccw')}Kembalikan</button>
      <button type="button" class="button" data-run>${icon('play')}Jalankan</button>`);
    editor.focus();
    runner.prepare().catch(() => {});
  }

  async function run() {
    const button = box.querySelector('[data-run]');
    if (!editor || button.disabled) return;
    button.disabled = true;
    render(button, html`${icon('loader', 'spin')}Menjalankan`);
    stopStage = runner.onStage(({ stage }) => { if (stage && !closed) render(result, html`<p class="muted">${stage}. Hanya lama saat pertama kali.</p>`); });
    try {
      const answer = await runner.send(language === 'sql' ? { type: 'run', sql: editor.value } : { type: 'run', code: editor.value });
      if (!closed) render(result, html`${(language === 'sql' ? sqlOutput : pythonOutput)(answer)}`);
    } catch (error) {
      if (!closed) render(result, html`<p class="bad">${error.message}</p>`);
    }
    stopStage();
    if (closed) return;
    button.disabled = false;
    render(button, html`${icon('play')}Jalankan`);
  }

  box.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if ('try' in button.dataset) open();
    else if ('run' in button.dataset) run();
    else if ('restore' in button.dataset) { editor.set(code); result.innerHTML = original; } else if (button.dataset.line) { editor.goToLine(Number(button.dataset.line)); editor.focus(); }
  });
  return () => { closed = true; stopStage(); editor?.destroy(); };
}
