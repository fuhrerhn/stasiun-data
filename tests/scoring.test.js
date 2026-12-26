import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptiveScore, maxScore, nextLevel, pickQuestion, sessionScore, startRetry } from '../src/core/scoring.js';
import { overdueSessions, planTrack, shiftSchedule } from '../src/core/schedule.js';
import { mergeRow } from '../src/core/merge.js';
import { duration, longDate, shortDate, startOfWeek } from '../src/core/dates.js';
import { parseReview } from '../src/lessons/guided-session.js';
import { wrapTitle } from '../src/components/rail-map.js';

test('batas nilai mengikuti bantuan', () => {
  assert.equal(maxScore({}), 100);
  assert.equal(maxScore({ hints: 1 }), 80);
  assert.equal(maxScore({ hints: 2, solution: true }), 40);
});
test('nilai sesi: soal yang dilewati bernilai 0, materi tidak dihitung', () => {
  const steps = [{ id: 'r', type: 'read' }, { id: 'a', type: 'sql' }, { id: 'b', type: 'quiz' }, { id: 'c', type: 'essay' }];
  assert.equal(sessionScore(steps, { a: { best: 100 }, b: { best: 80 } }), 60);
  assert.equal(sessionScore([steps[0]], {}), null);
});
test('mengulang di hari yang sama tidak menghapus batas nilai', () => {
  const answer = { best: 40, solution: true, hints: 1, helpDay: '2026-12-24' };
  assert.equal(maxScore(startRetry(answer, '2026-12-24')), 40);
  assert.equal(maxScore(startRetry(answer, '2026-12-25')), 100);
  assert.equal(startRetry(answer, '2026-12-25').best, 40);
});
test('latihan bertingkat', () => {
  assert.equal(nextLevel(3, true), 3);
  assert.equal(nextLevel(1, false), 1);
  const bank = [{ id: 'x', level: 1 }, { id: 'y', level: 3 }];
  assert.equal(pickQuestion(bank, ['x'], 1).id, 'y');
  assert.equal(pickQuestion(bank, ['x', 'y'], 1), null);
  assert.equal(adaptiveScore([{ level: 3, correct: true }, { level: 1, correct: false }]), 75);
});
test('geser jadwal menjaga urutan dan melompati hari libur', () => {
  const schedule = { sessions: { a: ['2027-01-10', '19:30', '21:30'], b: ['2027-01-12', '19:30', '21:30'], c: ['2027-01-13', '09:00', '11:00'] },
    events: [{ from: '2027-01-14', to: '2027-01-28', label: 'Libur' }] };
  const none = () => false;
  assert.deepEqual(overdueSessions(['a', 'b', 'c'], schedule, none, '2027-01-12'), ['a']);
  const moved = shiftSchedule(['a', 'b', 'c'], schedule, none, '2027-01-11');
  assert.equal(moved.days, 1);
  assert.deepEqual(['a', 'b', 'c'].map((id) => moved.schedule.sessions[id][0]), ['2027-01-11', '2027-01-13', '2027-01-29']);
  assert.equal(schedule.sessions.a[0], '2027-01-10');
  assert.equal(shiftSchedule(['a'], schedule, none, '2027-01-01').moved, 0);
});
test('jadwal awal: malam di hari kerja, pagi di akhir pekan', () => {
  const plan = planTrack(['a', 'b'], { a: { minutes: 120 }, b: { minutes: 180 } }, '2026-12-25');
  assert.deepEqual(plan, { a: ['2026-12-25', '19:30', '21:30'], b: ['2026-12-26', '09:00', '12:00'] });
});
test('menggabungkan progres dari dua perangkat', () => {
  const server = { session_id: 's', status: 'finished', finished_at: 'x', updated_at: '2', answers: { a: { best: 100, value: 'lama', at: 1 }, b: { best: 80, at: 1 } }, daily_seconds: { d1: 60 } };
  const local = { session_id: 's', status: 'active', updated_at: '3', answers: { a: { best: 40, value: 'baru', at: 2 } }, daily_seconds: { d1: 30, d2: 10 } };
  const m = mergeRow(server, local);
  assert.equal(m.status, 'finished');
  assert.deepEqual(m.answers.a, { best: 100, value: 'baru', at: 2 });
  assert.equal(m.answers.b.best, 80);
  assert.equal(m.seconds, 70);
});
test('penulisan tanggal dan waktu', () => {
  assert.equal(longDate('2026-12-24'), 'Kamis, 24 Desember');
  assert.equal(shortDate('2027-01-02'), 'Sab, 2 Jan');
  assert.equal(duration(6600), '1 jam 50 menit');
  assert.equal(duration(7200), '2 jam');
  assert.equal(startOfWeek('2026-12-27'), '2026-12-21');
});
test('pertanyaan tinjauan dipisahkan dan nama topik dibagi rapi', () => {
  const three = parseReview('Tiga bagian. (A) Jawab tanpa catatan: (1) Apa artinya? (2) Sebutkan 1 contoh. (3) Kapan dipakai? Lalu ulangi 3 pertanyaan review minggu 4 dan 7. (B) SQL berbatas waktu: JOIN dan GROUP BY. (C) Kirim lamaran.');
  assert.deepEqual(three, { questions: ['Apa artinya?', 'Sebutkan 1 contoh.', 'Kapan dipakai?'], repeatWeeks: ['4', '7'], sqlTopic: 'JOIN dan GROUP BY', career: 'Kirim lamaran.', after: '' });
  assert.equal(parseReview('Pelajari regresi linear.'), null);
  const r = parseReview('Jawab tanpa melihat catatan: (1) Apa target? (2) Kenapa split waktu? (3) Kolom mana bocor? Setelah itu, kerjakan soal SQL.');
  assert.deepEqual(r.questions, ['Apa target?', 'Kenapa split waktu?', 'Kolom mana bocor?']);
  assert.equal(r.after, 'kerjakan soal SQL.');
  assert.deepEqual(wrapTitle('CTE dan Window Function'), ['CTE dan Window', 'Function']);
});
