// Penyimpanan data pengguna.
// Urutannya selalu: ubah data di memori, simpan di perangkat, lalu kirim ke database.
// Jika koneksi putus, perubahan menunggu di perangkat dan dikirim saat tersambung lagi.
import { supabase } from './supabase.js';
import { mergeChanges, mergeRow } from './merge.js';

export const state = {
  user: null,
  profile: null,
  progress: {},      // { "m1-s1": baris session_progress }
  sync: 'saved',     // saved | saving | offline
  savedAt: null,
};

// Nama panggilan diisi sendiri di menu akun. Selama kosong, judul tampil tanpa nama.
export const NAME_LENGTH = 30;
export const nickname = () => String(state.profile?.settings?.name ?? '').trim().slice(0, NAME_LENGTH);

const PROFILE_FIELDS = ['track', 'character', 'schedule', 'scratchpad', 'settings'];
let dirtySessions = new Set();
let dirtyFields = new Set();
// Isi sebelum diubah di perangkat ini, supaya perubahan dari perangkat lain bisa dikenali.
let notesBefore = {};
let profileBefore = {};
let flushTimer = null;
let flushing = null;
let sending = null;  // Pembatal untuk pengiriman yang sedang berjalan.

// Jeda sebelum mencoba lagi: 1,5 detik, 3, 6, dan seterusnya sampai 30 detik.
const FIRST_RETRY = 1500;
const LAST_RETRY = 30000;
let retryDelay = FIRST_RETRY;

// ---------- Pemberitahuan perubahan status simpan
const listeners = new Set();
export function onSyncChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function setSync(sync) {
  state.sync = sync;
  if (sync === 'saved') state.savedAt = new Date();
  listeners.forEach((listener) => listener(state));
}

// ---------- Salinan di perangkat
const cacheKey = (userId) => `stasiun-data:${userId}`;
function saveLocal() {
  try {
    localStorage.setItem(cacheKey(state.user.id), JSON.stringify({
      profile: state.profile, progress: state.progress,
      dirtySessions: [...dirtySessions], dirtyFields: [...dirtyFields], notesBefore, profileBefore,
    }));
  } catch { /* Penyimpanan perangkat penuh. Database tetap menjadi salinan utama. */ }
}
function readLocal(userId) {
  try { return JSON.parse(localStorage.getItem(cacheKey(userId))) ?? null; } catch { return null; }
}

// ---------- Memuat data setelah masuk
export async function loadUser(user) {
  const local = readLocal(user.id);
  state.user = user;
  state.profile = local?.profile ?? null;
  state.progress = local?.progress ?? {};
  dirtySessions = new Set(local?.dirtySessions ?? []);
  dirtyFields = new Set(local?.dirtyFields ?? []);
  notesBefore = local?.notesBefore ?? {};
  profileBefore = local?.profileBefore ?? {};
  try {
    await pull();
  } catch (error) {
    if (error.missingProfile || !state.profile) { clearUser(); throw error; }
    setSync('offline');  // Pakai salinan di perangkat dulu.
  }
  if (hasUnsaved()) scheduleFlush(0);
}

// Ambil data terbaru dari database dan gabungkan dengan perubahan yang belum terkirim.
export async function pull() {
  const [profile, progress] = await Promise.all([
    supabase.from('profiles').select('id, username, is_owner, track, character, schedule, scratchpad, settings').maybeSingle(),
    supabase.from('session_progress').select('*'),
  ]);
  const failure = profile.error ?? progress.error;
  if (failure) throw new Error('Data belum bisa dimuat. Periksa koneksi internetmu, lalu coba lagi.');
  if (!profile.data) {
    throw Object.assign(new Error('Akun ini belum terdaftar. Gunakan tautan undangan untuk mendaftar.'), { missingProfile: true });
  }
  const merged = { ...profile.data };
  dirtyFields.forEach((field) => { merged[field] = mergeField(field, merged[field]); });
  state.profile = merged;

  const rows = {};
  progress.data.forEach((row) => {
    const local = state.progress[row.session_id];
    rows[row.session_id] = dirtySessions.has(row.session_id) ? mergeRow(row, local, notesBefore[row.session_id]) : row;
  });
  dirtySessions.forEach((id) => { rows[id] ??= state.progress[id]; });
  state.progress = rows;
  saveLocal();
  if (!hasUnsaved()) setSync('saved');
}

// Bagian profil yang diubah di sini digabung dengan isi server.
function mergeField(field, server) {
  const local = state.profile?.[field] ?? server;
  return field in profileBefore ? mergeChanges(profileBefore[field], server, local) : local;
}

export function clearUser() {
  clearTimeout(flushTimer);
  Object.assign(state, { user: null, profile: null, progress: {}, sync: 'saved', savedAt: null });
  dirtySessions = new Set();
  dirtyFields = new Set();
  notesBefore = {};
  profileBefore = {};
}
export function forgetDevice(userId) { localStorage.removeItem(cacheKey(userId)); }

// ---------- Membaca dan mengubah
export const emptyRow = (id) => ({
  session_id: id, status: 'active', step: 0, answers: {}, notes: '',
  seconds: 0, daily_seconds: {}, score: null, finished_at: null,
});
export const getRow = (id) => state.progress[id] ?? emptyRow(id);
export const hasUnsaved = () => dirtySessions.size > 0 || dirtyFields.size > 0;

export function updateRow(id, patch) {
  if (!dirtySessions.has(id)) notesBefore[id] = getRow(id).notes ?? '';
  state.progress[id] = { ...getRow(id), ...patch, updated_at: new Date().toISOString() };
  dirtySessions.add(id);
  saveLocal();
  scheduleFlush();
}

export function updateAnswer(sessionId, stepId, patch) {
  const row = getRow(sessionId);
  const answer = { ...row.answers[stepId], ...patch, at: Date.now() };
  updateRow(sessionId, { answers: { ...row.answers, [stepId]: answer } });
  return answer;
}

export function updateProfile(patch) {
  Object.keys(patch).filter((f) => PROFILE_FIELDS.includes(f)).forEach((f) => {
    if (!dirtyFields.has(f)) profileBefore[f] = structuredClone(state.profile[f] ?? null);
    dirtyFields.add(f);
  });
  Object.assign(state.profile, patch);
  saveLocal();
  scheduleFlush();
}

// ---------- Mengirim ke database
// Ketikan beruntun dikumpulkan dulu sebentar supaya tidak mengirim tiap huruf,
// tetapi perubahan tertua tidak pernah menunggu lebih dari lima detik.
const LONGEST_WAIT = 5000;
let waitingSince = null;
function scheduleFlush(delay = 900) {
  clearTimeout(flushTimer);
  waitingSince ??= Date.now();
  delay = Math.min(delay, Math.max(0, waitingSince + LONGEST_WAIT - Date.now()));
  if (state.sync !== 'saving') setSync('saving');
  flushTimer = setTimeout(flush, delay);
}

export function flush() {
  flushing ??= send().finally(() => { flushing = null; });
  return flushing;
}

// Satu sesi dikirim dalam tiga langkah: ambil versi server, gabungkan, lalu tulis
// hanya jika server belum berubah sejak diambil. Jika perangkat lain lebih dulu
// menulis, tidak ada yang ditimpa dan langkahnya diulang.
const TABLE = 'session_progress';
const MAX_ROUNDS = 6;

async function sendSessions(ids, signal) {
  let waiting = ids;
  for (let round = 0; waiting.length; round++) {
    if (round === MAX_ROUNDS) throw new Error('Perangkat lain sedang menyimpan sesi yang sama.');
    const { data, error } = await supabase.from(TABLE).select('*').in('session_id', waiting).retry(false).abortSignal(signal);
    if (error) throw error;
    const server = Object.fromEntries(data.map((row) => [row.session_id, row]));
    const written = await Promise.all(waiting.map((id) => sendSession(id, server[id], signal)));
    waiting = waiting.filter((id, i) => !written[i]);
  }
}

async function sendSession(id, server, signal) {
  const local = state.progress[id];
  if (!local || !state.user) return true;
  const row = { ...(server ? mergeRow(server, local, notesBefore[id]) : local), user_id: state.user.id };
  // updated_at menjadi penanda versi, jadi harus selalu berubah setiap kali ditulis.
  if (server && Date.parse(row.updated_at) === Date.parse(server.updated_at)) {
    row.updated_at = new Date(Date.parse(server.updated_at) + 1).toISOString();
  }
  const table = supabase.from(TABLE);
  const { data, error } = await (server
    ? table.update(row).eq('user_id', row.user_id).eq('session_id', id).eq('updated_at', server.updated_at)
    : table.upsert(row, { onConflict: 'user_id,session_id', ignoreDuplicates: true })
  ).select('session_id').retry(false).abortSignal(signal);
  if (error) throw error;
  if (!data.length) return false;
  if (!state.user) return true;
  // Jawaban yang diketik selama pengiriman tetap menunggu giliran berikutnya.
  if (state.progress[id] === local) { state.progress[id] = row; dirtySessions.delete(id); delete notesBefore[id]; } else {
    state.progress[id] = mergeRow(row, state.progress[id], local.notes);
    notesBefore[id] = row.notes;
  }
  return true;
}

async function sendProfile(fields, signal) {
  const { data, error } = await supabase.from('profiles').select(fields.join(', ')).eq('id', state.user.id).retry(false).abortSignal(signal).maybeSingle();
  if (error) throw error;
  if (!data || !state.user) return;
  const sent = Object.fromEntries(fields.map((f) => [f, state.profile[f]]));
  const text = JSON.stringify(sent);
  const patch = Object.fromEntries(fields.map((f) => [f, mergeField(f, data[f])]));
  const result = await supabase.from('profiles').update(patch).eq('id', state.user.id).retry(false).abortSignal(signal);
  if (result.error) throw result.error;
  if (!state.user) return;
  const changed = JSON.stringify(Object.fromEntries(fields.map((f) => [f, state.profile[f]]))) !== text;
  fields.forEach((f) => {
    if (changed) { state.profile[f] = mergeChanges(sent[f], patch[f], state.profile[f]); profileBefore[f] = structuredClone(patch[f]); return; }
    state.profile[f] = patch[f];
    dirtyFields.delete(f);
    delete profileBefore[f];
  });
}

async function send() {
  waitingSince = null;
  if (!state.user || !hasUnsaved()) return;
  const { signal } = sending = new AbortController();
  const jobs = [];
  if (dirtySessions.size) jobs.push(sendSessions([...dirtySessions], signal));
  if (dirtyFields.size) jobs.push(sendProfile([...dirtyFields], signal));
  const results = await Promise.allSettled(jobs);
  if (!state.user) return;
  saveLocal();
  if (results.some((r) => r.status === 'rejected')) {
    setSync('offline');
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, retryDelay);
    retryDelay = Math.min(retryDelay * 2, LAST_RETRY);
    return;
  }
  retryDelay = FIRST_RETRY;
  if (hasUnsaved()) scheduleFlush();
  else setSync('saved');
}

// Coba kirim lagi begitu koneksi kembali, dan ambil data terbaru saat tab dibuka lagi.
export function watchConnection() {
  // Pengiriman lama mungkin menggantung sejak koneksi putus, jadi dibatalkan dan diulang.
  // Mengirim dua kali aman, karena isinya digabung dengan versi server. Jaringan sering baru
  // siap sesaat setelah tanda "online", jadi jedanya juga dimulai lagi dari yang terpendek.
  addEventListener('online', async () => {
    retryDelay = FIRST_RETRY;
    sending?.abort();
    await flushing;
    if (hasUnsaved()) flush();
  });
  addEventListener('offline', () => { if (state.user) setSync('offline'); });
  let lastPull = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { if (hasUnsaved()) flush(); return; }
    if (state.user && !hasUnsaved() && Date.now() - lastPull > 60000) {
      lastPull = Date.now();
      pull().catch(() => {});
    }
  });
}
