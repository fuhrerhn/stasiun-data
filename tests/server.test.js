// Memeriksa akun, undangan, kode pemulihan, dan aturan akses antarpengguna.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { createLocalSupabase } from './support/local-supabase.js';

const PORT = 4391;
const origin = `http://localhost:${PORT}`;
const local = await createLocalSupabase(origin);
const server = createServer(async (req, res) => { if (!await local.handle(req, res)) res.writeHead(404).end(); });
await new Promise((resolve) => server.listen(PORT, resolve));
after(() => { server.closeAllConnections(); server.close(); });

const client = () => createClient(origin, 'kunci-lokal', { auth: { persistSession: false, autoRefreshToken: false } });
const email = (name) => `${name}@users.stasiun-data.invalid`;
async function account(body, from = client()) {
  const { data, error } = await from.functions.invoke('account', { body });
  return error ? { status: error.context.status, ...(await error.context.json()) } : { status: 200, ...data };
}
async function signedIn(name, password) {
  const c = client();
  const { error } = await c.auth.signInWithPassword({ email: email(name), password });
  assert.equal(error, null);
  return c;
}

await local.addInvite('pemilik', true);
await local.addInvite('tamu-1');
await local.addInvite('tamu-2');
await local.setTemplate({ sessions: { 'm1-s1': ['2030-01-01', '19:30', '21:30'] } });
let ownerCode;

test('pendaftaran ditolak tanpa undangan yang sah', async () => {
  const r = await account({ action: 'register', inviteCode: 'asal', username: 'penyusup', password: 'sandi-uji-123' });
  assert.equal(r.status, 400);
  assert.match(r.message, /Undangan tidak berlaku/);
});
test('kesalahan isian tidak menghabiskan undangan', async () => {
  assert.equal((await account({ action: 'register', inviteCode: 'pemilik', username: 'A!', password: 'sandi-uji-123' })).status, 400);
  assert.equal((await account({ action: 'register', inviteCode: 'pemilik', username: 'uji_satu', password: 'pendek' })).status, 400);
  const ok = await account({ action: 'register', inviteCode: 'pemilik', username: 'Uji_Satu', password: 'sandi-uji-123' });
  assert.equal(ok.status, 200);
  assert.equal(ok.username, 'uji_satu');
  assert.match(ok.recoveryCode, /^[a-z2-9]{5}(-[a-z2-9]{5}){3}$/);
  ownerCode = ok.recoveryCode;
});
test('undangan hanya berlaku sekali, dan nama yang sama ditolak tanpa menghabiskan undangan', async () => {
  assert.match((await account({ action: 'register', inviteCode: 'pemilik', username: 'uji_dua', password: 'sandi-uji-123' })).message, /sudah dipakai/);
  assert.equal((await account({ action: 'register', inviteCode: 'tamu-1', username: 'uji_satu', password: 'sandi-uji-123' })).status, 409);
  assert.equal((await account({ action: 'register', inviteCode: 'tamu-1', username: 'uji_dua', password: 'sandi-uji-123' })).status, 200);
});
test('jadwal pribadi hanya masuk ke akun pemilik', async () => {
  const get = async (name) => (await (await signedIn(name, 'sandi-uji-123')).from('profiles').select('*').maybeSingle()).data;
  assert.ok((await get('uji_satu')).schedule.sessions['m1-s1']);
  assert.deepEqual((await get('uji_dua')).schedule, {});
});
test('pengguna hanya melihat dan mengubah datanya sendiri', async () => {
  const [a, b] = [await signedIn('uji_satu', 'sandi-uji-123'), await signedIn('uji_dua', 'sandi-uji-123')];
  const idA = (await a.auth.getUser()).data.user.id;
  const idB = (await b.auth.getUser()).data.user.id;
  assert.equal((await a.from('session_progress').upsert({ user_id: idA, session_id: 'm1-s1', step: 2 }, { onConflict: 'user_id,session_id' })).error, null);
  assert.equal((await a.from('session_progress').upsert({ user_id: idA, session_id: 'm1-s1', step: 5 }, { onConflict: 'user_id,session_id' })).error, null);
  assert.equal((await a.from('session_progress').select('*')).data[0].step, 5);
  assert.deepEqual((await b.from('session_progress').select('*')).data, []);
  assert.ok((await b.from('session_progress').upsert({ user_id: idA, session_id: 'm1-s1', step: 9 }, { onConflict: 'user_id,session_id' })).error);
  await b.from('profiles').update({ track: 'risk-fraud' }).eq('id', idA);
  assert.equal((await a.from('profiles').select('track').maybeSingle()).data.track, null);
  assert.equal((await b.from('profiles').select('id')).data.length, 1);
  assert.ok((await b.from('profiles').update({ is_owner: true }).eq('id', idB)).error, 'tidak boleh menjadikan diri sendiri pemilik');
});
test('tabel rahasia dan pengunjung tanpa akun ditolak', async () => {
  const b = await signedIn('uji_dua', 'sandi-uji-123');
  for (const table of ['invitations', 'recovery_codes', 'schedule_templates']) assert.ok((await b.from(table).select('*')).error, table);
  for (const table of ['profiles', 'session_progress']) assert.ok((await client().from(table).select('*')).error, table);
});
test('akun tanpa profil tidak bisa menyimpan apa pun', async () => {
  await local.db.query("insert into auth.users values ('00000000-0000-4000-8000-000000000001', $1, encode(sha256('x'), 'hex'))", [email('liar')]);
  const c = await signedIn('liar', 'x');
  assert.ok((await c.from('session_progress').insert({ user_id: '00000000-0000-4000-8000-000000000001', session_id: 'm1-s1' })).error);
  assert.ok((await c.from('profiles').insert({ id: '00000000-0000-4000-8000-000000000001', username: 'liar' })).error);
});
test('hanya pemilik yang bisa mengundang', async () => {
  assert.equal((await account({ action: 'create-invite' })).status, 401);
  assert.equal((await account({ action: 'create-invite' }, await signedIn('uji_dua', 'sandi-uji-123'))).status, 403);
  const invite = await account({ action: 'create-invite' }, await signedIn('uji_satu', 'sandi-uji-123'));
  assert.equal(invite.status, 200);
  assert.equal((await account({ action: 'register', inviteCode: invite.inviteCode, username: 'uji_tiga', password: 'sandi-uji-123' })).status, 200);
});
test('kode pemulihan mengganti kata sandi, lalu hangus', async () => {
  const r = await account({ action: 'reset-password', username: 'uji_satu', recoveryCode: ownerCode.toUpperCase().replaceAll('-', ' '), newPassword: 'sandi-baru-456' });
  assert.equal(r.status, 200);
  await signedIn('uji_satu', 'sandi-baru-456');
  assert.ok((await client().auth.signInWithPassword({ email: email('uji_satu'), password: 'sandi-uji-123' })).error);
  assert.equal((await account({ action: 'reset-password', username: 'uji_satu', recoveryCode: ownerCode, newPassword: 'sandi-lain-789' })).status, 400);
});
test('lima kali salah kode mengunci pemulihan sementara', async () => {
  const attempt = () => account({ action: 'reset-password', username: 'uji_dua', recoveryCode: 'salah', newPassword: 'sandi-uji-123' });
  for (let i = 0; i < 5; i++) assert.equal((await attempt()).status, 400);
  assert.equal((await attempt()).status, 429);
  assert.equal((await account({ action: 'reset-password', username: 'tidak_ada', recoveryCode: 'salah', newPassword: 'sandi-uji-123' })).message, 'Nama pengguna atau kode pemulihan salah.');
});
test('penjaga harian boleh dipanggil tanpa akun', async () => {
  assert.equal((await client().rpc('heartbeat')).error, null);
});
