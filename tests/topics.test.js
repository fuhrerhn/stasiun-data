// Isi topik, aturan nilai, dan kunci jawaban kode.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { evaluate, sameFormula } from '../src/core/formula.js';
import { taskList } from '../src/topics/fill.js';
import { hasResults, loadTopic, READY, STAGES, TOPICS } from '../src/topics/index.js';
import { createEngines, hasError } from './support/topic-engines.js';
import { EXAM, examScore, nextExam, parts, problemScore, quizScore, topicState, toRepeat } from '../src/topics/rules.js';

const topics = await Promise.all(READY.map((t) => loadTopic(t.id)));
const engine = await createEngines();
const run = (code, setup = '') => { const r = engine.pythonRun(code, setup); return [r.text.trimEnd(), r.error ? `${r.error.type}: ${r.error.text}` : ''].filter(Boolean).join('\n'); };

test('katalog: 17 tahap, id unik dan muat di kolom database', () => {
  assert.equal(STAGES.length, 17);
  const ids = TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(`t-${id}`.length <= 30, id);
  const numbers = new Set(TOPICS.map((t) => t.no));
  for (const t of TOPICS) for (const need of t.needs) assert.ok(numbers.has(need), `${t.no} butuh ${need}`);
});

for (const topic of topics) {
  test(`${topic.no}: susunan materi lengkap`, () => {
    const ids = parts(topic).map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(!ids.includes(EXAM));
    assert.ok(topic.exams.length >= 2, 'butuh dua paket tes');
    for (const lesson of topic.lessons) assert.equal(lesson.quiz.a.filter((a) => a[1]).length, 1, lesson.id);
  });
}

for (const code of topics.filter((t) => t.kind === 'code' && !hasResults(t.id))) {
  for (const lesson of code.lessons) {
    test(`${code.id}, ${lesson.id}: contoh, tugas, dan peraga sesuai dengan Python`, () => {
      assert.equal(run(lesson.code), lesson.out);
      assert.equal(run(lesson.fix), lesson.want);
      assert.notEqual(lesson.out, lesson.want);
      const visual = code.visuals[lesson.id];
      assert.ok((visual.toggle ?? visual.tries).length >= 2, 'peraga butuh dua pilihan');
      for (const x of visual.tries ?? []) {
        const program = x.run ?? (x.show ? `${x.py}${x.expr}\nprint(${x.show})` : `${x.py}\n${x.expr.startsWith('print(') ? x.expr : `print(${x.expr})`}`);
        assert.equal(run(program), x.out, x.chip);
        assert.ok(x.rows.length <= visual.slots, `peraga ${x.chip} melebihi tempatnya`);
      }
    });
  }
  for (const problem of [...code.problems, ...code.exams]) {
    test(`${code.id}, soal ${problem.name}: kunci lolos, kode awal tidak`, () => {
      for (const t of problem.tests) assert.equal(run(problem.answer, t.setup), t.want, t.name);
      assert.ok(problem.tests.some((t) => run(problem.start ?? '', t.setup) !== t.want));
      if (problem.follow) assert.equal(problem.follow.a.filter((a) => a[1]).length, 1);
    });
  }
}

// Topik yang hasilnya dihitung otomatis: hasil tersimpan harus sama dengan hasil mesin sekarang.
for (const topic of topics.filter((t) => hasResults(t.id))) {
  test(`${topic.no}: contoh, peraga, dan tugas sesuai dengan mesinnya`, async () => {
    for (const lesson of topic.lessons) {
      const at = `${topic.id}, ${lesson.id}`;
      assert.deepEqual(await engine.run(lesson, lesson.code), lesson.out, at);
      assert.deepEqual(await engine.run(lesson, lesson.fix), lesson.want, at);
      assert.notDeepEqual(lesson.out, lesson.want, `${at}: contoh sudah menjawab tugas`);
      assert.ok(!hasError(lesson.want) && (typeof lesson.want === 'string' ? lesson.want : lesson.want.rows.length), `${at}: tugas menghasilkan error atau kosong`);
      const visual = lesson.see ?? topic.visuals[lesson.id];
      assert.ok(visual.tries.length >= 2, `${at}: peraga butuh dua pilihan`);
      for (const x of visual.tries) {
        assert.ok(x.say && x.chip, at);
        if (lesson.see) assert.deepEqual(await engine.run(lesson, x.sql), x.out, `${at}, ${x.chip}`);
        else assert.ok(x.rows.length <= visual.slots, `${at}: peraga ${x.chip} melebihi tempatnya`);
      }
    }
  });
  for (const item of taskList(topic)) {
    test(`${topic.no}, soal ${item.name}: jawaban benar diterima, jawaban salah ditolak`, async () => {
      const all = async (code) => { for (const t of item.tests) if (!await engine.passes(item, code, t)) return t.name; return ''; };
      for (const code of [item.answer, ...(item.also ?? [])]) assert.equal(await all(code), '', code);
      const wrong = [item.start ?? '', ...(item.bad ?? [])];
      for (const code of wrong) assert.notEqual(await all(code), '', `seharusnya ditolak: ${code}`);
      assert.ok(item.bad?.length, 'butuh contoh jawaban salah');
      if (item.follow) assert.equal(item.follow.a.filter((a) => a[1]).length, 1);
    });
  }
}
const code = topics.find((t) => t.id === 'dictionary');

test('lembar rumus: rumus acuan berjalan, angka yang diketik langsung ditolak', () => {
  for (const topic of topics) for (const item of [...topic.lessons, ...taskList(topic)].filter((x) => x.calc)) {
    const { rows, targets } = item.calc;
    const read = (r, c) => rows[r]?.[c] ?? null;
    for (const t of targets) {
      const { value, error } = evaluate(t.want, read);
      assert.equal(error, undefined, t.want);
      assert.ok(sameFormula(t.want.replaceAll(';', ','), t.want, rows), t.want);
      assert.ok(!sameFormula(String(value), t.want, rows) && (typeof value !== 'number' || !sameFormula(`=${value}`, t.want, rows)), `angka langsung lolos: ${t.want}`);
      for (const [, formula] of item.demo?.tries ?? []) assert.ok(!sameFormula(formula, t.want, rows), `contoh sudah menjawab tugas: ${formula}`);
    }
  }
});

test('kedua tes tabel: isian sesuai dengan data', () => {
  const [transfer, receipts] = topics.find((t) => t.id === 'kerja-data').exams;
  for (const [exam, value, who, name, limit] of [[transfer, 'jumlah', 'pengirim', 'Ayu', 100000], [receipts, 'total', 'cabang', 'Timur', 50000]]) {
    const want = Object.fromEntries(exam.inputs.map((i) => [i.id, i.want]));
    const rows = exam.sheet.rows.map((r) => ({ ...r, n: r[value] === null ? null : Number(r[value]) }));
    const over = rows.filter((r) => r.n > limit);
    assert.equal(want.empty, rows.find((r) => r.n === null).id);
    assert.equal(want.top, rows.toSorted((a, b) => b.n - a.n)[0].id);
    assert.equal(want.over, String(over.length));
    assert.equal(want.both, String(over.filter((r) => r[who] === name).length));
    // Tanpa memperbaiki jenis isi, hitungannya harus berbeda. Kalau sama, soalnya tidak menguji apa pun.
    assert.notEqual(want.over, String(exam.sheet.rows.filter((r) => typeof r[value] === 'number' && r[value] > limit).length));
  }
});

// Register formal: "periksa", bukan "cek". Yang dikecualikan hanya kode, id, dan contoh jawaban lemah yang sengaja santai.
const CASUAL = /\b(cek|dicek|mengecek|pengecekan|kalau|kenapa|walau|walaupun|pakai|dipakai|memakai|dulu|ketemu|macet|mau|bingung|oke|tebak|tebakan|sempat|aku|tapi|gimana|nggak|cuma|udah|bikin|Anda)\b/i;
const NOT_PROSE = new Set(['id', 'code', 'out', 'fix', 'want', 'py', 'run', 'expr', 'setup', 'answer', 'start', 'weak', 'stage', 'sql', 'key', 'by', 'also', 'bad', 'call', 'expect', 'text', 'tables', 'calc', 'rows', 'marks']);
const prose = (x, key) => (NOT_PROSE.has(key) ? [] : typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => prose(v, Number.isNaN(Number(k)) ? k : key)) : []);
test('id topik muat di kolom session_id database, paling panjang 30 huruf', () => {
  for (const { id } of READY) assert.ok(`t-${id}`.length <= 30, id);
});
test('bahasa: materi topik dan daftar topik memakai register formal', () => {
  for (const text of [...topics.flatMap((t) => prose(t)), ...prose(JSON.parse(readFileSync(new URL('../src/topics/catalog.json', import.meta.url), 'utf8')))]) assert.doesNotMatch(text, CASUAL);
});
test('bahasa: teks antarmuka memakai register formal', () => {
  const root = new URL('../src/', import.meta.url);
  const files = readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => /^(pages|components|core|topics\/[^/]+\.js$)/.test(f) && f.endsWith('.js'));
  assert.ok(files.length > 30);
  for (const file of files) {
    const code = readFileSync(new URL(file, root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
    const found = code.split('\n').find((line) => CASUAL.test(line));
    assert.equal(found?.trim().slice(0, 160), undefined, file);
  }
});
test('nilai: bantuan dan jawaban salah menurunkan nilai', () => {
  assert.deepEqual([quizScore(1), quizScore(2)], [100, 60]);
  assert.deepEqual([0, 1, 3, 4].map((opened) => problemScore(opened, 3)), [100, 80, 80, 40]);
  assert.deepEqual([examScore(4, 4), examScore(4, 5), examScore(3, 4)], [100, 80, 75]);
});
test('hanya tes topik yang meluluskan, dan soal berikutnya berbeda', () => {
  const full = Object.fromEntries(parts(code).map((x) => [x.id, { best: 100, tries: [{ at: 1, score: 100 }] }]));
  assert.equal(topicState({}), 'baru');
  assert.equal(topicState(full), 'berjalan');
  assert.equal(topicState({ [EXAM]: { best: 79 } }), 'berjalan');
  assert.equal(topicState({ [EXAM]: { best: 80 } }), 'lulus');
  assert.deepEqual([0, 1, 2].map((n) => nextExam({ [EXAM]: { tries: Array(n).fill({}) } }, 2)), [0, 1, 0]);
});
test('perlu diulang: hilang setelah berhasil tanpa bantuan', () => {
  const [lesson] = code.lessons;
  const [problem] = code.problems;
  const names = (answers) => toRepeat(code, answers).map((x) => x.name);
  assert.deepEqual(names({}), []);
  assert.deepEqual(names({ [lesson.id]: { best: 60, tries: [{ at: 1 }] }, [problem.id]: { best: 80, tries: [{ at: 1 }] } }), [lesson.name, problem.name]);
  assert.deepEqual(names({ [lesson.id]: { best: 100, tries: [{ at: 1 }, { at: 2 }] } }), []);
});
