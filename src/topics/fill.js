// Melengkapi isi topik: bahasa dan tabel bawaan, lalu hasil yang sudah dihitung.
export const taskList = (topic) => [...topic.problems, ...topic.exams.flatMap((exam) => exam.tasks ?? [exam])];

export function fill(topic, results) {
  const own = (item) => ({ ...item, lang: item.lang ?? topic.lang ?? 'python', tables: item.tables ?? topic.tables ?? [] });
  const full = {
    ...topic,
    lessons: topic.lessons.map(own),
    problems: topic.problems.map(own),
    exams: topic.exams.map((exam) => (exam.tasks ? { ...exam, tasks: exam.tasks.map(own) } : own(exam))),
  };
  if (!results) return full;
  const visuals = { ...full.visuals };
  for (const lesson of full.lessons) {
    const found = results.lessons[lesson.id];
    if (!found) continue;
    Object.assign(lesson, { out: found.out, want: found.want });
    const add = (tries) => tries.map((x, i) => ({ ...x, ...found.tries[i] }));
    if (lesson.see) lesson.see = { ...lesson.see, tries: add(lesson.see.tries) };
    else if (visuals[lesson.id]) visuals[lesson.id] = { ...visuals[lesson.id], tries: add(visuals[lesson.id].tries) };
  }
  taskList(full).forEach((item, i) => { if (results.tasks[i]) item.tests = item.tests.map((test, n) => ({ ...test, want: results.tasks[i][n] })); });
  return { ...full, visuals };
}
