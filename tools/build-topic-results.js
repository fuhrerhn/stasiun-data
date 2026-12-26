// Menghitung hasil contoh dan kunci soal dengan Python dan PostgreSQL yang sama seperti di situs.
// Pemakaian: node tools/build-topic-results.js <id-topik> ...   Tambahkan --show untuk membaca hasilnya.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createEngines, hasError } from '../tests/support/topic-engines.js';
import { loadTopic } from '../src/topics/index.js';
import { taskList } from '../src/topics/fill.js';

const ids = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const show = process.argv.includes('--show');
const text = (out) => (typeof out === 'string' ? out.replaceAll('\n', ' ⏎ ') : `[${out.cols.join(', ')}] ${out.rows.map((r) => r.map((v) => v ?? 'NULL').join(', ')).join(' | ')}`);
const { run, marks } = await createEngines();
mkdirSync('src/topics/content/results', { recursive: true });
for (const id of ids) {
  const topic = await loadTopic(id, { bare: true });
  const results = { lessons: {}, tasks: [] };
  const log = (...a) => { if (show) console.log(...a); };
  for (const lesson of topic.lessons) {
    if (!lesson.code) continue;
    const found = { out: await run(lesson, lesson.code), want: await run(lesson, lesson.fix), tries: [] };
    log(`${lesson.id}\n   contoh ${text(found.out)}\n   tugas  ${text(found.want)}`);
    const tries = lesson.see?.tries ?? topic.visuals?.[lesson.id]?.tries ?? [];
    for (const x of tries) {
      if (lesson.see) {
        const out = await run(lesson, x.sql);
        found.tries.push({ out, ...(await marks(lesson, x, out)) });
      } else {
        const program = x.run ?? (x.show ? `${x.py}${x.expr}\nprint(${x.show})` : `${x.py}\n${x.expr.startsWith('print(') ? x.expr : `print(${x.expr})`}`);
        found.tries.push({ out: await run(lesson, program) });
      }
      log(`   ${x.chip}: ${text(found.tries.at(-1).out)}`);
    }
    results.lessons[lesson.id] = found;
  }
  for (const item of taskList(topic)) {
    const wants = [];
    if (item.answer) for (const test of item.tests) {
      const want = test.call ? test.expect : await run(item, item.answer, test);
      if (hasError(want)) console.log(`PERIKSA ${id} ${item.name}, ${test.name}: ${want}`);
      wants.push(want);
      log(`soal ${item.name}, ${test.name}: ${text(want)}`);
    }
    results.tasks.push(item.answer ? wants : item.tests.map(() => undefined));
  }
  writeFileSync(`src/topics/content/results/${id}.js`, `// Dibuat oleh tools/build-topic-results.js. Jangan diubah dengan tangan.\nexport default ${JSON.stringify(results)};\n`);
  console.log(`${id}: ${topic.lessons.length} subtopik, ${results.tasks.length} soal`);
}
process.exit(0);
