import { propertyMcp } from './property-mcp.mjs';
import { propertySpain } from './property-spain.mjs';
import catalog from '../content/catalog.json' with { type: 'json' };
import { PackageOutbox, emailEnabled } from './outbox.mjs';
// Original software: MIT. Registration data never belongs in the public repository.
const DAY = 86400000;
const SESSION_DAYS = 30;
const COOKIE = '__Host-tfi_registration';
const PRIVACY_VERSION = '2026-12-08';
const noStore = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };
const escape = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = (v, status = 200) => Response.json(v, { status, headers: noStore });
export const hash = async value => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), b => b.toString(16).padStart(2, '0')).join('');
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
const cookie = (value, age = SESSION_DAYS * 86400) => `${COOKIE}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax`;
const redirect = (location, setCookie) => new Response(null, { status: 303, headers: { ...noStore, Location: location, ...(setCookie ? { 'Set-Cookie': setCookie } : {}) } });

export function downloadPath(value) {
  // No external URLs, alternate encodings, backslashes, fragments or dot segments.
  if (typeof value !== 'string' || value.length > 500 || !/^\/(?:downloads|assets\/packages)\/[a-zA-Z0-9_./-]+\.(?:zip|pdf|pptx)$/.test(value) || value.includes('..') || value.includes('//')) return '';
  return value;
}
function sessionToken(request) {
  const value = request.headers.get('Cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  return /^[a-f0-9]{64}$/.test(value || '') ? value : '';
}
async function store(env, path, data) {
  const id = env.REGISTRATIONS.idFromName('download-registrations-v1');
  const stub = env.REGISTRATIONS.get(id, { locationHint: 'weur' });
  return stub.fetch(new Request(`https://registration.internal${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }));
}
async function registered(request, env) {
  const value = sessionToken(request);
  if (!value) return null;
  const res = await store(env, '/session', { sessionHash: await hash(value), now: Date.now() });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error('registration storage unavailable');
  return res.json();
}
function agentPackage(path) {
  for (const agent of catalog.agents) {
    if (!agent.package || agent.status !== 'available') continue;
    const file = '/downloads/' + agent.id + '/' + agent.package.file.split('/').pop();
    if (path === file || path.startsWith('/assets/packages/' + agent.id + '/')) return { id: agent.id, name: agent.name, version: agent.package.version, path: file };
  }
  return null;
}
async function queuePackage(env, registrationId, path, context) {
  if (!emailEnabled(env)) return 'disabled';
  const agent = agentPackage(path); if (!agent) return 'none';
  try {
    const res = await store(env, '/mail/enqueue', { id: crypto.randomUUID(), registrationId, agent, now: Date.now() });
    if (!res.ok) return 'unavailable';
    const state = (await res.json()).status;
    if (state === 'queued' && context?.waitUntil) context.waitUntil(store(env, '/mail/flush', {now: Date.now()}).catch(()=>{}));
    return state;
  } catch { return 'unavailable'; }
}
function form(next, message = '', values = {}, mail = false) {
  return `<p class="lede">Register with your name and email to download our free agent packages.</p>
${message ? `<p class="registration-error" role="alert">${escape(message)}</p>` : ''}
<form action="/api/register" method="post" class="registration-form">
<input type="hidden" name="next" value="${escape(next)}">
<label for="registration-name">Name</label><input id="registration-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="100" value="${escape(values.name || '')}">
<label for="registration-email">Email</label><input id="registration-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254" value="${escape(values.email || '')}">
<div class="registration-trap" aria-hidden="true"><label for="registration-website">Leave this field empty</label><input id="registration-website" name="website" tabindex="-1" autocomplete="off"></div>
<p class="small muted">By registering, you acknowledge our <a href="/privacy/">privacy notice</a>. We use your details to provide downloads. ${mail ? 'We also email the requested agent package to this address. ' : ''}This does not subscribe you to marketing emails.</p>
<button class="button" type="submit">${next ? 'Register and download' : 'Register for free'}</button>
<p class="small muted">No password needed. This browser will remember your registration for 30 days.</p>
</form>`;
}
function success(next, automatic = false, mail = 'disabled') {
  const emailNote = mail === 'sent' ? 'A copy of this agent package has been sent to your email address. Check your inbox and spam folder.' : ['queued','sending'].includes(mail) ? 'We’re sending a copy of the agent ZIP to your email address. Your web download is ready now.' : ['failed','limited','unavailable'].includes(mail) ? 'We couldn’t send the email. You can still download your package here.' : '';
  return `<p class="lede">You’re registered. Your free agent packages are ready to download.</p>
${next ? `<p><a class="button" href="${escape(next)}" download ${automatic ? 'data-auto-download' : ''}>Download ${escape(next.split('/').pop())}</a></p>${automatic ? '<p class="small muted" role="status">Your download should start automatically. If it doesn’t, use the button above.</p>' : ''}` : '<p><a class="button" href="/library/">Explore the library</a></p>'}
${emailNote ? `<p class="email-delivery-note" role="status">${escape(emailNote)}</p>` : ''}
<p class="small muted">This browser can download packages without filling in the form again for 30 days.</p>
<div class="registration-controls"><form action="/api/registration/logout" method="post"><button class="button button--quiet" type="submit">Forget this browser</button></form>
<form action="/api/registration/delete" method="post"><button class="button button--quiet" type="submit">Delete my registration</button></form></div>
<p class="small muted">Deleting removes the registration associated with this browser. <a href="/privacy/">Privacy and contact</a>.</p>`;
}
async function registrationPage(request, env, content, status = 200) {
  const url = new URL(request.url); url.pathname = '/register/'; url.search = '';
  const template = await env.ASSETS.fetch(new Request(url, { method: 'GET' }));
  if (!template.ok) return new Response('Registration temporarily unavailable. Please try again.', { status: 503, headers: noStore });
  const html = (await template.text()).replace('<!--REGISTRATION_CONTENT-->', content);
  return new Response(request.method === 'HEAD' ? null : html, { status, headers: { ...noStore, 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' } });
}
async function readForm(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return null;
  if (Number(request.headers.get('Content-Length') || 0) > 8192) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let length = 0; const chunks = [];
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    length += value.length; if (length > 8192) { await reader.cancel(); return null; } chunks.push(value);
  }
  const body = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.length; }
  return new URLSearchParams(new TextDecoder().decode(body));
}
export function validDetails(name, email) {
  return name.length >= 2 && name.length <= 100 && !/[\x00-\x1f\x7f]/.test(name) && email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
}
function csv(rows) {
  const fields = ['id', 'name', 'email', 'created_at', 'requested_file', 'download_count', 'last_download_at'];
  const cell = v => { let s = String(v ?? ''); if (/^[=+@\-\t\r]/.test(s)) s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; };
  return [fields.join(','), ...rows.map(row => fields.map(key => cell(row[key])).join(','))].join('\r\n') + '\r\n';
}
export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    try {
      // Reject encoded paths rather than letting an asset router decode a protected path.
      if (url.pathname.includes('%')) return json({ error: 'Invalid path' }, 400);
      if (/\/{2,}/.test(url.pathname)) return redirect(url.pathname.replace(/\/{2,}/g, '/') + url.search);
      if (url.pathname === '/register/index.html') return redirect('/register/' + url.search);
      if (url.pathname === '/mcp/public-property') return propertyMcp(request, env);
      if (url.pathname === '/api/property/spain') return propertySpain(request, env);
      if (url.pathname === '/api/registrations/export') {
        if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
        const expected = env.REGISTRATION_ADMIN_TOKEN;
        const supplied = request.headers.get('Authorization')?.replace(/^Bearer /, '');
        if (!expected || !supplied || await hash(supplied) !== await hash(expected)) return json({ error: 'Unauthorized' }, 401);
        const res = await store(env, '/export', { now: Date.now(), after: url.searchParams.get('after') || '' });
        const data = await res.json();
        return new Response(csv(data.rows), { headers: { ...noStore, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="timeforimportant-registrations.csv"', ...(data.next ? { 'X-Next-Cursor': data.next } : {}) } });
      }
      if (url.pathname === '/api/registration/email-status') {
        if (request.method !== 'GET') return json({error: 'Method not allowed'}, 405);
        const session = await registered(request, env);
        if (!session) return json({error: 'Registration required'}, 401);
        const agent = agentPackage(downloadPath(url.searchParams.get('next')));
        if (!agent) return json({error: 'Unknown package'}, 404);
        const result = await store(env, '/mail/status', {registrationId: session.id, agentId: agent.id, version: agent.version});
        return json(await result.json());
      }
      if (url.pathname.startsWith('/api/')) {
        if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
        if (request.headers.get('Origin') !== url.origin) return json({ error: 'Please submit the form from this website.' }, 403);
        if (url.pathname === '/api/register') {
          const data = await readForm(request); if (!data) return json({ error: 'Invalid form' }, 400);
          const next = downloadPath(data.get('next'));
          const name = (data.get('name') || '').trim().replace(/ +/g, ' ');
          const email = (data.get('email') || '').trim().toLowerCase();
          if (data.get('website') || !validDetails(name, email)) return registrationPage(request, env, form(next, 'Please enter your name and a valid email address.', { name: name.slice(0,100), email: email.slice(0,254) }, emailEnabled(env)), 400);
          const value = token(); const now = Date.now();
          const ip = request.headers.get('CF-Connecting-IP') || 'local';
          const rateKey = await hash(`${url.host}:${ip}:${Math.floor(now / 3600000)}`);
          const registrationId = crypto.randomUUID();
          const result = await store(env, '/register', { id: registrationId, name, email, sessionHash: await hash(value), now, next, rateKey, privacyVersion: PRIVACY_VERSION });
          if (result.status === 429) return registrationPage(request, env, form(next, 'Too many registration attempts. Please try again in an hour.', {}, emailEnabled(env)), 429);
          if (!result.ok) throw new Error('registration storage failed');
          if (next) await queuePackage(env, registrationId, next, context);
          return redirect(`/register/?success=1${next ? '&next=' + encodeURIComponent(next) : ''}`, cookie(value));
        }
        if (url.pathname === '/api/registration/logout') return redirect('/register/?forgotten=1', cookie('', 0));
        if (url.pathname === '/api/registration/delete') {
          const value = sessionToken(request);
          if (value) {
            const res = await store(env, '/delete', { sessionHash: await hash(value), now: Date.now() });
            if (!res.ok) throw new Error('deletion failed');
          }
          return redirect('/register/?deleted=1', cookie('', 0));
        }
        return json({ error: 'Not found' }, 404);
      }
      if (url.pathname === '/register' || url.pathname === '/register/') {
        if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'Method not allowed' }, 405);
        const next = downloadPath(url.searchParams.get('next'));
        const session = await registered(request, env);
        const message = url.searchParams.has('deleted') ? 'Your registration has been deleted.' : url.searchParams.has('forgotten') ? 'This browser has forgotten your registration.' : '';
        const mail = session && next ? await queuePackage(env, session.id, next, context) : 'disabled';
        return registrationPage(request, env, session ? success(next, url.searchParams.get('success') === '1', mail) : `${message ? `<p role="status">${message}</p>` : ''}${form(next, '', {}, emailEnabled(env))}`);
      }
      const protectedFile = url.pathname.startsWith('/downloads/') || (url.pathname.startsWith('/assets/packages/') && /\.(zip|pdf|pptx)$/i.test(url.pathname));
      if (protectedFile) {
        if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'Method not allowed' }, 405);
        const path = downloadPath(url.pathname);
        if (!path) return json({ error: 'Not found' }, 404);
        const session = await registered(request, env);
        if (!session) return redirect('/register/?next=' + encodeURIComponent(path));
        const asset = await env.ASSETS.fetch(request);
        const headers = new Headers(asset.headers);
        for (const [k,v] of Object.entries(noStore)) headers.set(k,v);
        if (asset.ok) {
          headers.set('Content-Disposition', `attachment; filename="${path.split('/').pop()}"`);
          if (request.method === 'GET') {
            await store(env, '/download', { id: session.id, now: Date.now() });
            await queuePackage(env, session.id, path, context);
          }
        }
        return new Response(asset.body, { status: asset.status, headers });
      }
      return env.ASSETS.fetch(request);
    } catch {
      // Do not log request bodies, cookies, names or emails.
      return new Response('Registration temporarily unavailable. Please try again shortly.', { status: 503, headers: noStore });
    }
  }
};

// A single private SQLite store. Only this Worker can call its internal endpoints.
export class RegistrationStore {
  constructor(ctx, env = {}) {
    this.mail = new PackageOutbox(ctx, env);
    this.ctx = ctx; this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`CREATE TABLE IF NOT EXISTS registrations (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
        session_hash TEXT UNIQUE NOT NULL, created_at INTEGER NOT NULL,
        session_expires_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
        requested_file TEXT NOT NULL, privacy_version TEXT NOT NULL,
        download_count INTEGER NOT NULL DEFAULT 0, last_download_at INTEGER
      ); CREATE INDEX IF NOT EXISTS registrations_expiry ON registrations(expires_at);
      CREATE TABLE IF NOT EXISTS registration_rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL);`);
      this.mail.init();
      if (await ctx.storage.getAlarm() === null) await ctx.storage.setAlarm(Date.now() + 3600000);
    });
  }
  async fetch(request) {
    const path = new URL(request.url).pathname; const d = await request.json();
    if (path === '/mail/enqueue') return json(await this.mail.enqueue(d));
    if (path === '/mail/status') return json(this.mail.details(d.registrationId, d.agentId, d.version));
    if (path === '/mail/flush') { await this.mail.flush(d.now); return json({ok:true}); }
    if (path === '/register') {
      let allowed = true;
      this.ctx.storage.transactionSync(() => {
        this.sql.exec('INSERT INTO registration_rate_limits VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET attempts = attempts + 1', d.rateKey, d.now + 3600000);
        const count = this.sql.exec('SELECT attempts FROM registration_rate_limits WHERE key = ?', d.rateKey).toArray()[0].attempts;
        if (count > 10) { allowed = false; return; }
        this.sql.exec('INSERT INTO registrations (id,name,email,session_hash,created_at,session_expires_at,expires_at,requested_file,privacy_version) VALUES (?,?,?,?,?,?,?,?,?)', d.id,d.name,d.email,d.sessionHash,d.now,d.now + SESSION_DAYS * DAY,d.now + 365 * DAY,d.next,d.privacyVersion);
      });
      return json({ ok: allowed }, allowed ? 201 : 429);
    }
    if (path === '/session') {
      const row = this.sql.exec('SELECT id FROM registrations WHERE session_hash = ? AND session_expires_at > ? AND expires_at > ?', d.sessionHash, d.now, d.now).toArray()[0];
      return row ? json(row) : json({ error: 'Expired registration' }, 401);
    }
    if (path === '/download') { this.sql.exec('UPDATE registrations SET download_count = download_count + 1, last_download_at = ? WHERE id = ?', d.now,d.id); return json({ ok: true }); }
    if (path === '/delete') {
      const registration = this.sql.exec('SELECT id FROM registrations WHERE session_hash = ? AND session_expires_at > ?',d.sessionHash,d.now).toArray()[0];
      if (registration) this.mail.remove(registration.id);
      this.sql.exec('DELETE FROM registrations WHERE session_hash = ? AND session_expires_at > ?', d.sessionHash,d.now);
      return json({ ok: true });
    }
    if (path === '/export') {
      const rows = this.sql.exec('SELECT id,name,email,created_at,requested_file,download_count,last_download_at FROM registrations WHERE expires_at > ? AND id > ? ORDER BY id LIMIT 1001', d.now, d.after).toArray();
      const next = rows.length > 1000 ? rows[999].id : null;
      return json({ rows: rows.slice(0,1000), next });
    }
    return json({ error: 'Not found' }, 404);
  }
  async alarm() {
    const now = Date.now();
    this.sql.exec('DELETE FROM registrations WHERE expires_at <= ?', now);
    this.sql.exec('DELETE FROM registration_rate_limits WHERE expires_at <= ?', now);
    this.mail.cleanup(now);
    await this.mail.flush(now);
    await this.mail.schedule();
  }
}
