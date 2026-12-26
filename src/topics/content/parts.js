// Pembantu penulisan topik. Hasil (out dan want) tidak ditulis di sini, tetapi dihitung oleh tools/build-topic-results.js.

// Subtopik Python. see: [pertanyaan, judul kolom, banyak baris, isi awal, [[tombol, baris, program, yang ditampilkan, keterangan]]].
// Baris peraga: [kiri, kanan, tanda, nilai lama]. Tanda: on, key, value, none, gone.
// Program yang diakhiri {} dijalankan apa adanya, dengan {} diganti baris yang ditampilkan. Selain itu, barisnya dibungkus print().
export const lesson = (need, id, name, core, story, code, mean, task, fix, quiz, see, more = {}) => ({ id, need, name, core, story, code, mean, task, fix, quiz: { q: quiz[0], a: quiz.slice(1) }, visual: see, ...more, ...(more.table ? { pic: { table: more.table } } : {}) });
export const visualsOf = (lessons) => Object.fromEntries(lessons.filter((x) => x.visual).map(({ id, visual: [ask, head, slots, start, tries] }) => [id, { ask, head, slots, start,
  tries: tries.map(([chip, rows, py, expr, say]) => ({ chip, rows, expr, say, ...(py.endsWith('{}') ? { run: py.slice(0, -2) + expr } : { py }) })) }]));

// Soal. tests: [[nama, persiapan, keterangan jika salah]]. bad: jawaban salah yang harus ditolak, also: jawaban benar lain.
export const task = (id, level, name, story, data, ask, start, tests, hints, answer, why, more = {}) => ({ id, level, name, story, ...(data ? { data } : {}), ask, start, hints, answer, why, ...more,
  tests: tests.map(([title, setup, hidden]) => ({ name: title, ...(typeof setup === 'string' ? { setup } : setup), ...(hidden ? { hidden } : {}) })), ...(more.follow ? { follow: { q: more.follow[0], a: more.follow.slice(1) } } : {}) });
export const exam = (name, minutes, story, data, ask, tests, answer, why, more) => { const { id, level, hints, ...rest } = task('', '', name, story, data, ask, '', tests, [], answer, why, more); return { ...rest, minutes }; };
export const variables = (rows, note) => ({ name: 'yang tersedia', head: ['variable', 'isinya'], rows, ...(note ? { note } : {}) });
// Latihan menjelaskan, setelah tes.
export const explain = (strong, weak, weakWhy, rubric, q = 'Pewawancara bertanya, "Ceritakan cara kerjamu."') => ({ q, hint: 'Ucapkan jawabanmu dengan suara, lalu tulis ringkasannya dalam 3 sampai 5 kalimat.', strong, weak, weakWhy, rubric });
// File latihan: ditampilkan di layar, dan ditulis oleh persiapan sebelum kode dijalankan.
export const writeFile = (name, text) => `with open("${name}", "w", encoding="utf-8", newline="") as _f:\n    _f.write(${JSON.stringify(text)})`;
export const withFile = (name, text) => ({ file: { name, text }, setup: writeFile(name, text) });
