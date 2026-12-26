// Potongan tampilan yang dipakai di banyak halaman.
import { html, raw } from '../core/html.js';
import { icon } from './icons.js';
import { LANES } from '../lessons/index.js';

export const laneColor = (lane) => raw(`--c:var(--${lane})`);

export function pageHead({ title, about, stats = [], action = '', open = false }) {
  return html`<div class="page-head ${open ? 'is-open' : ''}">
    <div><h1 tabindex="-1">${title}</h1>${about && html`<p class="secondary">${about}</p>`}</div>
    ${stats.length > 0 && html`<div class="stats">${stats.map(([value, label]) =>
      html`<div><b>${value}</b><span class="muted">${label}</span></div>`)}</div>`}
    ${action}</div>`;
}

export const station = (kind, lane) => html`<span class="station ${kind === 'done' ? 'is-done' : ''} ${kind === 'current' ? 'is-current' : ''}"
  style="${lane ? laneColor(lane) : ''}">${kind === 'done' && icon('check')}</span>`;

export const textLink = (label, url) => html`<a class="text-link" href="${url}"
  ${raw(url.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"')}><u>${label}</u>${icon(url.startsWith('#') ? 'arrow-right' : 'external-link')}</a>`;

export function gradeRows(rows, short = false) {
  return rows.map(({ lane, score, note }) => html`<div class="grade-row ${short ? 'is-short' : ''}">
    <span>${LANES[lane]}</span>
    ${score === null
      ? html`<span class="muted" style="grid-column:2/-1">${note}</span>`
      : html`<div class="bar" style="${laneColor(lane)}" role="img" aria-label="${LANES[lane]}: ${score} dari 100"><i style="width:${score}%"></i></div>
          <b class="right">${score}</b>${!short && html`<span class="secondary right extra">${note}</span>`}`}
  </div>`);
}

export const questionRow = ({ title, note, score, href }) => html`<a class="row" href="${href}">
  ${station(score > 40 ? 'done' : '')}<span class="grow">${title}</span>
  <span class="muted">${note}</span><b class="score">${score}</b></a>`;

export const legend = html`<div class="legend">
  <span class="inline" style="${laneColor('sql')}">${station('done')}<i class="track"></i>Sudah dilewati</span>
  <span class="inline">${station('')}Posisimu sekarang</span>
  <span class="inline"><i class="track is-ahead"></i>Belum dilewati</span></div>`;

// Garis rel ringkas untuk pilihan jalur: bagian selesai berwarna, sisanya rel kosong.
export const miniLine = (done, total, color, me = '') => html`<div class="line" style="${laneColor(color)}">
  ${station(done ? 'done' : '')}${done > 0 && html`<span class="track" style="flex:${done}"></span>`}${me}
  ${done < total && html`<span class="track is-ahead" style="flex:${total - done}"></span>`}
  <span class="track-end" ${raw(done >= total ? 'style="background:var(--ink)"' : '')}></span></div>`;
