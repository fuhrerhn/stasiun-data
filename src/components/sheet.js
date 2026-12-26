// Tabel kecil yang bekerja seperti Google Sheets: pilih sel atau kolom, urutkan, saring, dan ubah format.
// rows: { id, ...isi }. Angka yang ditulis sebagai string dianggap teks, sama seperti di Sheets.
import { html, raw, render } from '../core/html.js';
import { icon } from './icons.js';

const LETTERS = 'ABCDEFGH';
export const blank = () => ({ sort: null, filters: {}, sel: null, broken: null });
export function visible(cols, rows, view) {
  let list = rows.map((r) => ({ ...r }));
  if (view.broken) { // Hanya satu kolom yang ikut berpindah.
    const moved = list.map((r) => r[view.broken]).sort((a, b) => b - a); list.forEach((r, i) => { r[view.broken] = moved[i]; });
  }
  if (view.sort) {
    const { col, dir } = view.sort; const rank = (v) => (v === null ? 2 : typeof v === 'number' ? 0 : 1);
    list.sort((a, b) => { const x = a[col]; const y = b[col]; if (x === null || y === null) return rank(x) - rank(y); const d = rank(x) - rank(y) || (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))); return dir === 'az' ? d : -d; });
  }
  return list.map((r, i) => ({ ...r, line: i + 2 })).filter((r) => Object.entries(view.filters).every(([c, f]) => (!f.values || f.values.includes(String(r[c] ?? ''))) && (f.over === undefined || (typeof r[c] === 'number' && r[c] > f.over))));
}
export function createSheet({ parent, cols, rows, view = blank(), tools = true, sum, onChange = () => {} }) {
  const data = rows.map((r) => ({ ...r })); let v = { ...blank(), ...structuredClone(view) }; let menu = null; let showSum = false;
  const shown = () => visible(cols, data, v);
  const isOn = (r, c) => v.sel && (v.sel.row === undefined || v.sel.row === r.id) && (v.sel.col === undefined || v.sel.col === c.k);
  function draw() {
    const list = shown(); const filtered = Object.keys(v.filters).length > 0;
    render(parent, html`<div class="sheet"><div class="sheet-scroll"><table><thead><tr class="letters"><th></th>${cols.map((c, i) => html`<th><button type="button" data-col="${c.k}" aria-label="Pilih kolom ${LETTERS[i]}">${LETTERS[i]}</button></th>`)}</tr>
      <tr class="heads"><th>1</th>${cols.map((c) => html`<th class="${v.filters[c.k] || v.sort?.col === c.k ? 'is-used' : ''}"><div><span>${c.name}</span>${tools && html`<button type="button" data-filter="${c.k}" aria-expanded="${menu === c.k}" aria-label="Filter kolom ${c.name}" ${raw(v.broken ? 'disabled' : '')}>${icon('chevron-right')}</button>`}</div></th>`)}</tr></thead>
      <tbody>${list.map((r) => html`<tr class="${v.sel?.row === r.id && !v.sel.col ? 'is-row' : ''}"><th>${r.line}</th>${cols.map((c) => html`<td data-cell="${r.id}:${c.k}" class="${typeof r[c.k] === 'number' ? 'is-number' : ''} ${isOn(r, c) ? 'is-on' : ''}">${r[c.k] ?? ''}</td>`)}</tr>`)}</tbody></table></div>
      ${menu && panel(cols.find((c) => c.k === menu))}
      <div class="sheet-foot"><span class="grow">${list.length === data.length ? `${data.length} baris data` : `${list.length} dari ${data.length} baris terlihat`}${showSum && html`<b>Jumlah ${cols.find((c) => c.k === sum).name}: ${list.reduce((n, r) => n + (typeof r[sum] === 'number' ? r[sum] : 0), 0)}</b>`}</span>
        ${v.broken && html`<button type="button" class="link-button" data-undo>${icon('rotate-ccw')}Urungkan</button>`}${tools && html`<button type="button" class="link-button" data-format>Format &gt; Angka</button>`}${filtered && html`<button type="button" class="link-button" data-clear>Hapus filter</button>`}</div></div>`);
  }
  function panel(c) {
    const f = v.filters[c.k]; const values = [...new Set(data.map((r) => String(r[c.k] ?? '')))]; const number = data.some((r) => typeof r[c.k] === 'number');
    return html`<div class="sheet-menu" role="group" aria-label="Filter kolom ${c.name}"><p><b>Kolom ${c.name}</b></p>
      <div class="sheet-sorts"><button type="button" class="button is-quiet" data-sort="az">Urutkan A ke Z</button><button type="button" class="button is-quiet" data-sort="za">Urutkan Z ke A</button></div>
      ${number ? html`<label class="sheet-over">Lebih dari <input type="text" inputmode="numeric" data-over value="${f?.over ?? ''}"></label>` : html`<div class="sheet-values">${values.map((x) => html`<label><input type="checkbox" value="${x}" ${raw(!f?.values || f.values.includes(x) ? 'checked' : '')}>${x || '(kosong)'}</label>`)}</div>`}
      <div class="sheet-sorts"><button type="button" class="button is-outline" data-close>Batal</button><button type="button" class="button is-outline" data-ok>Terapkan</button></div></div>`;
  }
  const changed = () => { draw(); onChange(api); };
  parent.onclick = (e) => {
    const at = (s) => e.target.closest(s); let n;
    if ((n = at('[data-filter]'))) { menu = menu === n.dataset.filter ? null : n.dataset.filter; draw(); parent.querySelector('.sheet-menu')?.scrollIntoView({ block: 'nearest' }); }
    else if ((n = at('[data-sort]'))) { v.sort = { col: menu, dir: n.dataset.sort }; menu = null; changed(); }
    else if (at('[data-close]')) { menu = null; draw(); }
    else if (at('[data-ok]')) {
      const over = parent.querySelector('[data-over]');
      if (over) { const t = over.value.replace(/[^\d]/g, ''); if (t) v.filters[menu] = { over: Number(t) }; else delete v.filters[menu]; } else { const all = [...parent.querySelectorAll('.sheet-values input')]; const on = all.filter((x) => x.checked).map((x) => x.value); if (on.length === all.length) delete v.filters[menu]; else v.filters[menu] = { values: on }; }
      menu = null; changed();
    } else if (at('[data-clear]')) { v.filters = {}; changed(); } else if (at('[data-undo]')) { v.broken = null; changed(); }
    else if ((n = at('[data-col]'))) { v.sel = { col: n.dataset.col }; changed(); } else if ((n = at('[data-cell]'))) { const [row, col] = n.dataset.cell.split(':'); v.sel = { row, col }; changed(); }
    else if (at('[data-format]')) {
      if (!v.sel?.col) { onChange(api, 'Pilih sel atau huruf kolomnya, lalu tekan Format > Angka.'); return; }
      data.forEach((r) => { if ((!v.sel.row || v.sel.row === r.id) && typeof r[v.sel.col] === 'string' && /^\d+$/.test(r[v.sel.col])) r[v.sel.col] = Number(r[v.sel.col]); }); changed();
    }
  };
  parent.onkeydown = (e) => { if (e.key === 'Escape' && menu) { menu = null; draw(); } if (e.key === 'Enter' && e.target.matches('[data-over]')) parent.querySelector('[data-ok]').click(); };
  const api = { get view() { return v; }, get ids() { return shown().map((r) => r.id); }, get data() { return data; }, set(next) { v = { ...blank(), ...structuredClone(next) }; menu = null; draw(); }, sum() { showSum = true; draw(); } };
  draw(); return api;
}
