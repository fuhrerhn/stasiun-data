// Beranda: satu ajakan utama, peta rel, nilai singkat, dan soal yang perlu diulang.
import { html } from '../core/html.js';
import { getRow, state, updateProfile } from '../core/store.js';
import { overdueSessions, shiftSchedule } from '../core/schedule.js';
import { capitalize, clock, daysBetween, duration, longDate, numberWord, today } from '../core/dates.js';
import { activeTrack, currentPart, dateOf, isFinished, isStarted, laneScores, stopsFor, trackStatus, weakQuestions } from '../core/journey.js';
import { getTrack, loadSteps, SESSIONS, trackParts } from '../lessons/index.js';
import { showPage } from '../core/router.js';
import { header, tabBar } from '../components/header.js';
import { mountMap, railList, railMap } from '../components/rail-map.js';
import { icon } from '../components/icons.js';
import { gradeRows, legend, pageHead, questionRow } from '../components/parts.js';
import { toast } from '../components/overlays.js';
import { partPicker } from './tracks.js';
import { lessonPlan, stepMinutes, TYPE_ICONS } from '../core/lesson-plan.js';
import { bestScore, isScored } from '../core/scoring.js';

const isNarrow = () => innerWidth < 1024;

function mapSection(track, parts, index, status) {
  const stops = stopsFor(parts[index].ids);
  const here = parts[index].ids.indexOf(status.next);
  // Bagian lain di jalur ini: semuanya sudah lewat, atau semuanya belum.
  const firstOpen = stops.findIndex((s) => !s.done);
  const current = here >= 0 ? here : firstOpen < 0 ? stops.length : -1;
  const options = { stops, current, character: state.profile.character, todayKey: today(), partKey: `${track.id}/${index}`,
    endLabel: index === parts.length - 1 ? 'Akhir jalur' : parts.length > 1 ? 'Akhir bagian' : '' };
  return { options, view: html`${partPicker(track, parts, index)}${isNarrow() ? railList(options) : html`${legend}${railMap(options)}`}` };
}

// Rincian isi sesi berikutnya, supaya jelas apa yang dipelajari hari itu.
async function sessionOutline(id) {
  const steps = await loadSteps(id);
  const { answers, step: reached } = getRow(id);
  const plan = lessonPlan(steps);
  const isDone = (step, i) => (isScored(step) ? bestScore(answers[step.id]) !== null : Boolean(answers[step.id]?.done) || i < reached);
  return html`<h2 class="section-title">Isi sesi ini</h2>
    <p class="secondary" style="padding-bottom:12px">${plan.summary}. Sekitar ${duration(plan.minutes * 60)} jika dikerjakan pelan-pelan.</p>
    ${steps.map((step, i) => html`<a class="row" href="#/sesi/${id}/${i + 1}">${icon(isDone(step, i) ? 'check' : TYPE_ICONS[step.type])}
      <span class="grow ${isDone(step, i) ? 'secondary' : ''}">${step.title}</span><span class="muted">${stepMinutes(step)} menit</span></a>`)}`;
}

// Kalimat di bawah judul menyesuaikan keadaan: pertama kali, sedang berjalan, terjadwal, atau terlambat.
async function heroText(id, status) {
  const [day, start] = dateOf(id) ?? [];
  const { minutes, rest } = SESSIONS[id];
  if (rest) return `Hari libur${day ? `, ${longDate(day)}` : ''}. Tandai selesai untuk melanjutkan.`;
  const row = getRow(id);
  if (isStarted(id)) {
    const steps = await loadSteps(id);
    const left = Math.max(5, Math.round((minutes * (1 - row.step / steps.length)) / 5) * 5);
    return `Kamu berhenti di langkah ${row.step + 1} dari ${steps.length}. Perkiraan sisa ${duration(left * 60)}.`;
  }
  const first = status.done ? '' : Object.keys(state.progress).some(isFinished) ? 'Ini sesi pertama di jalur ini. ' : 'Ini sesi pertamamu. ';
  if (!day) return `${first}Perkiraan waktu ${duration(minutes * 60)}.`;
  const gap = daysBetween(today(), day);
  const hour = Number(start.slice(0, 2));
  const when = gap === 0 ? (hour >= 18 ? 'malam ini' : 'hari ini') : gap === 1 ? 'besok' : longDate(day);
  if (gap < 0) return `${first}Jadwalnya ${longDate(day)}. Kamu tetap bisa mengerjakannya sekarang.`;
  return `${first}Jadwalnya ${when} pukul ${clock(start)}, sekitar ${duration(minutes * 60)}.`;
}

export async function homePage() {
  const track = activeTrack();
  const status = trackStatus(track);
  const { parts, index } = currentPart(track);
  const map = mapSection(track, parts, index, status);
  const weak = await weakQuestions(status.finished);
  const late = overdueSessions(status.ids, state.profile.schedule ?? {}, isFinished, today());
  const stats = [[`${status.done} dari ${status.total}`, 'Sesi selesai'], ...(status.average === null ? [] : [[status.average, 'Rata-rata nilai']])];
  const { next } = status;

  const head = next
    ? pageHead({ title: SESSIONS[next].title, about: await heroText(next, status), stats,
        action: html`<a class="button" href="#/sesi/${next}">${icon('play')}${isStarted(next) ? 'Lanjutkan sesi' : status.done ? 'Mulai sesi' : 'Mulai sesi pertama'}</a>` })
    : pageHead({ title: `Jalur ${track.name} selesai`, about: 'Semua stasiun sudah kamu lewati. Ulangi soal terlemah, atau lanjut ke jalur berikutnya.', stats,
        action: html`<a class="button" href="#/jalur">Pilih jalur berikutnya${icon('arrow-right')}</a>` });

  return {
    title: 'Materi lama',
    view: html`${header('materi-lama', { old: true })}${tabBar('')}<main class="page">${head}
      ${late.length > 0 && html`<div class="notice">${icon('calendar-clock')}<span class="grow"><b>${capitalize(numberWord(late.length))} sesi melewati jadwalnya.</b>
        <span class="secondary">Kerjakan berurutan, atau geser semua sesi mulai hari ini. Urutannya tidak berubah.</span></span>
        <button type="button" class="button is-outline" data-shift>Geser jadwal</button></div>`}
      ${map.view}
      <div class="two-columns"><div>${next && await sessionOutline(next)}</div>
        <div><h2 class="section-title">Nilai per kategori</h2>${status.done
          ? gradeRows(laneScores(status.ids).filter((l) => l.score !== null), true)
          : html`<p class="empty-note">Belum ada nilai. Nilai pertamamu muncul setelah satu sesi selesai.</p>`}
          <h2 class="section-title">Perlu dipelajari kembali</h2>${weak.length ? weak.slice(0, 3).map(questionRow)
          : html`<p class="empty-note">${status.done ? 'Tidak ada soal yang perlu diulang.' : 'Belum ada soal. Soal yang kamu jawab dengan bantuan akan dikumpulkan di sini.'}</p>`}</div></div></main>`,
    mount(root) {
      root.querySelector('[data-shift]')?.addEventListener('click', () => shiftNow(status.ids));
      const stop = mountMap(root, map.options);
      return stop;
    },
  };
}

// Geser jadwal, dengan tombol urungkan.
export function shiftNow(ids) {
  const before = state.profile.schedule;
  const { schedule, days, moved } = shiftSchedule(ids, before, isFinished, today());
  if (!moved) { toast('Belum ada sesi yang terlambat, jadi jadwal tidak perlu digeser.'); return; }
  updateProfile({ schedule });
  toast(`${capitalize(numberWord(moved))} sesi digeser ${numberWord(days)} hari.`, {
    undo() { updateProfile({ schedule: before }); showPage(); },
  });
  showPage();
}

// Peta satu bagian jalur, dibuka dari isi jalur.
export function mapPage({ track: trackId, part }) {
  const track = getTrack(trackId);
  const parts = track && trackParts(track);
  const index = Number(part) - 1;
  if (!parts?.[index]) return { redirect: 'jalur' };
  const status = trackStatus(track);
  const map = mapSection(track, parts, index, status);
  const ids = parts[index].ids;
  const scores = laneScores(ids).filter((l) => l.score !== null);
  return {
    title: parts[index].label,
    view: html`${header('', { old: true })}${tabBar('')}<main class="page">
      ${pageHead({ title: parts[index].stage, about: `Jalur ${track.name}. Pilih stasiun untuk membuka sesinya.`,
        stats: [[`${ids.filter(isFinished).length} dari ${ids.length}`, 'Sesi selesai']],
        action: html`<a class="button is-quiet" href="#/jalur/${track.id}">${icon('arrow-left')}Isi jalur</a>` })}
      ${map.view}${scores.length > 0 && html`<h2 class="section-title">Nilai per kategori</h2>${gradeRows(scores, true)}`}</main>`,
    mount: (root) => mountMap(root, map.options),
  };
}
