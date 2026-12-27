// Hasil topik, riwayat tes, dan latihan menjelaskan jawaban.
import { html, render } from '../../core/html.js';
import { icon } from '../../components/icons.js';
import { nickname } from '../../core/store.js';
import { header, tabBar } from '../../components/header.js';
import { duration, shortDate, toKey } from '../../core/dates.js';
import { loadTopic, isReady, findTopic, TOPICS } from '../../topics/index.js';
import { answersOf, saveAnswer } from '../../topics/progress.js';
import { countDone, EXAM, FULL, isDone, PASS, parts, toRepeat } from '../../topics/rules.js';
import { grid, learnShell, listGo, md, plainTable, say, sayBox, startShell } from './shared.js';

export async function topicResultPage({ id }) {
  const topic = await loadTopic(id);
  if (!topic) return { redirect: 'belajar' };
  const answers = answersOf(id);
  const all = parts(topic);
  const history = [...(answers[EXAM]?.tries ?? [])].reverse();
  const last = history[0];
  const passed = (answers[EXAM]?.best ?? 0) >= PASS;
  const weak = toRepeat(topic, answers);
  const strong = topic.lessons.filter((x) => answers[x.id]?.best === FULL);
  const left = all.find((x) => !isDone(answers, x.id));
  const exam = last && topic.exams[last.exam];
  const following = TOPICS[TOPICS.findIndex((t) => t.id === id) + 1];
  const action = passed ? [following && isReady(following.id) ? `topik/${following.id}` : 'belajar', 'Pilih topik berikutnya'] : last ? [`topik/${id}/tes`, 'Kerjakan soal lain'] : left ? [`topik/${id}/${topic.lessons.includes(left) ? `belajar/${left.id}/1` : `latihan/${left.id}`}`, 'Lanjutkan belajar'] : [`topik/${id}/tes`, 'Ambil tes topik'];
  const name = nickname();
  const title = passed ? (name ? `${name}, kamu lulus topik ${topic.short}` : `${topic.short} lulus`) : last ? 'Belum lulus' : `Hasil sementara: ${topic.short}`;
  const about = last ? `Nilai tes terakhirmu ${last.score}. ${last.passed} dari ${last.of} ${last.tasks ? 'soal benar seluruhnya' : 'pemeriksaan lolos'}.${passed ? '' : ` Kamu lulus dengan nilai ${PASS}.`}` : `${countDone(answers, all)} dari ${all.length} bagian sudah dikerjakan.`;
  return {
    title: `Hasil ${topic.short}`,
    view: html`${header('belajar')}${tabBar('belajar')}<div class="t" data-lane="${topic.stage.lane}"><main class="page-body">
      <section class="result-head"><div><h1 tabindex="-1">${title}</h1><p class="lead">${about}</p></div><a class="button is-main" href="#/${action[0]}">${action[1]}${icon('arrow-right')}</a></section>
      ${exam?.tasks && taskReview(id, exam, last)}
      ${exam && !exam.tasks && html`<section><h2>Pembahasan: ${exam.name}</h2>${exam.answer && html`<pre class="expect">${exam.answer}</pre>`}<p class="note">${md(exam.why)}</p>${exam.explain && html`<a class="text-go" href="#/topik/${id}/jelaskan/${last.exam + 1}">Berlatih menjelaskan jawaban ini</a>`}</section>`}
      <div class="home-bottom"><section><h2>Sudah dikuasai</h2>${strong.length ? html`<ul class="known">${strong.map((x) => html`<li>${icon('check', 'good')}${x.name}</li>`)}</ul>` : html`<p class="empty">Belum ada subtopik yang dijawab benar pada percobaan pertama.</p>`}</section>
        <section><h2>Perlu dipelajari kembali</h2>${weak.length ? listGo(weak) : html`<p class="empty">Tidak ada subtopik yang perlu dipelajari kembali.</p>`}
        ${history.length > 0 && html`<h2 class="is-later">Riwayat tes</h2><div class="rows">${history.map((h) => html`<div class="line is-static"><span class="grow">${topic.exams[h.exam]?.name ?? 'Tes topik'}<small>${shortDate(toKey(new Date(h.at)))}, ${duration(h.seconds)}</small></span><b>${h.score}</b></div>`)}</div>`}</section></div>
      <section><h2>Rangkuman</h2>${plainTable([['Keperluan', 'Cara'], ...topic.summary], 'is-sum')}</section></main></div>`,
  };
}

// Pembahasan tes berisi beberapa soal. Soal yang belum benar menunjuk ke topik yang perlu dipelajari kembali.
function taskReview(id, exam, last) {
  const weak = exam.tasks.filter((task, i) => last.tasks?.[i] && last.tasks[i].passed < last.tasks[i].of);
  const links = [...new Set(weak.map((task) => task.topic))].map((id) => ({ name: findTopic(id).title, why: `Topik ${findTopic(id).no}`, to: `topik/${id}` }));
  return html`${links.length > 0 && html`<section><h2>Topik yang perlu dipelajari kembali</h2>${listGo(links)}</section>`}
    <section><h2>Pembahasan: ${exam.name}</h2>${exam.tasks.map((task, i) => { const got = last.tasks?.[i]; const full = got?.passed === got?.of; return html`<details class="group review"><summary>${icon(full ? 'circle-check' : 'circle-x', full ? 'good' : 'bad')}<span class="grow">Soal ${i + 1}: ${task.name}</span><span class="secondary">${got ? `${got.passed} dari ${got.of}` : ''}</span>${icon('chevron-right')}</summary>
      <pre class="expect">${task.answer}</pre><p class="note">${md(task.why)}</p>${typeof task.tests[0].want === 'object' && task.tests[0].want ? grid(task.tests[0].want) : ''}</details>`; })}${exam.explain && html`<a class="text-go" href="#/topik/${id}/jelaskan/${last.exam + 1}">Berlatih menjelaskan jawabanmu</a>`}</section>`;
}

export async function topicExplainPage({ id, exam: number }) {
  const topic = await loadTopic(id);
  const explain = topic?.exams[Number(number) - 1]?.explain;
  if (!explain) return { redirect: topic ? `topik/${id}` : 'belajar' };
  const key = `jelaskan-${number}`;
  return {
    title: 'Jelaskan jawabanmu',
    view: learnShell({
      topic, back: `topik/${id}`, label: topic.short, isText: true,
      body: html`<main class="learn-main"><div class="learn-in is-text"><h1 tabindex="-1">Ceritakan cara kerjamu</h1><p class="lead">${explain.hint}</p><textarea class="textarea" aria-label="Penjelasanmu">${answersOf(id)[key]?.value ?? ''}</textarea><div data-more></div></div></main>`,
      foot: html`${sayBox}<button type="button" class="button is-main" data-compare>Bandingkan jawaban</button>`,
    }),
    mount(root) {
      const field = root.querySelector('textarea');
      say(root, 'Latihan ini tidak memengaruhi nilai.', 'hint');
      field.addEventListener('input', () => saveAnswer(id, key, { value: field.value }));
      root.querySelector('[data-compare]').addEventListener('click', (event) => {
        if (field.value.trim().split(/\s+/).length < 12) { say(root, 'Tulis minimal dua kalimat agar jawabannya dapat dibandingkan.', 'hint'); return; }
        say(root, 'Centang hal yang sudah ada di jawabanmu. Penilaian ini dilakukan secara mandiri.', 'hint');
        const link = document.createElement('a');
        link.className = 'button is-main'; link.href = `#/topik/${id}/hasil`; link.textContent = 'Lihat hasil topik';
        event.currentTarget.replaceWith(link); link.focus();
        render(root.querySelector('[data-more]'), html`<div class="compare"><div><h2>Jawaban yang kuat</h2><p>${explain.strong}</p></div><div><h2>Jawaban yang lemah</h2><p>${explain.weak}</p><p class="note">${explain.weakWhy}</p></div></div><h2>Periksa jawaban</h2>${explain.rubric.map((r) => html`<label class="tick"><input type="checkbox"><span>${r}</span></label>`)}`);
      });
      return startShell(root, topic);
    },
  };
}
