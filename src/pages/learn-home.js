// Beranda: satu ajakan utama, posisi di tahap ini, lalu yang perlu dipelajari kembali.
import { html } from '../core/html.js';
import { nickname, state } from '../core/store.js';
import { header, tabBar } from '../components/header.js';
import { avatarSvg } from '../components/avatar.js';
import { icon } from '../components/icons.js';
import { raw } from '../core/html.js';
import { isReady, loadTopic, STAGES } from '../topics/index.js';
import { answersOf, currentTopic, hasOldProgress, lastPlace, startedTopics, stateOf } from '../topics/progress.js';
import { countDone, firstPlace, parts, toRepeat } from '../topics/rules.js';
import { listGo, mark, offlineNote, pairs, plainTable } from './topic/shared.js';

const face = () => raw(`<svg class="face" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="33" fill="var(--ink)"/><svg x="3" y="3" width="60" height="60" viewBox="0 0 66 66"><clipPath id="muka"><circle cx="33" cy="33" r="33"/></clipPath><g clip-path="url(#muka)">${avatarSvg(state.profile.character)}</g></svg></svg>`);
const cover = (topic) => (topic.cover.rows ? pairs(topic.cover.rows, undefined, topic.cover.head) : plainTable(topic.cover.table, 'is-cover'));

// Rel satu tahap. Hanya posisi sekarang dan berikutnya yang diberi nama.
function stageRail(stage, hereId) {
  const here = stage.topics.findIndex((t) => t.id === hereId);
  const passed = stage.topics.map((t) => isReady(t.id) && stateOf(t.id) === 'lulus');
  return html`<ol class="journey">${stage.topics.map((topic, i) => {
    const kind = i === here ? 'is-now' : `${passed[i] ? 'is-done' : ''} ${i === here + 1 ? 'is-next' : ''} ${passed[i] && i === here - 1 ? 'is-last-done' : ''}`;
    const note = isReady(topic.id) ? 'Berikutnya' : 'Berikutnya, belum tersedia';
    return html`<li class="${kind}">${i === here && face()}${mark(passed[i] ? 'is-done' : '')}<span class="journey-name">${i === here ? html`<b>${topic.title}</b><small>Posisi saat ini</small>` : i === here + 1 ? html`${topic.title}<small>${note}</small>` : html`<span class="visually-hidden">${topic.title}, ${passed[i] ? 'lulus' : 'belum'}</span>`}</span></li>`;
  })}</ol>`;
}

export async function learnHomePage() {
  const now = currentTopic();
  const topic = now && await loadTopic(now.id);
  const started = await Promise.all(startedTopics().map((t) => loadTopic(t.id)));
  const weak = started.flatMap((t) => toRepeat(t, answersOf(t.id)));
  const stage = topic?.stage ?? STAGES[0];
  const fresh = topic && stateOf(topic.id) === 'baru';
  const all = topic ? parts(topic) : [];
  const done = topic ? countDone(answersOf(topic.id), all) : 0;
  const complete = topic && done === all.length;
  const place = topic && (complete ? `topik/${topic.id}/tes` : lastPlace(topic.id) ?? firstPlace(topic));
  return {
    title: 'Beranda',
    view: html`${header('beranda')}${tabBar('beranda')}<div class="t" data-lane="${stage.lane}">${offlineNote()}<main class="page-body">
      ${topic ? html`<section class="now"><div class="now-text"><p class="secondary">${nickname() ? `Selamat datang, ${nickname()}` : `Tahap ${stage.no}`}</p><h1 tabindex="-1">${topic.short}</h1>
          <p class="lead">${fresh ? topic.lead : complete ? all.length ? 'Semua materi dan latihan sudah dikerjakan. Langkah terakhir adalah tes topik.' : 'Tes ini belum lulus. Percobaan berikutnya menggunakan soal lain.' : `${done} dari ${all.length} bagian selesai.`}</p>
          <a class="button is-main" href="#/${place}">${fresh ? 'Mulai topik ini' : complete ? 'Lanjut ke tes topik' : 'Lanjutkan belajar'}${icon('arrow-right')}</a></div>${cover(topic)}</section>`
        : html`<section class="now"><div class="now-text"><h1 tabindex="-1">Semua topik yang tersedia sudah lulus</h1><p class="lead">Topik berikutnya belum tersedia. Sementara itu, kamu dapat mempelajari kembali subtopik yang belum dikuasai atau membuka materi lama.</p><a class="button is-main" href="#/belajar">Lihat semua topik${icon('arrow-right')}</a></div></section>`}
      ${topic && html`<section><div class="section-head"><h2>Tahap ${stage.no}, ${stage.name}</h2><a class="text-go" href="#/belajar">Semua topik</a></div>${stageRail(stage, topic.id)}</section>`}
      <section class="home-bottom"><div><h2>Perlu dipelajari kembali</h2>${weak.length ? listGo(weak.slice(0, 3)) : html`<p class="empty">Belum ada. Subtopik yang jawabannya belum tepat akan muncul di sini.</p>`}</div>
        <div><h2>Materi lama</h2>${listGo([{ name: 'Sesi per tanggal', why: hasOldProgress() ? 'Progres dan jawaban sebelumnya tetap tersimpan' : '266 sesi dari susunan sebelumnya', to: 'materi-lama' }])}</div></section></main></div>`,
    mount(root) {
      const note = root.querySelector('.offline');
      const update = () => { note.hidden = navigator.onLine; };
      addEventListener('online', update); addEventListener('offline', update);
      return () => { removeEventListener('online', update); removeEventListener('offline', update); };
    },
  };
}
