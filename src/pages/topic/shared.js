// Potongan tampilan yang dipakai semua halaman topik.
import { escapeText, html, raw, render } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { themeButton } from '../../components/theme-button.js';
import { focusControls, mountFocus } from '../../components/focus-button.js';
import { countdown } from '../../core/dates.js';
import { focus } from '../../core/focus-timer.js';
import { trackStudyTime } from '../../core/study-timer.js';
import { countDone, EXAM, isDone, PASS } from '../../topics/rules.js';
import { answersOf, rowId } from '../../topics/progress.js';

// `kode` dan **tebal** di dalam materi.
export const md = (text) => raw(escapeText(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'));
export const mark = (kind = '') => html`<span class="station ${kind}">${kind.includes('is-done') && icon('check')}</span>`;
export const current = (yes, kind = 'page') => raw(yes ? `aria-current="${kind}"` : '');
export const offlineNote = () => html`<p class="offline" role="status" ${raw(navigator.onLine ? 'hidden' : '')}>${icon('cloud-off')}Kamu sedang offline. Jawaban tetap tersimpan di perangkat ini.</p>`;
export const hasPassed = (topicId) => (answersOf(topicId)[EXAM]?.best ?? 0) >= PASS;
export const listGo = (items) => html`<div class="rows">${items.map((x) => html`<a class="line" href="#/${x.to}"><span class="grow">${x.name}<small>${x.why}</small></span>${icon('arrow-right')}</a>`)}</div>`;

export const contents = (topic) => [
  ['Wajib dikuasai', topic.lessons.filter((x) => x.need).map((x) => ({ id: x.id, label: x.name, to: `topik/${topic.id}/belajar/${x.id}/1` }))],
  ['Perlu dikenal', topic.lessons.filter((x) => !x.need).map((x) => ({ id: x.id, label: x.name, to: `topik/${topic.id}/belajar/${x.id}/1` }))],
  ['Latihan', topic.problems.map((x) => ({ id: x.id, label: `${x.level}: ${x.name}`, to: `topik/${topic.id}/latihan/${x.id}` }))],
].filter(([, list]) => list.length);

// Daftar isi: hanya kelompok yang sedang dipelajari yang terbuka.
export function contentList(topic, here) {
  const answers = answersOf(topic.id);
  const groups = contents(topic);
  const at = groups.findIndex(([, list]) => list.some((x) => x.id === here));
  const open = at >= 0 ? at : Math.max(0, groups.findIndex(([, list]) => countDone(answers, list) < list.length));
  const passed = hasPassed(topic.id);
  return html`${groups.map(([title, list], g) => html`<details class="group" ${raw(g === open ? 'open' : '')}><summary><span class="grow">${title}</span><span class="secondary">${countDone(answers, list)} dari ${list.length}</span>${icon('chevron-right')}</summary>
      <div class="stops">${list.map((x) => { const done = isDone(answers, x.id); return html`<a class="stop ${done ? 'is-done' : ''}" href="#/${x.to}" ${current(x.id === here)}>${mark(done ? 'is-done' : '')}<span>${x.label}</span></a>`; })}</div></details>`)}
    <a class="group-link" href="#/topik/${topic.id}/tes"><span class="grow">Tes topik</span><span class="secondary">${passed ? `Lulus, nilai ${answers[EXAM].best}` : `Lulus dengan nilai ${PASS}`}</span>${icon('arrow-right')}</a>`;
}

// Kerangka belajar. Kepala dan kaki selalu di tempat yang sama.
const isPhone = () => matchMedia('(max-width: 720px)').matches;
export function learnShell({ topic, back, label, rail, here, body, foot, isWork = false, isText = false, clock = false }) {
  const phone = isPhone();  // Di ponsel, waktu fokus berada di dalam Isi topik supaya kepala halaman tetap lega.
  return html`<div class="t" data-lane="${topic.stage.lane}"><div class="learn ${isWork ? 'is-work' : ''}">
    <header class="learn-top"><a class="button is-subtle is-icon" href="#/${back}" aria-label="Kembali ke daftar topik">${icon('x')}</a>
      <div class="line-now"><span class="line-label">${label}</span>${rail}</div>${clock && html`<b class="clock" data-clock role="timer" aria-label="Sisa waktu"></b>`}
      ${!clock && html`${!phone && focusControls()}<button type="button" class="button is-subtle" data-open aria-label="Isi topik">${icon('route')}<span class="wide-only">Isi topik</span>${phone && html`<b data-focus-left></b>`}</button>`}${themeButton()}</header>${offlineNote()}
    ${body}<footer class="learn-foot"><div class="foot-in ${isText ? 'is-text' : ''}">${foot}</div></footer></div>
    <dialog data-contents aria-label="Isi topik"><h2>${topic.short}</h2>${!clock && phone && html`<div class="focus-row"><span class="grow">Waktu fokus</span>${focusControls()}</div>`}${contentList(topic, here)}<div class="dialog-actions"><button type="button" class="button is-quiet" data-shut>Tutup</button></div></dialog></div>`;
}
export const sayBox = html`<p class="say" data-say aria-live="polite"></p>`;

// Dipasang oleh setiap halaman belajar. Mengembalikan pembersih.
export function startShell(root, topic) {
  const box = root.querySelector('.t');
  const onClick = (event) => {
    const dialog = box.querySelector('[data-contents]');
    if (event.target.closest('[data-open]')) dialog.showModal();
    else if (event.target.closest('[data-shut]') || event.target === dialog) dialog.close();
  };
  const onNetwork = () => box.querySelectorAll('.offline').forEach((note) => { note.hidden = navigator.onLine; });
  box.addEventListener('click', onClick);
  addEventListener('online', onNetwork); addEventListener('offline', onNetwork);
  const stopTimer = trackStudyTime(rowId(topic.id));
  const left = box.querySelector('[data-focus-left]');
  const stopFocus = root.querySelector('#focus-button') ? mountFocus(root, () => { if (left) left.textContent = focus.current ? countdown(focus.secondsLeft()) : ''; }) : null;
  return () => { stopTimer(); stopFocus?.(); removeEventListener('online', onNetwork); removeEventListener('offline', onNetwork); };
}
export function say(root, text = '', kind = '') {
  const box = root.querySelector('[data-say]');
  const sign = { good: 'circle-check', bad: 'circle-x', hint: 'lightbulb' }[kind];
  if (box) render(box, html`${sign && icon(sign, kind)}<span>${md(text)}</span>`);
}

// Soal pilihan. Benar dan salah ditandai ikon, warna, dan kata.
export const choices = (quiz) => html`<div class="answers" role="group" aria-label="${quiz.q.replaceAll('`', '')}">${quiz.a.map(([text], i) => html`<button type="button" class="choice" aria-pressed="false" data-pick="${i}">${mark()}<span>${md(text)}</span></button>`)}</div>`;
export function pick(quiz, box, chosen) {
  const right = Boolean(quiz.a[chosen][1]);
  box.querySelectorAll('.choice').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === chosen));
    button.classList.toggle('is-right', i === chosen && right);
    button.classList.toggle('is-wrong', i === chosen && !right);
    render(button.querySelector('.station'), i === chosen ? icon(right ? 'check' : 'x') : '');
  });
  return { right, text: `${right ? 'Benar.' : 'Belum tepat.'} ${quiz.a[chosen][2]}` };
}

// Peraga pasangan key dan value. Baris: [key, value, tanda, value lama].
export function pairs(rows, slots = rows.length, head = ['key', 'value']) {
  const list = [...rows, ...Array(Math.max(0, slots - rows.length)).fill(null)];
  return html`<div class="kv" role="img" aria-label="${rows.map(([k, v]) => `${head[0]} ${k}, ${head[1]} ${v}`).join('; ') || 'Belum ada isi'}"><div class="pair is-head"><span>${head[0]}</span><i></i><span>${head[1]}</span></div>
    ${list.map((r) => (r ? html`<div class="pair ${r[2] ? `is-${r[2]}` : ''}"><span>${r[0]}</span><i></i><span>${r[3] && html`<s>${r[3]}</s>`}${r[1]}</span></div>` : html`<div class="pair is-empty"><span></span><i></i><span></span></div>`))}</div>`;
}
export const plainTable = (rows, kind = '') => html`<table class="plain ${kind}">${rows.map((row, i) => html`<tr>${row.map((cell) => (i ? html`<td>${md(cell)}</td>` : html`<th>${md(cell)}</th>`))}</tr>`)}</table>`;

// Tabel data dan hasil query. marks: nomor kelompok setiap baris, -1 untuk baris yang tidak ikut.
export const grid = ({ cols, nums = [], rows }, { name, marks } = {}) => html`<div class="grid-box">${name && html`<p class="grid-name"><code>${name}</code></p>`}<div class="data-scroll"><table class="grid"><thead><tr>${cols.map((c, i) => html`<th class="${nums[i] ? 'is-num' : ''}">${c}</th>`)}</tr></thead>
  <tbody>${rows.length ? rows.map((r, n) => html`<tr class="${Number.isInteger(marks?.[n]) ? (marks[n] < 0 ? 'is-off' : `is-g${marks[n] % 4}`) : ''}">${r.map((v, i) => html`<td class="${nums[i] ? 'is-num' : ''}">${v === null ? html`<i>NULL</i>` : String(v)}</td>`)}</tr>`) : html`<tr><td colspan="${cols.length}"><i>Tidak ada baris</i></td></tr>`}</tbody></table></div></div>`;
// Hasil Python berupa teks, hasil SQL berupa tabel.
export const outView = (out) => (typeof out === 'string' ? html`<pre class="${/^(ERROR|\w*Error):|\n\w*Error: /.test(out) ? 'is-error' : ''}">${out || 'Tidak ada yang ditampilkan'}</pre>` : grid(out));
export const outOf = (r) => r.grid ?? [r.out, r.error].filter(Boolean).join('\n');
