// Pilihan jalur belajar dan isi setiap jalur.
import { html, raw } from '../core/html.js';
import { state, updateProfile } from '../core/store.js';
import { planTrack } from '../core/schedule.js';
import { today, monthName, toDate } from '../core/dates.js';
import { go } from '../core/router.js';
import { dateOf, isFinished, trackStatus } from '../core/journey.js';
import { getTrack, SESSIONS, stageParts, TRACKS, trackParts, trackSessions } from '../lessons/index.js';
import { header, tabBar } from '../components/header.js';
import { avatar } from '../components/avatar.js';
import { icon } from '../components/icons.js';
import { miniLine, pageHead } from '../components/parts.js';
import { toast } from '../components/overlays.js';

// Pindah jalur. Jalur tanpa tanggal langsung dibuatkan jadwal mulai hari ini.
export function chooseTrack(id) {
  const ids = trackSessions(getTrack(id));
  const schedule = state.profile.schedule ?? {};
  const missing = ids.filter((sid) => !schedule.sessions?.[sid] && !isFinished(sid));
  const patch = { track: id };
  if (missing.length) {
    patch.schedule = { ...schedule, sessions: { ...schedule.sessions, ...planTrack(missing, SESSIONS, today(), schedule.events) } };
  }
  updateProfile(patch);
}

export function tracksPage() {
  const active = state.profile.track;
  return {
    title: 'Pilih jalur belajar',
    view: html`${header('', { old: true })}${tabBar('')}<main class="page">
      ${pageHead({ title: 'Pilih jalur belajar', about: 'Progres setiap jalur disimpan terpisah. Kamu bisa berpindah jalur kapan saja.' })}
      <div class="board" style="--rows:${TRACKS.length}">${TRACKS.map((track) => {
        const s = trackStatus(track);
        const isActive = track.id === active;
        const text = s.done ? `${s.done} dari ${s.total} sesi selesai.${s.next ? ` Berikutnya: ${SESSIONS[s.next].title}.` : ''}` : `${s.total} sesi. ${track.advice}`;
        return html`<div><div><h2>${track.name}</h2><p class="secondary">${track.about}</p></div>
          <div>${miniLine(s.done, s.total, track.color, isActive ? avatar(state.profile.character, 40, true) : '')}<p class="secondary">${text}</p></div>
          ${isActive ? html`<a class="button" href="#/materi-lama">Lanjutkan</a>`
            : !active && track.id === 'full-plan' ? html`<button type="button" class="button" data-track="${track.id}">Mulai jalur</button>`
            : html`<a class="button is-quiet" href="#/jalur/${track.id}">Lihat isi</a>`}</div>`;
      })}</div></main>`,
    mount(root) {
      root.querySelector('[data-track]')?.addEventListener('click', (event) => { chooseTrack(event.currentTarget.dataset.track); go('materi-lama'); });
    },
  };
}

const period = (ids) => {
  const days = ids.map((id) => dateOf(id)?.[0]).filter(Boolean).sort();
  if (!days.length) return 'jadwal dibuat saat jalur dipilih';
  const text = (key) => `${toDate(key).getDate()} ${monthName(key)}`;
  return `${text(days[0])} sampai ${text(days.at(-1))} ${days.at(-1).slice(0, 4)}`;
};

export function trackDetailPage({ id }) {
  const track = getTrack(id);
  if (!track) return { redirect: 'jalur' };
  const isActive = state.profile.track === id;
  const total = trackSessions(track).length;
  const parts = trackParts(track);
  return {
    title: track.name,
    view: html`${header('', { old: true })}${tabBar('')}<main class="page">
      ${pageHead({
        title: track.name,
        about: `${total} sesi${track.stages.length > 1 ? ` dalam ${track.stages.length} tahap` : ''}. ${track.advice}`,
        action: html`<div class="inline"><a class="button is-quiet" href="#/jalur">${icon('arrow-left')}Semua jalur</a>
          ${isActive ? html`<a class="button" href="#/materi-lama">Lanjutkan</a>` : html`<button type="button" class="button" data-choose>Pilih jalur ini</button>`}</div>`,
      })}
      <div class="board" style="--rows:${Math.max(track.stages.length, 4)}">${track.stages.map((stage) => {
        const chunks = stageParts(stage);
        const done = stage.sessions.filter(isFinished).length;
        const partIndex = parts.findIndex((p) => p.stage === stage.name);
        return html`<div><div><h2>${stage.name}</h2><p class="secondary">${stage.about}</p></div>
          <div>${miniLine(done, stage.sessions.length, track.color)}
            <p class="secondary">${stage.sessions.length} sesi${chunks.length > 1 ? `, dibagi menjadi ${chunks.length} bagian` : ''}, ${period(stage.sessions)}</p></div>
          <a class="button is-quiet" href="#/peta/${track.id}/${partIndex + 1}">Buka peta</a></div>`;
      })}</div></main>`,
    mount(root) {
      root.querySelector('[data-choose]')?.addEventListener('click', () => {
        chooseTrack(id);
        toast(`Jalur ${track.name} dipilih.`);
        go('materi-lama');
      });
    },
  };
}

// Dipakai beranda dan halaman peta tahap untuk menulis pilihan bagian.
export const partPicker = (track, parts, index) => parts.length > 1 && html`<div class="map-parts"><b>${parts[index].label}</b>
  <a class="button is-quiet is-icon" ${raw(index ? '' : 'hidden')} href="#/peta/${track.id}/${index}" aria-label="Bagian sebelumnya">${icon('chevron-left')}</a>
  <a class="button is-quiet is-icon" ${raw(index < parts.length - 1 ? '' : 'hidden')} href="#/peta/${track.id}/${index + 2}" aria-label="Bagian berikutnya">${icon('chevron-right')}</a></div>`;
