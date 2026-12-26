// Tiruan Supabase untuk pengujian di laptop, tanpa menyentuh database sungguhan.
// Bagian yang penting tetap asli: skema dan aturan akses (RLS) dibaca dari
// supabase/migrations dan dijalankan di PostgreSQL, dan fungsi "account" adalah
// kode yang sama dengan yang dipasang di server.
import { PGlite } from '@electric-sql/pglite';
import { createClient } from '@supabase/supabase-js';
import { randomUUID, createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { handleAccountRequest, hashCode } from '../../supabase/functions/account/handler.ts';

const SERVICE_KEY = 'service-key-for-local-tests';
const hashPassword = (text) => createHash('sha256').update(text).digest('hex');
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const makeToken = (id) => `${encode({ alg: 'none' })}.${encode({ sub: id, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;
const readToken = (header) => { try { return JSON.parse(Buffer.from(header.split(' ')[1].split('.')[1], 'base64url')); } catch { return null; } };

export async function createLocalSupabase(origin) {
  const db = await PGlite.create();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text unique, password text);
    create function auth.uid() returns uuid language sql stable as
      $$ select (nullif(current_setting('request.jwt.claims', true), '')::json->>'sub')::uuid $$;`);
  await db.exec('grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to public;');
  const folder = new URL('../../supabase/migrations/', import.meta.url);
  for (const file of readdirSync(folder).sort()) await db.exec(readFileSync(new URL(file, folder), 'utf8'));

  const admin = createClient(origin, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const user = (row) => ({ id: row.id, email: row.email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
  const session = (row) => ({ access_token: makeToken(row.id), refresh_token: row.id, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: user(row) });
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];

  async function auth(method, path, url, body, claims) {
    if (path === 'token') {
      const row = url.searchParams.get('grant_type') === 'refresh_token'
        ? await one('select * from auth.users where id = $1', [body.refresh_token])
        : await one('select * from auth.users where email = $1 and password = $2', [body.email, hashPassword(body.password)]);
      return row ? [200, session(row)] : [400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }];
    }
    if (path === 'logout') return [204, null];
    if (path === 'user') {
      const row = claims && await one('select * from auth.users where id = $1', [claims.sub]);
      if (!row) return [401, { msg: 'invalid token' }];
      if (method === 'PUT') await db.query('update auth.users set password = $2 where id = $1', [row.id, hashPassword(body.password)]);
      return [200, user(row)];
    }
    if (path === 'admin/users') {
      const row = { id: randomUUID(), email: body.email };
      await db.query('insert into auth.users values ($1, $2, $3)', [row.id, row.email, hashPassword(body.password)]);
      return [200, user(row)];
    }
    const id = path.split('/')[2];
    if (method === 'DELETE') { await db.query('delete from auth.users where id = $1', [id]); return [200, {}]; }
    await db.query('update auth.users set password = $2 where id = $1', [id, hashPassword(body.password)]);
    return [200, user(await one('select * from auth.users where id = $1', [id]))];
  }

  // Sebagian kecil dari PostgREST, cukup untuk permintaan yang dipakai aplikasi.
  async function rest(method, path, url, body, request, claims, isService) {
    const role = isService ? 'service_role' : claims ? 'authenticated' : 'anon';
    const params = [];
    const where = [...url.searchParams].filter(([k]) => !['select', 'on_conflict', 'columns'].includes(k)).map(([column, rule]) => {
      const [, op, value] = rule.match(/^(eq|gt|is|in)\.(.*)$/);
      if (op === 'is') return `"${column}" is null`;
      if (op === 'in') { params.push(JSON.stringify(value.slice(1, -1).split(',').map((v) => v.replace(/^"|"$/g, '')))); return `"${column}"::text in (select jsonb_array_elements_text($${params.length}::jsonb))`; }
      // Waktu dibandingkan sebagai waktu, sama seperti PostgREST, karena cara menulisnya bisa berbeda.
      if (op === 'eq' && column === 'updated_at') { params.push(value); return `"${column}" = $${params.length}::text::timestamptz`; }
      params.push(value);
      return `"${column}"::text ${op === 'eq' ? '=' : '>'} $${params.length}${op === 'gt' ? '::timestamptz::text' : ''}`;
    }).join(' and ');
    const filter = where ? ` where ${where}` : '';
    const wantsRows = (request.headers.prefer ?? '').includes('return=representation');
    try {
      const rows = await db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims ?? {})]);
        await tx.exec(`set local role ${role}`);
        if (path.startsWith('rpc/')) return [(await tx.query(`select public.${path.slice(4)}() as r`)).rows[0].r];
        if (method === 'GET') return (await tx.query(`select ${url.searchParams.get('select') ?? '*'} from public.${path}${filter}`, params)).rows;
        const list = Array.isArray(body) ? body : [body];
        const columns = Object.keys(list[0]);
        const names = columns.map((c) => `"${c}"`).join(', ');
        if (method === 'POST') {
          const conflict = url.searchParams.get('on_conflict');
          const ignore = (request.headers.prefer ?? '').includes('ignore-duplicates');
          const merge = conflict && ignore ? ` on conflict (${conflict}) do nothing` : conflict ? ` on conflict (${conflict}) do update set ${columns.map((c) => `"${c}" = excluded."${c}"`).join(', ')}` : '';
          return (await tx.query(`insert into public.${path} (${names}) select ${names} from jsonb_populate_recordset(null::public.${path}, $1::jsonb)${merge}${wantsRows ? ' returning *' : ''}`, [JSON.stringify(list)])).rows;
        }
        params.push(JSON.stringify(body));
        const set = columns.map((c) => `"${c}" = (jsonb_populate_record(null::public.${path}, $${params.length}::jsonb))."${c}"`).join(', ');
        return (await tx.query(`update public.${path} set ${set}${filter}${wantsRows ? ' returning *' : ''}`, params)).rows;
      });
      return [method === 'GET' || wantsRows || path.startsWith('rpc/') ? 200 : 204, rows];
    } catch (error) {
      return [error.code === '42501' ? 403 : 400, { message: error.message, code: error.code }];
    }
  }

  // Mengembalikan false jika alamatnya bukan milik Supabase.
  async function handle(request, response) {
    const url = new URL(request.url, origin);
    const [, area, path] = url.pathname.match(/^\/(auth|rest|functions)\/v1\/(.*)$/) ?? [];
    if (!area) return false;
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const text = Buffer.concat(chunks).toString();
    if (area === 'functions') {
      const result = await handleAccountRequest(new Request(url, { method: request.method, headers: request.headers, body: text || undefined }), admin);
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
      return true;
    }
    const isService = request.headers.apikey === SERVICE_KEY;
    const bearer = readToken(request.headers.authorization ?? '');
    const claims = bearer?.sub ? bearer : null;
    const body = text ? JSON.parse(text) : null;
    const [status, data] = area === 'auth' ? await auth(request.method, path, url, body, claims) : await rest(request.method, path, url, body, request, claims, isService);
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(status === 204 ? '' : JSON.stringify(data));
    return true;
  }

  return {
    db, handle,
    async addInvite(code, forOwner = false) { await db.query('insert into invitations (code_hash, for_owner) values ($1, $2)', [await hashCode(code), forOwner]); },
    async setTemplate(schedule) { await db.query("insert into schedule_templates values ('owner', $1) on conflict (name) do update set schedule = excluded.schedule", [JSON.stringify(schedule)]); },
  };
}
