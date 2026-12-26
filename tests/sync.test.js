// Dua perangkat memakai akun yang sama. Jawaban di salah satunya tidak boleh hilang.
import test, { after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startShared } from './support/two-devices.js';

let shared; const opened = [];
beforeEach(async () => { shared?.close(); shared = await startShared(); });
after(() => { opened.forEach((d) => d.clearUser()); shared.close(); });
const device = async (memory) => { const d = await shared.device(memory); opened.push(d); return d; };
const keys = (row) => Object.keys(row.answers).sort().join();

test('jawaban dari laptop dan ponsel sama-sama bertahan', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateAnswer('m1-s1', 'q1', { value: 1, best: 100 }); await phone.flush();
  laptop.updateAnswer('m1-s1', 'q2', { value: 2, best: 80 }); await laptop.flush();
  assert.equal(keys(await shared.row('m1-s1')), 'q1,q2');
  await phone.pull();
  assert.equal(keys(phone.getRow('m1-s1')), 'q1,q2');
  assert.equal(keys(laptop.getRow('m1-s1')), 'q1,q2');
});
test('jawaban yang ditulis saat luring digabung setelah tersambung', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateAnswer('m1-s1', 'awal', { value: 0 }); await phone.flush(); await laptop.pull();
  laptop.link.online = false;
  laptop.updateAnswer('m1-s1', 'q2', { value: 2 }); await laptop.flush();
  assert.equal(laptop.state.sync, 'offline');
  phone.updateAnswer('m1-s1', 'q1', { value: 1 }); await phone.flush();
  laptop.link.online = true; await laptop.flush();
  assert.equal(keys(await shared.row('m1-s1')), 'awal,q1,q2');
  assert.equal(laptop.hasUnsaved(), false);
});
test('laptop ditutup saat luring, lalu dibuka lagi', async () => {
  const memory = new Map(); const laptop = await device(memory); const phone = await device();
  laptop.link.online = false;
  laptop.updateAnswer('m1-s1', 'q2', { value: 2 }); await laptop.flush(); laptop.clearUser();
  phone.updateAnswer('m1-s1', 'q1', { value: 1 }); await phone.flush();
  const reopened = await device(memory); await reopened.flush();
  assert.equal(keys(await shared.row('m1-s1')), 'q1,q2');
});
test('dua kiriman pada saat yang sama', async () => {
  const laptop = await device(); const phone = await device();
  for (let round = 0; round < 8; round++) {
    laptop.updateAnswer('m1-s1', `l${round}`, { value: round }); phone.updateAnswer('m1-s1', `p${round}`, { value: round });
    await Promise.all([laptop.flush(), phone.flush()]);
  }
  while (laptop.hasUnsaved() || phone.hasUnsaved()) await Promise.all([laptop.flush(), phone.flush()]);
  assert.equal(Object.keys((await shared.row('m1-s1')).answers).length, 16);
});
test('ponsel mengirim tepat di antara laptop membaca dan menulis', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateAnswer('m1-s1', 'awal', { value: 0 }); await phone.flush(); await laptop.pull();
  let once = true;
  laptop.link.before = async (method) => {
    if (method === 'GET' || !once) return;
    once = false; phone.updateAnswer('m1-s1', 'q1', { value: 1 }); await phone.flush();
  };
  laptop.updateAnswer('m1-s1', 'q2', { value: 2 }); await laptop.flush();
  while (laptop.hasUnsaved()) await laptop.flush();
  assert.equal(once, false);
  assert.equal(keys(await shared.row('m1-s1')), 'awal,q1,q2');
});
test('jawaban baru yang diketik saat pengiriman tidak hilang', async () => {
  const laptop = await device();
  laptop.updateAnswer('m1-s1', 'q1', { value: 1 }); await laptop.flush();
  let once = true;
  laptop.link.before = async (method) => { if (method !== 'GET' && once) { once = false; laptop.updateAnswer('m1-s1', 'q3', { value: 3 }); } };
  laptop.updateAnswer('m1-s1', 'q2', { value: 2 }); await laptop.flush();
  assert.equal(laptop.hasUnsaved(), true);
  while (laptop.hasUnsaved()) await laptop.flush();
  assert.equal(keys(await shared.row('m1-s1')), 'q1,q2,q3');
});
test('tersimpan di server tetapi balasannya putus, lalu dikirim ulang', async () => {
  const laptop = await device();
  laptop.updateRow('m1-s1', { notes: 'catatan', seconds: 60, daily_seconds: { '2026-12-27': 60 } });
  let once = true;
  laptop.link.after = async (method) => { if (method !== 'GET' && once) { once = false; return true; } return false; };
  await laptop.flush(); assert.equal(laptop.hasUnsaved(), true);
  while (laptop.hasUnsaved()) await laptop.flush();
  const row = await shared.row('m1-s1');
  assert.equal(row.notes, 'catatan'); assert.equal(row.seconds, 60);
});
test('status selesai, nilai terbaik, catatan, dan waktu tidak tertimpa', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateRow('m1-s1', { status: 'finished', score: 90, finished_at: '2026-12-27T01:00:00.000Z', notes: 'dari ponsel', seconds: 300, daily_seconds: { '2026-12-26': 300 } });
  phone.updateAnswer('m1-s1', 'q1', { best: 100 }); await phone.flush();
  laptop.updateRow('m1-s1', { seconds: 60, daily_seconds: { '2026-12-27': 60 } });
  laptop.updateAnswer('m1-s1', 'q1', { best: 40 }); await laptop.flush();
  const row = await shared.row('m1-s1');
  assert.equal(row.status, 'finished'); assert.equal(Number(row.score), 90); assert.equal(row.answers.q1.best, 100);
  assert.equal(row.notes, 'dari ponsel'); assert.equal(row.seconds, 360);
});
test('catatan yang diubah di dua perangkat disimpan keduanya', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateRow('m1-s1', { notes: 'awal' }); await phone.flush(); await laptop.pull();
  phone.updateRow('m1-s1', { notes: 'ide dari ponsel' }); await phone.flush();
  laptop.updateRow('m1-s1', { notes: 'ide dari laptop' }); await laptop.flush();
  const { notes } = await shared.row('m1-s1');
  assert.match(notes, /ide dari ponsel/); assert.match(notes, /ide dari laptop/);
});
test('riwayat percobaan dari dua perangkat digabung', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateAnswer('t-dictionary', 'dasar', { tries: [{ at: 1, score: 40 }] }); await phone.flush();
  laptop.updateAnswer('t-dictionary', 'dasar', { tries: [{ at: 2, score: 100 }] }); await laptop.flush();
  assert.deepEqual((await shared.row('t-dictionary')).answers.dasar.tries.map((a) => a.score), [40, 100]);
});
test('jadwal yang diubah di dua perangkat digabung per sesi', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateProfile({ schedule: { sessions: { a: ['2026-12-28', '09:00'], b: ['2026-12-29', '09:00'] } } }); await phone.flush(); await laptop.pull();
  phone.updateProfile({ schedule: { sessions: { a: ['2027-01-01', '09:00'], b: ['2026-12-29', '09:00'] } } }); await phone.flush();
  laptop.updateProfile({ schedule: { sessions: { a: ['2026-12-28', '09:00'], b: ['2027-01-02', '09:00'] } } }); await laptop.flush();
  const { schedule } = await shared.profile();
  assert.equal(schedule.sessions.a[0], '2027-01-01'); assert.equal(schedule.sessions.b[0], '2027-01-02');
});
test('jawaban lama dengan jumlah percobaan berupa angka tetap bisa digabung', async () => {
  const laptop = await device(); const phone = await device();
  phone.updateAnswer('m1-s1', 'c1', { attempts: 3, best: 80 }); await phone.flush();
  laptop.updateAnswer('m1-s1', 'c1', { attempts: 1, best: 100 }); await laptop.flush();
  const { c1 } = (await shared.row('m1-s1')).answers;
  assert.equal(c1.best, 100); assert.equal(typeof c1.attempts, 'number'); assert.equal(laptop.hasUnsaved(), false);
});

test('riwayat soal adaptif dari materi lama tidak menyusut saat digabung', async () => {
  const { mergeAnswers } = await import('../src/core/merge.js');
  const history = [{ id: 'a', choice: 1, correct: true, level: 1 }, { id: 'b', choice: 0, correct: false, level: 2 }];
  const merged = mergeAnswers({ latihan: { history, at: 1 } }, { latihan: { history, at: 2 } });
  assert.deepEqual(merged.latihan.history, history);
});
