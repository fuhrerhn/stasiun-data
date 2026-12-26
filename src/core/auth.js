// Masuk, daftar dengan undangan, dan pemulihan kata sandi.
// Setiap fungsi melempar Error dengan pesan yang siap ditampilkan ke pengguna.
import { supabase } from './supabase.js';
import { usernameToEmail } from './config.js';

const OFFLINE = 'Tidak bisa terhubung. Periksa koneksi internetmu, lalu coba lagi.';
const isNetworkError = (error) => /fetch|network|load failed/i.test(error?.message ?? '');

export async function currentUser() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

export async function signIn(username, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });
  if (!error) return data.user;
  if (isNetworkError(error)) throw new Error(OFFLINE);
  if (error.status === 429) throw new Error('Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.');
  if (error.status === 400) throw new Error('Nama pengguna atau kata sandi salah.');
  throw new Error('Server sedang bermasalah. Coba lagi sebentar lagi.');
}

export const signOut = () => supabase.auth.signOut({ scope: 'local' });

export async function changePassword(username, oldPassword, newPassword) {
  await signIn(username, oldPassword).catch((error) => {
    throw new Error(error.message.includes('salah') ? 'Kata sandi lama salah.' : error.message);
  });
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error?.code === 'same_password') throw new Error('Kata sandi baru harus berbeda dari yang lama.');
  if (error?.code === 'weak_password') throw new Error('Kata sandi terlalu lemah. Gunakan kata sandi yang lebih panjang.');
  if (error) throw new Error(isNetworkError(error) ? OFFLINE : 'Kata sandi belum bisa diganti. Coba lagi sebentar lagi.');
}

// Fungsi server "account" menangani hal yang tidak boleh dilakukan langsung dari browser.
async function callAccount(body) {
  const { data, error } = await supabase.functions.invoke('account', { body });
  if (!error) return data;
  const detail = await error.context?.json?.().catch(() => null);
  throw new Error(detail?.message ?? OFFLINE);
}

export const register = (inviteCode, username, password) =>
  callAccount({ action: 'register', inviteCode, username, password });
export const resetPassword = (username, recoveryCode, newPassword) =>
  callAccount({ action: 'reset-password', username, recoveryCode, newPassword });
export const createInvite = () => callAccount({ action: 'create-invite' });

// Aturan yang sama diperiksa lagi di server.
export function checkNewAccount(username, password, repeat) {
  if (!/^[a-z0-9_]{3,20}$/.test(username.trim().toLowerCase())) {
    return 'Nama pengguna berisi 3 sampai 20 huruf kecil, angka, atau garis bawah.';
  }
  return checkNewPassword(password, repeat);
}
export function checkNewPassword(password, repeat) {
  if (password.length < 8) return 'Kata sandi minimal 8 karakter.';
  if (password !== repeat) return 'Kedua kata sandi belum sama.';
  return null;
}
