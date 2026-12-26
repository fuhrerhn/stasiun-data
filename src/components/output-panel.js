// Menampilkan hasil menjalankan kode: tabel SQL, teks Python, grafik, error, dan hasil tes.
import { html, raw } from '../core/html.js';
import { explainPython, explainSql } from '../core/error-messages.js';
import { icon } from './icons.js';

const seconds = (ms) => `${(ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik`;

export const timeoutNote = (result) => html`<div class="check"><span class="bad is-bold">${icon('circle-x')}</span><div>
  <b>Dihentikan setelah ${result.seconds} detik</b><p class="output-note" style="padding:0">Kode berjalan terlalu lama. Periksa perulangan yang tidak pernah berhenti, atau join tanpa syarat ON.</p></div></div>`;

function errorBox({ title, line, original, explanation, hint }) {
  return html`<div class="check" role="alert"><span class="bad is-bold">${icon('circle-x')}</span><div>
    <b>${title}${line ? `, baris ${line}` : ''}</b>
    ${explanation && html`<p>${explanation}</p>`}
    <p class="mono bad" style="margin-top:4px">${original}</p>
    ${hint && html`<p class="muted">Saran PostgreSQL: ${hint}</p>`}
    ${line > 0 && html`<button type="button" class="link-button" data-line="${line}">Ke baris ${line}</button>`}</div></div>`;
}

export function sqlOutput(result) {
  if (result.timeout) return timeoutNote(result);
  if (result.empty) return html`<p class="output-note">Belum ada query. Tulis query, lalu jalankan.</p>`;
  if (result.error) {
    return errorBox({ title: 'Query belum bisa dijalankan', line: result.error.line, original: result.error.text,
      explanation: explainSql(result.error), hint: result.error.hint });
  }
  if (!result.columns.length) return html`<p class="output-note">Berhasil. ${result.changed} baris berubah.</p>`;
  const align = (i) => (result.columns[i].isNumber ? 'is-number' : '');
  return html`<table><thead><tr>${result.columns.map((c, i) => html`<th class="${align(i)}">${c.name}</th>`)}</tr></thead>
    <tbody>${result.rows.map((row, r) => html`<tr class="${r === result.wrongRow ? 'bad' : ''}">${row.map((cell, i) =>
      (cell === null ? html`<td class="is-null ${align(i)}">NULL</td>` : html`<td class="${align(i)}">${cell === true ? 'true' : cell === false ? 'false' : cell}</td>`))}</tr>`)}</tbody></table>
    ${result.total === 0 && html`<p class="output-note">Query berhasil, tetapi tidak ada baris yang cocok.</p>`}
    ${result.total > result.rows.length && html`<p class="output-note">Menampilkan ${result.rows.length} dari ${result.total} baris.</p>`}`;
}

export function pythonOutput(result) {
  if (result.timeout) return timeoutNote(result);
  return html`${result.error && errorBox({ title: result.error.type, line: result.error.line, original: `${result.error.type}: ${result.error.text}`, explanation: explainPython(result.error) })}
    ${result.images.map((image, i) => html`<img alt="Grafik ${i + 1}" src="${raw(`data:image/png;base64,${image}`)}">`)}
    ${result.text && html`<pre>${result.text}</pre>`}
    ${!result.text && !result.images.length && !result.error && html`<p class="output-note">Kode berjalan tanpa keluaran. Gunakan print() untuk melihat nilai.</p>`}`;
}

export function testOutput(result) {
  if (!result) return html`<p class="output-note">Belum ada hasil tes. Tekan Kirim jawaban untuk memeriksa jawabanmu.</p>`;
  if (result.timeout) return timeoutNote(result);
  if (!result.tests?.length) return html`<p class="output-note">Tes belum bisa dijalankan karena kodenya masih error. Lihat tab Hasil.</p>`;
  return result.tests.map((test) => html`<div class="check"><span class="${test.ok ? 'good' : 'bad'} is-bold">${icon(test.ok ? 'circle-check' : 'circle-x')}</span>
    <div class="grow"><b>${test.name}</b>
      ${!test.ok && test.note && html`<p class="output-note" style="padding:0">${test.note}</p>`}
      ${!test.ok && test.want !== undefined && html`<p class="mono" style="margin-top:4px">${test.call}
Seharusnya ${test.want}
Hasilmu    ${test.got}</p>`}</div></div>`);
}

export function outputStatus(result) {
  if (result.timeout) return html`<span class="bad inline is-bold">${icon('circle-x')}Terlalu lama</span>`;
  if (result.error) return html`<span class="bad inline is-bold">${icon('circle-x')}Error</span>`;
  if (result.tests?.length) {
    const failed = result.tests.filter((t) => !t.ok).length;
    return failed
      ? html`<span class="bad inline is-bold">${icon('circle-x')}${failed} dari ${result.tests.length} tes belum lolos</span>`
      : html`<span class="good inline is-bold">${icon('circle-check')}Semua tes lolos</span>`;
  }
  return html`<span class="muted">Selesai dalam ${seconds(result.ms ?? 0)}</span>`;
}
