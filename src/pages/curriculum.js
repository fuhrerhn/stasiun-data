// Semua tahap, isi satu tahap, dan isi satu topik.
import { html } from '../core/html.js';
import { header, tabBar } from '../components/header.js';
import { icon } from '../components/icons.js';
import { findTopic, isReady, loadTopic, STAGES } from '../topics/index.js';
import { answersOf, currentTopic, lastPlace, stateOf } from '../topics/progress.js';
import { countDone, EXAM, isDone, parts } from '../topics/rules.js';
import { contentList, current, mark } from './topic/shared.js';

const LABELS = { py: 'Py', sql: 'SQL' };
const emblem = (stage, small = '') => html`<span class="emblem ${small}" data-lane="${stage.lane}">${LABELS[stage.lane] ?? stage.no}</span>`;
const passed = (stage) => stage.topics.filter((t) => isReady(t.id) && stateOf(t.id) === 'lulus').length;
const ready = (stage) => stage.topics.filter((t) => isReady(t.id)).length;

export function curriculumPage() {
  const here = currentTopic()?.stage.no;
  const group = (list) => html`<div class="rows">${list.map((stage) => html`<a class="line is-stage" data-lane="${stage.lane}" href="#/tahap/${stage.no}" ${current(stage.no === here, 'step')}>${emblem(stage, 'is-small')}
    <span class="grow">${stage.no}. ${stage.name}<small>${stage.topics.length} topik${ready(stage) ? `, ${ready(stage)} tersedia` : ', belum tersedia'}${passed(stage) ? `, ${passed(stage)} lulus` : ''}</small></span>${stage.no === here && html`<b class="here">Posisi saat ini</b>`}${icon('arrow-right')}</a>`)}</div>`;
  return {
    title: 'Belajar',
    view: html`${header('belajar')}${tabBar('belajar')}<div class="t" data-lane="py"><main class="page-body is-narrow"><div><h1 tabindex="-1">Semua tahap</h1><p class="lead">Pelajari secara berurutan dari atas. Topik yang sudah dikuasai dapat dilewati melalui tes.</p></div>
      ${group(STAGES.filter((s) => !s.optional))}<h2>Pilihan setelah tahap inti</h2>${group(STAGES.filter((s) => s.optional))}
      <h2>Materi lama</h2><div class="rows"><a class="line" href="#/materi-lama"><span class="grow">Sesi per tanggal<small>Susunan sebelumnya. Progres dan jawaban tetap tersimpan.</small></span>${icon('arrow-right')}</a></div></main></div>`,
  };
}

export async function stagePage({ no, tab }) {
  const stage = STAGES[Number(no) - 1];
  if (!stage) return { redirect: 'belajar' };
  const now = currentTopic();
  const open = stage.topics.find((t) => t.id === now?.id) ?? stage.topics.find((t) => isReady(t.id));
  return showStage(stage, open?.id, tab === 'latihan');
}
export async function topicPage({ id }) {
  const topic = findTopic(id);
  return topic ? showStage(topic.stage, id, false) : { redirect: 'belajar' };
}

async function showStage(stage, openId, isPractice) {
  const topics = await Promise.all(stage.topics.map(async (t) => ({ ...t, content: await loadTopic(t.id) })));
  return {
    title: stage.name,
    view: html`${header('belajar')}${tabBar('belajar')}<div class="t" data-lane="${stage.lane}"><section class="track-head"><div class="track-in">${emblem(stage)}<div class="grow"><h1 tabindex="-1">${stage.name}</h1><p>${passed(stage)} dari ${stage.topics.length} topik lulus</p></div></div>
      <nav class="track-in tabs" aria-label="Isi tahap"><a href="#/tahap/${stage.no}" ${current(!isPractice)}>${icon('book-open')}Belajar</a><a href="#/tahap/${stage.no}/latihan" ${current(isPractice)}>${icon('pencil')}Latihan</a></nav></section>
      <main class="page-body is-narrow">${isPractice ? practice(topics) : html`<p class="about">${stage.about}</p><ol class="topics">${topics.map((t) => topicRow(t, openId))}</ol>`}</main></div>`,
  };
}

function topicRow(topic, openId) {
  const { content } = topic;
  if (!content) return html`<li><span class="station"></span><div class="topic-text"><span>${topic.no} ${topic.title}</span><small>Belum tersedia. ${topic.out}.</small></div></li>`;
  const isPassed = stateOf(topic.id) === 'lulus';
  const answers = answersOf(topic.id);
  const all = parts(content);
  const done = countDone(answers, all);
  if (topic.id !== openId) return html`<li class="${isPassed ? 'is-done' : ''}">${mark(isPassed ? 'is-done' : '')}<a class="topic-text is-link" href="#/topik/${topic.id}"><span>${topic.no} ${topic.title}</span><small>${isPassed ? `Lulus, nilai ${answers[EXAM].best}` : done ? `${done} dari ${all.length} bagian selesai` : 'Tersedia'}</small></a></li>`;
  const needs = topic.needs.map((no) => findByNo(no)).filter(Boolean);
  const place = lastPlace(topic.id);
  return html`<li class="is-now ${isPassed ? 'is-done' : ''}">${mark(isPassed ? 'is-done' : '')}<div class="topic-text"><div class="open-topic"><h2>${topic.no} ${topic.title}</h2>
    <div class="open-head"><p class="secondary grow">${topic.out}. ${needs.length > 0 && `Memerlukan topik ${needs.map((t) => t.no).join(', ')}.`}</p><a class="button is-main" href="#/${place ?? `topik/${topic.id}/belajar/${content.lessons[0].id}/1`}">${place ? 'Lanjutkan belajar' : 'Mulai topik ini'}${icon('arrow-right')}</a></div>
    ${contentList(content)}${Object.keys(answers).length > 0 && html`<a class="group-link" href="#/topik/${topic.id}/hasil"><span class="grow">Hasil dan rangkuman</span>${icon('arrow-right')}</a>`}</div></div></li>`;
}
const findByNo = (no) => STAGES.flatMap((s) => s.topics).find((t) => t.no === no);

function practice(topics) {
  const list = topics.filter((t) => t.content);
  if (!list.length) return html`<p class="empty">Latihan di tahap ini belum tersedia.</p>`;
  return html`${list.map((t) => { const answers = answersOf(t.id); return html`<h2>${t.no} ${t.content.short}</h2><div class="rows">${t.content.problems.map((p) => html`<a class="line" href="#/topik/${t.id}/latihan/${p.id}">${mark(isDone(answers, p.id) ? 'is-done' : '')}<span class="grow">${p.name}<small>${p.level}${isDone(answers, p.id) ? `, nilai ${answers[p.id].best}` : ''}</small></span>${icon('arrow-right')}</a>`)}
    <a class="line" href="#/topik/${t.id}/tes">${mark(stateOf(t.id) === 'lulus' ? 'is-done' : '')}<span class="grow">Tes topik<small>${t.content.exams[0].minutes} menit tanpa petunjuk</small></span>${icon('arrow-right')}</a></div>`; })}`;
}
