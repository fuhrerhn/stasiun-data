// Contoh kode di materi. Setiap contoh punya nama unik, dan hasilnya dihitung oleh
// tools/build-example-results.js, jadi hasil yang tampil selalu hasil yang sebenarnya.
import results from './example-results.json' with { type: 'json' };
import { escapeText } from '../core/html.js';

export const EXAMPLES = new Map();  // dipakai alat pembuat hasil dan pengujian

const KEYWORDS = {
  python: 'and|as|break|continue|def|elif|else|except|False|for|from|if|import|in|is|lambda|None|not|or|return|True|try|while|with|raise|pass',
  sql: 'SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|LIMIT|JOIN|LEFT|RIGHT|FULL|INNER|CROSS|ON|AS|AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|WITH|DISTINCT|OVER|PARTITION|ROWS|PRECEDING|CURRENT|ROW|FILTER|WITHIN|DESC|ASC|DATE|EXISTS|UNION|ALL',
};
const FUNCTIONS = 'COUNT|SUM|AVG|MIN|MAX|ROUND|TO_CHAR|DATE_TRUNC|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|NTILE|COALESCE|NULLIF|PERCENTILE_CONT|print|len|range|int|float|str|sorted|sum|type|round|list|dict';

// Pewarna kode sederhana: komentar, teks, kata kunci, fungsi, dan angka.
export function highlight(code, language) {
  const comment = language === 'sql' ? '--.*' : '#.*';
  const pattern = new RegExp(`(${comment})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${KEYWORDS[language] ?? '$^'})\\b|\\b(${FUNCTIONS})(?=\\()|\\b(\\d[\\d_]*(?:\\.\\d+)?)\\b`, 'g');
  let html = '';
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    const kind = ['', 'comment', 'string', 'keyword', 'function', 'string'][match.slice(1).findIndex((g) => g !== undefined) + 1];
    html += `${escapeText(code.slice(last, match.index))}<span class="code-${kind}">${escapeText(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escapeText(code.slice(last));
}

function resultHtml(result) {
  if (!result) return '<p class="muted">Tekan Jalankan untuk melihat hasilnya.</p>';
  if (result.error) return `<pre class="example-text is-error">${escapeText(result.error)}</pre>`;
  if (result.columns) {
    const cells = (row, tag) => row.map((cell, i) => `<${tag} class="${result.numbers[i] ? 'is-number' : ''}">${cell === null ? '<i>NULL</i>' : escapeText(cell)}</${tag}>`).join('');
    return `<div class="example-table"><table><thead><tr>${cells(result.columns, 'th')}</tr></thead><tbody>${result.rows.map((row) => `<tr>${cells(row, 'td')}</tr>`).join('')}</tbody></table></div>`;
  }
  return `${result.image ? `<img alt="Grafik hasil contoh" src="data:image/png;base64,${result.image}">` : ''}${result.text ? `<pre class="example-text">${escapeText(result.text.trimEnd())}</pre>` : ''}`;
}

export function example(name, language, source) {
  const code = source.trim();
  if (EXAMPLES.has(name) && EXAMPLES.get(name).code !== code) throw new Error(`Nama contoh dipakai dua kali: ${name}`);
  EXAMPLES.set(name, { name, language, code });
  return `<div class="example" data-example="${name}"><div class="example-top"><span>Contoh</span>
      <button type="button" class="editor-tool" data-try>Coba ubah dan jalankan</button></div>
    <pre class="example-code">${highlight(code, language)}</pre>
    <div class="example-result"><span class="example-label">Hasil</span><div data-result>${resultHtml(results[name])}</div></div></div>`;
}

// Kotak pengingat untuk kesalahan yang sering dilakukan pemula.
export const mistake = (text) => `<div class="mistake"><h3>Kesalahan yang sering terjadi</h3><p>${text}</p></div>`;
export const formula = (text) => `<p class="formula">${text}</p>`;
