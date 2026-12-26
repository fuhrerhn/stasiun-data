// Memeriksa bentuk materi: id unik, isi lengkap, dan soal pilihan ganda yang sah.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonIds, loadSteps, SESSIONS, TRACKS, trackParts, trackSessions, MAX_STOPS, LANES } from '../src/lessons/index.js';
import { QUESTION_BANKS } from '../src/lessons/question-banks.js';
import { TABLES } from '../src/lessons/store-database.js';
import { lessonPlan } from '../src/core/lesson-plan.js';

test('setiap sesi bisa dibuka dan langkahnya lengkap', async () => {
  for (const id of Object.keys(SESSIONS)) {
    const steps = await loadSteps(id);
    assert.ok(steps.length >= (SESSIONS[id].rest ? 1 : 3), id);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: id langkah ganda`);
    for (const s of steps) {
      assert.ok(s.title, `${id}/${s.id} tanpa judul`);
      if (s.type === 'quiz') assert.ok(s.options.length >= 2 && s.answer >= 0 && s.answer < s.options.length && s.why, `${id}/${s.id}`);
      if (s.type === 'essay') assert.ok(s.question && s.key, `${id}/${s.id}`);
      if (s.type === 'adaptive') assert.ok(QUESTION_BANKS[s.bank]?.length > s.count, `${id}/${s.id}`);
      if (['sql', 'python'].includes(s.type)) assert.ok(s.hints.length && s.solution && s.starter !== undefined, `${id}/${s.id}`);
      for (const t of s.tables ?? []) assert.ok(TABLES[t], `${id}/${s.id}: tabel ${t}`);
      for (const [label, url] of s.links ?? []) assert.ok(label && /^https:\/\//.test(url), `${id}/${s.id}: tautan`);
    }
  }
});

test('jalur Data Analyst punya materi di semua sesinya', () => {
  for (const id of trackSessions(TRACKS[1])) assert.ok(lessonIds.includes(id), id);
});

test('jumlah sesi dan bagian peta', () => {
  assert.deepEqual(TRACKS.map((t) => trackSessions(t).length), [266, 18, 131, 49, 56, 12]);
  for (const track of TRACKS) for (const part of trackParts(track)) assert.ok(part.ids.length <= MAX_STOPS && part.ids.length > 0);
  for (const s of Object.values(SESSIONS)) assert.ok(LANES[s.lane]);
});

test('bank soal punya tiga tingkat dan jawabannya tersebar', () => {
  const positions = [0, 0, 0, 0];
  for (const [name, bank] of Object.entries(QUESTION_BANKS)) {
    assert.equal(new Set(bank.map((q) => q.id)).size, bank.length, name);
    for (const level of [1, 2, 3]) assert.ok(bank.filter((q) => q.level === level).length >= 3, `${name} tingkat ${level}`);
    for (const q of bank) { assert.equal(new Set(q.options).size, 4, `${name}/${q.id}`); positions[q.answer]++; }
  }
  const total = positions.reduce((a, b) => a + b);
  assert.ok(Math.max(...positions) / total < 0.4, `jawaban menumpuk: ${positions}`);
});

test('setiap review terpecah lengkap', async () => {
  const reviews = Object.entries(SESSIONS).filter(([, s]) => s.title.startsWith('Review Minggu'));
  assert.equal(reviews.length, 33);
  for (const [id, s] of reviews) {
    const steps = await loadSteps(id);
    assert.equal(steps.filter((x) => x.id.startsWith('review-')).length, 3, id);
    if (!s.goal.startsWith('Tiga bagian')) continue;
    for (const part of ['repeat', 'sql', 'career']) assert.ok(steps.some((x) => x.id === part), `${id}: ${part}`);
    assert.equal(steps.find((x) => x.id === 'repeat').detail.match(/<li>/g).length, 6, id);
  }
});

test('data publik tidak memuat jadwal pribadi', () => {
  assert.doesNotMatch(JSON.stringify([TRACKS, SESSIONS]), /umrah|20(26|27)-\d\d-\d\d|\b\d{1,2} (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)/i);
});

test('isi setiap sesi sesuai dengan jam di jadwal', async () => {
  for (const [id, session] of Object.entries(SESSIONS)) {
    if (session.rest || !session.minutes) continue;
    const ratio = lessonPlan(await loadSteps(id)).minutes / session.minutes;
    assert.ok(ratio >= 0.75 && ratio <= 1.25, `${id} ${session.title}: ${Math.round(ratio * 100)}% dari jadwal`);
  }
});

test('setiap sesi sampai akhir punya dasar teori dan latihan yang dinilai', async () => {
  for (const [id, session] of Object.entries(SESSIONS)) {
    if (session.rest || lessonIds.includes(id)) continue;
    const steps = await loadSteps(id);
    const review = session.title.startsWith('Review Minggu');
    if (!review) assert.ok(steps.some((s) => s.id === 'basics') && steps.some((s) => s.id === 'check'), `${id}: dasar teori belum ada`);
    const graded = steps.filter((s) => ['quiz', 'python', 'sql', 'adaptive'].includes(s.type)).length;
    // Sesi pengejar tunggakan sengaja hanya punya satu soal cek.
    assert.ok(graded >= (id === 'm13-s6' ? 1 : 2), `${id}: hanya ${graded} soal otomatis`);
  }
});

test('Rencana Lengkap memuat semua sesi tepat sekali', () => {
  const ids = trackSessions(TRACKS[0]);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(SESSIONS).sort());
});
