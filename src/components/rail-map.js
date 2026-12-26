// Peta rel: stasiun yang sudah dilewati, posisi sekarang, dan yang belum.
// Laptop memakai peta dua baris. Tablet dan ponsel memakai rel tegak.
import { html, raw, escapeText, render } from '../core/html.js';
import { LANES, hasLesson } from '../lessons/index.js';
import { duration, longDate, shortDate, clock } from '../core/dates.js';
import { avatar, avatarSvg } from './avatar.js';
import { icon } from './icons.js';
import { laneColor, station } from './parts.js';

const WIDTH = 1316;        // lebar kanvas SVG
const FIRST_X = 216;       // stasiun pertama, setelah nama jalur
const PER_ROW = 9;
const GAP_X = (WIDTH - 68 - FIRST_X) / (PER_ROW - 1);
const LANE_GAP = 32;       // jarak antarjalur
const HEAD_ROOM = 112;     // ruang untuk karakter di atas stasiun

// Bagi nama topik menjadi baris-baris yang panjangnya mirip.
export function wrapTitle(title, max = 18) {
  const wrap = (limit) => title.split(' ').reduce((lines, word) => {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= limit) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
  let best = wrap(max);
  for (let limit = max - 1; limit > 8; limit--) {
    const narrower = wrap(limit);
    if (narrower.length > best.length) break;
    best = narrower;
  }
  return best;
}

// Jalur kereta: berwarna jika sudah dilewati, rel kosong jika belum.
const doneRail = (path, lane) => `<path d="${path}" stroke="var(--${lane})" stroke-width="10"/>`;
const aheadRail = (path) => `<path d="${path}" stroke="var(--rail)" stroke-width="14" stroke-dasharray="2 7"/>
  <path d="${path}" stroke="var(--rail)" stroke-width="9"/><path d="${path}" stroke="var(--bg)" stroke-width="6"/>
  <path d="${path}" stroke="var(--rail)" stroke-width="6" stroke-dasharray="2 7"/>`;

// Garis dari satu stasiun ke stasiun berikutnya, dengan belokan halus jika pindah jalur.
function railPath(x1, y1, x2, y2) {
  const dy = Math.abs(y2 - y1);
  if (!dy) return `M${x1} ${y1}H${x2}`;
  const half = Math.min(dy, x2 - x1 - 30) / 2;
  const mid = (x1 + x2) / 2;
  const s = Math.sign(y2 - y1) * 5;
  return `M${x1} ${y1}H${mid - half - 7}Q${mid - half} ${y1} ${mid - half + 5} ${y1 + s}`
    + `L${mid + half - 5} ${y2 - s}Q${mid + half} ${y2} ${mid + half + 7} ${y2}H${x2}`;
}

// current: urutan stasiun tempat pengguna berada, -1 jika belum sampai di bagian ini,
// atau sama dengan jumlah stasiun jika semuanya sudah dilewati.
export function railMap({ stops, current, character, todayKey, endLabel = '' }) {
  const isHere = current >= 0 && current < stops.length;
  const lanes = Object.keys(LANES).filter((lane) => stops.some((s) => s.lane === lane));
  const laneIndex = (i) => lanes.indexOf(stops[i].lane);
  const rowCount = Math.ceil(stops.length / PER_ROW);
  const titles = stops.map((s) => wrapTitle(s.title));

  // Tinggi tiap baris mengikuti jumlah jalur, panjang nama, dan letak karakter.
  const rows = [];
  let y = 0;
  for (let r = 0; r < rowCount; r++) {
    const here = isHere && Math.floor(current / PER_ROW) === r;
    const top = y + Math.max(r ? 28 : 16, here ? HEAD_ROOM - laneIndex(current) * LANE_GAP : 0);
    const names = top + (lanes.length - 1) * LANE_GAP + 34;
    const lines = Math.max(...titles.slice(r * PER_ROW, (r + 1) * PER_ROW).map((t) => t.length));
    rows.push({ top, names, dates: names + lines * 18 + 2 });
    y = names + lines * 18 + 8;
  }
  const height = y + 4;
  const X = (i) => FIRST_X + (i % PER_ROW) * GAP_X;
  const Y = (i) => rows[Math.floor(i / PER_ROW)].top + laneIndex(i) * LANE_GAP;

  let ahead = '';
  let done = '';
  let marks = '';
  rows.forEach((row) => lanes.forEach((lane, i) => {
    const ly = row.top + i * LANE_GAP;
    marks += `<circle cx="6" cy="${ly}" r="6" fill="var(--${lane})"/><text x="20" y="${ly + 5}">${LANES[lane]}</text>`;
  }));

  stops.forEach((stop, i) => {
    const [cx, cy] = [X(i), Y(i)];
    const isNow = i === current;
    const firstInRow = i % PER_ROW === 0;
    if (i) {
      const path = firstInRow ? `M${cx - 28} ${cy}H${cx}` : railPath(X(i - 1), Y(i - 1), cx, cy);
      if (i <= current || stop.done) done += doneRail(path, stop.lane); else ahead += aheadRail(path);
    }
    if (i % PER_ROW === PER_ROW - 1 && i < stops.length - 1) {
      const path = `M${cx} ${cy}H${WIDTH}`;
      if (i < current) done += doneRail(path, stop.lane); else ahead += aheadRail(path);
    }
    let shape;
    if (stop.done && !isNow) shape = `<circle cx="${cx}" cy="${cy}" r="12" fill="var(--${stop.lane})"/><path d="m${cx - 5} ${cy} 3.5 4 7-8" stroke="var(--bg)" stroke-width="2.5" fill="none"/>`;
    else if (isNow) shape = `<circle cx="${cx}" cy="${cy}" r="13" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="6" fill="var(--${stop.lane})"/>`;
    else shape = `<circle cx="${cx}" cy="${cy}" r="9" fill="var(--bg)" stroke="var(--${stop.lane})" stroke-width="3.5"/>`;

    const row = rows[Math.floor(i / PER_ROW)];
    const isToday = stop.date === todayKey;
    const names = titles[i].map((line, j) => `<text class="name" x="${cx}" y="${row.names + j * 18}" text-anchor="middle">${escapeText(line)}</text>`).join('');
    const date = stop.date ? `<text x="${cx}" y="${row.dates}" text-anchor="middle" style="${isToday ? 'fill:var(--ink);font-weight:600' : 'fill:var(--mut);font-weight:400'}">${isToday ? 'Hari ini' : shortDate(stop.date)}</text>` : '';
    const state = stop.done ? 'selesai' : isNow ? 'posisimu sekarang' : 'belum';
    marks += `<a href="#/sesi/${stop.id}" data-index="${i}" class="${isNow ? 'is-now' : ''}" aria-label="${escapeText(stop.title)}, ${state}">
      <rect class="focus-ring" x="${cx - 60}" y="${cy - 20}" width="120" height="${row.dates - cy + 28}" rx="8" fill="transparent"/>
      <g class="stop">${shape}</g>${names}${date}</a>`;
  });

  let walker = '';
  if (isHere) {
    const [cx, cy] = [X(current), Y(current)];
    const atEnd = current % PER_ROW >= PER_ROW - 1;
    walker = `<g class="walker"><path d="M${cx - 9} ${cy - 36}L${cx} ${cy - 19} ${cx + 9} ${cy - 36}Z" fill="var(--ink)"/>
      <circle cx="${cx}" cy="${cy - 68}" r="37" fill="var(--ink)"/>
      <svg x="${cx - 33}" y="${cy - 101}" width="66" height="66" viewBox="0 0 66 66"><clipPath id="face"><circle cx="33" cy="33" r="33"/></clipPath>
        <g clip-path="url(#face)">${avatarSvg(character)}</g></svg>
      <text x="${cx + (atEnd ? -46 : 46)}" y="${cy - 63}" text-anchor="${atEnd ? 'end' : 'start'}" style="fill:var(--ink);font-weight:600">Kamu di sini</text></g>`;
  }
  if (endLabel && stops.length) {
    const last = stops.length - 1;
    const [cx, cy] = [X(last), Y(last)];
    const color = current >= stops.length ? 'ink' : 'rail';
    done += `<path d="M${cx} ${cy}H${cx + 30}" stroke="var(--${color})" stroke-width="4"/>`;
    marks += `<path d="M${cx + 30} ${cy - 15}V${cy + 15}" stroke="var(--ink)" stroke-width="6"/>`;
    if (last !== current) marks += `<text x="${cx + 33}" y="${cy - 24}" text-anchor="end" style="fill:var(--ink);font-weight:600">${endLabel}</text>`;
  }
  return html`<div class="map">${raw(`<svg viewBox="0 0 ${WIDTH} ${height}" role="group" aria-label="Peta sesi"><g fill="none">${ahead}${done}</g>${marks}${walker}</svg>`)}</div>`;
}

export function railList({ stops, current, character }) {
  return html`<div class="line-list">${stops.map((stop, i) => html`<a href="#/sesi/${stop.id}"
      class="${i < current ? '' : 'is-ahead'}" style="--next:var(--${(stops[i + 1] ?? stop).lane})">
    ${station(i === current ? 'current' : stop.done ? 'done' : '', stop.lane)}
    <span class="grow">${i === current ? html`<b>${stop.title}</b>` : stop.title}<br>
      <span class="muted">${stop.date && `${shortDate(stop.date)}, `}${LANES[stop.lane]}</span></span>
    ${i === current ? avatar(character, 48, true) : html`<b>${stop.score}</b>`}</a>`)}</div>`;
}

// Keterangan saat stasiun disorot, dan karakter yang berjalan ke posisi baru.
export function mountMap(root, { stops, current, partKey }) {
  const map = root.querySelector('.map');
  if (!map) return () => {};
  const tip = document.createElement('div');
  tip.className = 'map-tip';
  tip.hidden = true;
  document.body.append(tip);
  const zoom = () => Number(document.body.style.zoom) || 1;

  const show = (event) => {
    const link = event.target.closest('a[data-index]');
    if (!link) { tip.hidden = true; return; }
    const stop = stops[link.dataset.index];
    render(tip, html`<b>${stop.title}</b>${stop.date && html`<p class="secondary">${longDate(stop.date)} pukul ${clock(stop.start)}</p>`}
      <p class="muted">${stop.minutes ? `Sekitar ${duration(stop.minutes * 60)}.` : 'Hari libur.'} ${stop.done ? `Selesai${stop.score !== null ? ` dengan nilai ${stop.score}` : ''}.` : hasLesson(stop.id) ? 'Soal dinilai otomatis.' : stop.minutes ? 'Panduan belajar mandiri.' : ''}</p>`);
    tip.hidden = false;
    const box = link.querySelector('.stop').getBoundingClientRect();
    const z = zoom();
    const left = Math.min(Math.max(8, (box.left + box.width / 2) / z - 144), innerWidth / z - 296);
    tip.style.left = `${left + scrollX / z}px`;
    tip.style.top = `${(box.top + scrollY) / z - tip.offsetHeight - 12}px`;
    // Di baris atas tidak ada ruang di atasnya, jadi keterangan pindah ke bawah stasiun.
    if ((box.top) / z - tip.offsetHeight - 12 < 8) tip.style.top = `${(box.bottom + scrollY) / z + 12}px`;
  };
  const hide = () => { tip.hidden = true; };
  map.addEventListener('pointerover', show);
  map.addEventListener('pointerleave', hide);
  map.addEventListener('focusin', show);
  map.addEventListener('focusout', hide);

  const KEY = 'stasiun-posisi';
  const [oldPart, oldIndex] = (sessionStorage.getItem(KEY) ?? '').split('|');
  sessionStorage.setItem(KEY, `${partKey}|${current}`);
  const walker = map.querySelector('.walker');
  const from = oldPart === partKey && Number(oldIndex) < current ? map.querySelector(`a[data-index="${oldIndex}"] circle`) : null;
  const to = map.querySelector('.is-now circle');
  if (walker && from && to) {
    const delta = (name) => from.getAttribute(name) - to.getAttribute(name);
    walker.style.transition = 'none';
    walker.style.transform = `translate(${delta('cx')}px, ${delta('cy')}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => { walker.style.transition = ''; walker.style.transform = ''; }));
  }
  return () => tip.remove();
}
