// Mengurus akun: daftar dengan undangan, pulihkan kata sandi, dan buat undangan.
// Berjalan di server karena membutuhkan kunci rahasia yang tidak boleh ada di browser.
// "admin" adalah koneksi Supabase dengan hak penuh. Tes memberi koneksi tiruan lokal.

const EMAIL_DOMAIN = "users.stasiun-data.invalid";
const MAX_FAILED = 5;          // Salah kode pemulihan 5 kali...
const LOCK_MINUTES = 15;       // ...maka terkunci 15 menit.

const HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: HEADERS });

// Kesalahan yang pesannya boleh dibaca pengguna.
class UserError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

// ---------- Kode rahasia. Database hanya menyimpan hash-nya.
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz"; // tanpa huruf yang mudah tertukar
export function randomCode(groups: number, size = 5): string {
  const chars: string[] = [];
  while (chars.length < groups * size) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      // Buang sisa pembagian supaya setiap huruf sama peluangnya.
      if (byte < 248 && chars.length < groups * size) chars.push(ALPHABET[byte % ALPHABET.length]);
    }
  }
  return chars.join("").match(new RegExp(`.{${size}}`, "g"))!.join("-");
}
export async function hashCode(code: string): Promise<string> {
  const clean = code.toLowerCase().replace(/[^a-z0-9]/g, "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clean));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- Pemeriksaan masukan
const text = (value: unknown, max: number) => (typeof value === "string" && value.length <= max ? value : "");
function readUsername(value: unknown): string {
  const username = text(value, 40).trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    throw new UserError(400, "Nama pengguna berisi 3 sampai 20 huruf kecil, angka, atau garis bawah.");
  }
  return username;
}
function readPassword(value: unknown): string {
  const password = text(value, 72);
  if (password.length < 8) throw new UserError(400, "Kata sandi minimal 8 karakter.");
  return password;
}
function passwordError(error: { code?: string }): UserError | null {
  return error.code === "weak_password"
    ? new UserError(400, "Kata sandi terlalu lemah. Gunakan kata sandi yang lebih panjang.")
    : null;
}
// deno-lint-ignore no-explicit-any
type Admin = any;
function must<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

// ---------- Daftar
async function register(admin: Admin, body: Record<string, unknown>) {
  const username = readUsername(body.username);
  const password = readPassword(body.password);
  const codeHash = await hashCode(text(body.inviteCode, 80));
  const now = new Date().toISOString();

  // Undangan langsung ditandai terpakai supaya tidak bisa dipakai dua orang sekaligus.
  const invites = must<{ for_owner: boolean }[]>(await admin.from("invitations")
    .update({ used_at: now }).eq("code_hash", codeHash).is("used_at", null).gt("expires_at", now)
    .select("for_owner"));
  if (!invites.length) throw new UserError(400, "Undangan tidak berlaku atau sudah dipakai.");

  let userId: string | null = null;
  try {
    const taken = must(await admin.from("profiles").select("id").eq("username", username).maybeSingle());
    if (taken) throw new UserError(409, "Nama pengguna sudah dipakai. Pilih nama lain.");

    const created = await admin.auth.admin.createUser({
      email: `${username}@${EMAIL_DOMAIN}`, password, email_confirm: true,
    });
    if (created.error) throw passwordError(created.error) ?? new Error(created.error.message);
    userId = created.data.user.id;

    // Jadwal pribadi hanya diberikan kepada pemilik.
    let schedule = {};
    if (invites[0].for_owner) {
      const template = must<{ schedule: object } | null>(await admin.from("schedule_templates")
        .select("schedule").eq("name", "owner").maybeSingle());
      schedule = template?.schedule ?? {};
    }
    must(await admin.from("profiles").insert({ id: userId, username, is_owner: invites[0].for_owner, schedule }));

    const recoveryCode = randomCode(4);
    must(await admin.from("recovery_codes").insert({ user_id: userId, code_hash: await hashCode(recoveryCode) }));
    return { username, recoveryCode };
  } catch (error) {
    // Batalkan semuanya supaya undangan masih bisa dipakai lagi.
    if (userId) await admin.auth.admin.deleteUser(userId);
    await admin.from("invitations").update({ used_at: null }).eq("code_hash", codeHash);
    throw error;
  }
}

// ---------- Pulihkan kata sandi dengan kode pemulihan
async function resetPassword(admin: Admin, body: Record<string, unknown>) {
  const wrong = () => new UserError(400, "Nama pengguna atau kode pemulihan salah.");
  const username = readUsername(body.username);
  const password = readPassword(body.newPassword);
  const profile = must<{ id: string } | null>(await admin.from("profiles").select("id").eq("username", username).maybeSingle());
  if (!profile) throw wrong();

  const saved = must<{ code_hash: string; failed_attempts: number; locked_until: string | null } | null>(
    await admin.from("recovery_codes").select("code_hash, failed_attempts, locked_until").eq("user_id", profile.id).maybeSingle());
  if (!saved) throw wrong();
  if (saved.locked_until && new Date(saved.locked_until) > new Date()) {
    throw new UserError(429, `Terlalu banyak percobaan. Coba lagi setelah ${LOCK_MINUTES} menit.`);
  }
  if (await hashCode(text(body.recoveryCode, 80)) !== saved.code_hash) {
    const failed = saved.failed_attempts + 1;
    const locked = failed >= MAX_FAILED;
    must(await admin.from("recovery_codes").update({
      failed_attempts: locked ? 0 : failed,
      locked_until: locked ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() : null,
    }).eq("user_id", profile.id));
    throw wrong();
  }

  const updated = await admin.auth.admin.updateUserById(profile.id, { password });
  if (updated.error) throw passwordError(updated.error) ?? new Error(updated.error.message);
  // Kode lama hangus, pengguna mendapat kode baru.
  const recoveryCode = randomCode(4);
  must(await admin.from("recovery_codes").update({
    code_hash: await hashCode(recoveryCode), failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString(),
  }).eq("user_id", profile.id));
  return { username, recoveryCode };
}

// ---------- Buat undangan, hanya untuk pemilik
async function createInvite(admin: Admin, request: Request) {
  const token = (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data } = token ? await admin.auth.getUser(token) : { data: null };
  if (!data?.user) throw new UserError(401, "Masuk dulu untuk membuat undangan.");
  const profile = must<{ is_owner: boolean } | null>(await admin.from("profiles").select("is_owner").eq("id", data.user.id).maybeSingle());
  if (!profile?.is_owner) throw new UserError(403, "Hanya pemilik yang bisa membuat undangan.");
  const inviteCode = randomCode(5);
  must(await admin.from("invitations").insert({ code_hash: await hashCode(inviteCode), created_by: data.user.id }));
  return { inviteCode, validDays: 7 };
}

export async function handleAccountRequest(request: Request, admin: Admin): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== "POST") return reply(405, { message: "Gunakan metode POST." });
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") throw new UserError(400, "Permintaan tidak dikenali.");
    if (body.action === "register") return reply(200, await register(admin, body));
    if (body.action === "reset-password") return reply(200, await resetPassword(admin, body));
    if (body.action === "create-invite") return reply(200, await createInvite(admin, request));
    throw new UserError(400, "Permintaan tidak dikenali.");
  } catch (error) {
    if (error instanceof UserError) return reply(error.status, { message: error.message });
    console.error("account:", error instanceof Error ? error.message : "kesalahan tidak dikenal");
    return reply(500, { message: "Server sedang bermasalah. Coba lagi sebentar lagi." });
  }
}
