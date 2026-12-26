// Lembar kecil untuk menulis rumus, dengan huruf kolom dan nomor baris seperti Google Sheets.
// rows: isi sel dari A1. targets: { cell, label, want, format }. want adalah rumus acuan.
import { html, render } from '../core/html.js';
import { cellsOf, evaluate, sameFormula, showValue } from '../core/formula.js';

const LETTERS = 'ABCDEFGH';
const at = (cell) => cellsOf(cell)[0];

export function createCalc({ parent, rows, targets, values = {}, canType = true, onChange = () => {} }) {
  const typed = { ...values };
  const width = Math.max(...rows.map((r) => r.length), ...targets.map((t) => at(t.cell)[1] + 1));
  const height = Math.max(rows.length, ...targets.map((t) => at(t.cell)[0] + 1));
  // Rumus boleh menunjuk sel jawaban lain. Rumus yang menunjuk dirinya sendiri dihentikan.
  const read = (busy) => (r, c) => {
    const cell = `${LETTERS[c]}${r + 1}`;
    if (typed[cell] === undefined || typed[cell] === '') return rows[r]?.[c] ?? null;
    if (busy.includes(cell)) return null;
    return result(cell, busy).value ?? null;
  };
  function result(cell, busy = []) {
    const text = (typed[cell] ?? '').trim();
    if (!text.startsWith('=')) return { value: text === '' ? null : Number.isNaN(Number(text)) ? text : Number(text), isFormula: false, used: [] };
    return { ...evaluate(text, read([...busy, cell])), isFormula: true };
  }
  function draw(active = targets[0].cell) {
    const marked = new Set(result(active).used.flatMap(cellsOf).map((x) => x.join()));
    const target = (r, c) => targets.find((t) => t.cell === `${LETTERS[c]}${r + 1}`);
    const shown = (t) => { const x = result(t.cell); return x.error ?? showValue(x.value, t.format); };
    render(parent.querySelector('[data-grid]'), html`<table><thead><tr class="letters"><th></th>${Array.from({ length: width }, (_, c) => html`<th>${LETTERS[c]}</th>`)}</tr></thead>
      <tbody>${Array.from({ length: height }, (_, r) => html`<tr class="${r ? '' : 'heads'}"><th>${r + 1}</th>${Array.from({ length: width }, (__, c) => { const t = target(r, c); const v = rows[r]?.[c]; return html`<td class="${typeof v === 'number' || t ? 'is-number' : ''} ${t ? 'is-target' : ''} ${marked.has(`${r},${c}`) ? 'is-on' : ''}">${t ? shown(t) : v ?? ''}</td>`; })}</tr>`)}</tbody></table>`);
    for (const t of targets) { const box = parent.querySelector(`[data-shown="${t.cell}"]`); if (box) box.textContent = typed[t.cell] ? shown(t) : ''; }
  }
  render(parent, html`<div class="sheet is-calc"><div class="sheet-scroll" data-grid></div></div>
    <div class="formulas">${targets.map((t) => html`<label class="formula"><span><b>${t.cell}</b> ${t.label}</span><span class="formula-row"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-formula="${t.cell}" value="${typed[t.cell] ?? ''}" ${canType ? '' : 'readonly tabindex=-1'} placeholder="="><output data-shown="${t.cell}"></output></span></label>`)}</div>`);
  parent.oninput = (event) => { const { formula } = event.target.dataset; if (formula) { typed[formula] = event.target.value; draw(formula); } };
  parent.onfocusin = (event) => { if (event.target.dataset.formula) draw(event.target.dataset.formula); };
  parent.onchange = (event) => { const { formula } = event.target.dataset; if (formula) onChange(formula, result(formula)); };
  parent.onkeydown = (event) => { const { formula } = event.target.dataset; if (event.key === 'Enter' && formula) { event.preventDefault(); onChange(formula, result(formula)); } };
  const api = {
    get values() { return { ...typed }; },
    set(cell, formula) { typed[cell] = formula; parent.querySelector(`[data-formula="${cell}"]`).value = formula; draw(cell); },
    // Rumus yang memakai sel jawaban lain diganti dengan isi sel itu supaya dapat diuji dengan angka lain.
    isRight(cell) {
      const expand = (text, depth = 0) => (depth > 4 ? text : text.replace(/\$?([A-H])\$?(\d+)(?![\d:])/g, (ref, c, r, i) => { const other = `${c}${r}`; return text[i - 1] !== ':' && other !== cell && (typed[other] ?? '').trim().startsWith('=') ? `(${expand(typed[other].trim().slice(1), depth + 1)})` : ref; }));
      return sameFormula(expand((typed[cell] ?? '').trim()), targets.find((t) => t.cell === cell).want, rows);
    },
  };
  draw();
  return api;
}
