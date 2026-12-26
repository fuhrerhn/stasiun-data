// Jadwal semua jalur per bulan, dengan jam belajar pekan ini.
import { html, raw } from '../core/html.js';
import { state, updateProfile } from '../core/store.js';
import { addDays, capitalize, clock, dayName, duration, longDate, monthName, numberWord, shortDate, startOfWeek, today } from '../core/dates.js';
import { overdueSessions } from '../core/schedule.js';
import { activeTrack, isFinished, trackStatus } from '../core/journey.js';
import { SESSIONS } from '../lessons/index.js';
import { showPage } from '../core/router.js';
import { header, tabBar } from '../components/header.js';
import { icon } from '../components/icons.js';
import { pageHead, station } from '../components/parts.js';
import { openDialog, toast } from '../components/overlays.js';
import { shiftNow } from './home.js';

const secondsOn = (day) => Object.values(state.progress).reduce((sum, row) => sum + (row.daily_seconds?.[day] ?? 0), 0);

export function schedulePage(params, query) {
  const schedule = state.profile.schedule ?? {};
  const status = trackStatus(activeTrack());
  const now = today();
  const items = Object.entries(schedule.sessions ?? {}).filter(([id]) => SESSIONS[id])
    .map(([id, [date, start]]) => ({ id, date, start, title: SESSIONS[id].title, lane: SESSIONS[id].lane, minutes: SESSIONS[id].minutes }));
  const events = (schedule.events ?? []).map((e) => ({ ...e, date: e.from, start: e.start ?? '00:00', isEvent: true }));
  const all = [...items, ...events].sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));

  // Dua bulan tampil berdampingan. Bulan pertama adalah bulan berjalan.
  const months = [...new Set(all.map((i) => i.date.slice(0, 7)))];
  const wanted = query.get('bulan') ?? now.slice(0, 7);
  const found = months.findIndex((m) => m >= wanted);
  const at = Math.max(0, found < 0 ? months.length - 1 : found);
  const pair = months.slice(at, at + 2);

  const monday = startOfWeek(now);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => ({
    day, done: secondsOn(day), target: items.filter((i) => i.date === day).reduce((sum, i) => sum + i.minutes * 60, 0) }));
  const sum = (key) => week.reduce((total, d) => total + d[key], 0);
  const late = overdueSessions(status.ids, schedule, isFinished, now).length;

  return {
    title: 'Jadwal',
    view: html`${header('jadwal', { old: true })}${tabBar('')}<main class="page">
      ${pageHead({
        title: 'Jadwal belajar',
        about: late ? `${capitalize(numberWord(late))} sesi melewati jadwalnya. Kerjakan berurutan, atau geser semuanya mulai hari ini.`
          : status.next && schedule.sessions?.[status.next] ? `Berikutnya: ${SESSIONS[status.next].title}, ${longDate(schedule.sessions[status.next][0])} pukul ${clock(schedule.sessions[status.next][1])}.` : 'Tidak ada sesi yang menunggu di jalur ini.',
        stats: [[duration(sum('target')), 'Rencana pekan ini'], [duration(sum('done')), 'Sudah dikerjakan']],
        action: late > 0 && html`<button type="button" class="button" data-shift>${icon('calendar-clock')}Geser jadwal</button>`,
      })}
      <h2 class="section-title" style="padding-top:20px">Jam belajar pekan ini</h2>
      <div class="week">${week.map(({ day, done, target }) => {
        const percent = target ? Math.min(100, Math.round((done / target) * 100)) : done ? 100 : 0;
        return html`<div><div class="bar" role="img" aria-label="${dayName(day)}: ${duration(done)} dari ${duration(target)}"><i style="width:${percent}%"></i></div>
          <p>${day === now ? html`<b>Hari ini</b>` : dayName(day)}</p><p class="muted">${done >= 60 ? duration(done) : target ? 'Belum mulai' : 'Tanpa sesi'}${target > 0 && html`<br>Target ${duration(target)}`}</p></div>`;
      })}</div>
      ${months.length > 2 && html`<div class="map-parts" style="padding-top:24px"><b></b>
        <a class="button is-quiet is-icon" ${raw(at ? '' : 'hidden')} href="#/jadwal?bulan=${months[Math.max(0, at - 1)]}" aria-label="Bulan sebelumnya">${icon('chevron-left')}</a>
        <a class="button is-quiet is-icon" ${raw(at + 2 < months.length ? '' : 'hidden')} href="#/jadwal?bulan=${months[Math.min(months.length - 1, at + 1)]}" aria-label="Bulan berikutnya">${icon('chevron-right')}</a></div>`}
      <div class="two-columns" style="padding-top:${months.length > 2 ? 0 : 20}px">${pair.map((month) => html`<div>
        <h2 class="section-title">${monthName(`${month}-01`)} ${month.slice(0, 4)}</h2>
        ${all.filter((i) => i.date.startsWith(month)).map((item) => (item.isEvent ? eventRow(item) : sessionRow(item, status.next, now)))}</div>`)}</div></main>`,
    mount(root) {
      root.querySelector('[data-shift]')?.addEventListener('click', () => shiftNow(status.ids));
      root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editDate(b.dataset.edit)));
    },
  };
}

const sessionRow = (item, next, now) => html`<div class="row schedule-row ${item.id === next ? 'is-now' : ''}">
  ${station(isFinished(item.id) ? 'done' : item.id === next ? 'current' : '', item.lane)}
  <span class="date">${item.date === now ? 'Hari ini' : shortDate(item.date).replace(/ \w+$/, '')}</span>
  <a class="grow" href="#/sesi/${item.id}">${item.title}</a><span class="muted">${clock(item.start)}</span>
  <button type="button" class="button is-subtle is-icon" data-edit="${item.id}" aria-label="Ubah jadwal ${item.title}">${icon('pencil')}</button></div>`;

const eventRow = (event) => html`<div class="row schedule-row">${icon(event.icon === 'plane' ? 'plane' : 'calendar-clock')}
  <span class="date">${event.from === event.to ? shortDate(event.from).replace(/ \w+$/, '') : `${Number(event.from.slice(8))}–${Number(event.to.slice(8))}`}</span>
  <b class="grow">${event.label}</b><span class="muted">${event.note ?? clock(event.start)}</span></div>`;

async function editDate(id) {
  const before = state.profile.schedule;
  const [date, start, end] = before.sessions[id];
  let values = null;
  const answer = await openDialog({
    title: SESSIONS[id].title,
    body: html`<div class="two-columns" style="padding-top:12px;gap:16px"><label class="field"><span>Tanggal</span><input type="date" name="date" value="${date}" required></label>
      <label class="field"><span>Jam mulai</span><input type="time" name="start" value="${start}" required></label></div>`,
    actions: [{ label: 'Simpan jadwal', value: 'save' }, { label: 'Batal', value: 'cancel' }],
    onOpen(dialog) {
      const read = () => { values = { date: dialog.querySelector('[name="date"]').value, start: dialog.querySelector('[name="start"]').value }; };
      read();
      dialog.addEventListener('input', read);
    },
  });
  if (answer !== 'save' || !values.date || !values.start) return;
  if (values.date === date && values.start === start) return;
  const minutes = SESSIONS[id].minutes;
  const [h, m] = values.start.split(':').map(Number);
  const total = Math.min(h * 60 + m + minutes, 23 * 60 + 59);
  const newEnd = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  updateProfile({ schedule: { ...before, sessions: { ...before.sessions, [id]: [values.date, values.start, newEnd ?? end] } } });
  toast(`Jadwal dipindah ke ${longDate(values.date)} pukul ${clock(values.start)}.`, { undo() { updateProfile({ schedule: before }); showPage(); } });
  showPage();
}
