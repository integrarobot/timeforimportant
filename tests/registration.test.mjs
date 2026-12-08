import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker, { RegistrationStore, hash, downloadPath } from '../worker/index.mjs';
import { readFile } from 'node:fs/promises';

// Exercise the real storage SQL using SQLite, with a thin Cloudflare API adapter.
function environment() {
  const db = new DatabaseSync(':memory:'); let alarm = null; let ready;
  const ctx = {
    storage: {
      sql: { exec(query, ...args) {
        if (query.includes('CREATE TABLE')) { db.exec(query); return { toArray: () => [] }; }
        const stmt = db.prepare(query);
        if (/^\s*SELECT/i.test(query)) return { toArray: () => stmt.all(...args).map(x => ({ ...x })) };
        stmt.run(...args); return { toArray: () => [] };
      } },
      getAlarm: async () => alarm, setAlarm: async value => { alarm = value; },
      transactionSync(fn) { db.exec('BEGIN'); try { const result = fn(); db.exec('COMMIT'); return result; } catch(e) { db.exec('ROLLBACK'); throw e; } }
    }, blockConcurrencyWhile(fn) { ready = fn(); }
  };
  const obj = new RegistrationStore(ctx);
  const env = {
    REGISTRATION_ADMIN_TOKEN: 'test-admin-secret',
    REGISTRATIONS: { idFromName: x => x, get: () => ({ fetch: async req => { await ready; return obj.fetch(req); } }) },
    ASSETS: { fetch: async req => {
      const p = new URL(req.url).pathname;
      if (p === '/register/') return new Response('<html><div><!--REGISTRATION_CONTENT--></div></html>', { headers: { 'Content-Type': 'text/html' } });
      if (p === '/downloads/inbox-zero/test.zip' || p === '/assets/packages/inbox-zero/manual.pdf') return new Response(new Uint8Array([80,75,3,4]), { headers: { 'Content-Type': 'application/zip' } });
      if (p === '/missing.zip') return new Response('missing', { status: 404 });
      return new Response('public-page');
    } }
  };
  return { env, db, obj, ready };
}
const origin = 'https://timeforimportant.com';
const file = '/downloads/inbox-zero/test.zip';
function req(path, opts = {}) { return new Request(origin + path, opts); }
function post(path, values, headers = {}) { return req(path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded', ...headers }, body: new URLSearchParams(values) }); }
async function register(env, values = {}, headers = {}) {
  return worker.fetch(post('/api/register', { name: 'Test Visitor', email: 'visitor@example.test', next: file, ...values }, headers), env);
}
const sessionCookie = response => response.headers.get('Set-Cookie').split(';')[0];

test('direct ZIP and PDF links require registration; public pages remain accessible', async () => {
  const {env} = environment();
  for (const path of [file, '/assets/packages/inbox-zero/manual.pdf']) {
    const r = await worker.fetch(req(path), env); assert.equal(r.status,303); assert.match(r.headers.get('Location'), /^\/register\/\?next=/); assert.match(r.headers.get('Cache-Control'), /no-store/);
  }
  assert.equal((await worker.fetch(req('/library/'),env)).status,200);
  assert.equal(await (await worker.fetch(req('/assets/packages/inbox-zero/workflow.png'),env)).text(),'public-page');
});
test('register, persist normalized details, resume download and keep token private', async () => {
  const {env,db} = environment();
  const r = await register(env, { name: '  Test Visitor  ', email: 'VISITOR@EXAMPLE.TEST' });
  assert.equal(r.status,303); assert.match(r.headers.get('Location'), /success=1&next=/);
  const set = r.headers.get('Set-Cookie'); for (const part of ['HttpOnly','Secure','SameSite=Lax','Max-Age=2592000','Path=/']) assert.ok(set.includes(part));
  const row = db.prepare('SELECT * FROM registrations').get(); assert.equal(row.name,'Test Visitor'); assert.equal(row.email,'visitor@example.test');
  assert.notEqual(row.session_hash,sessionCookie(r).split('=')[1]); assert.equal(row.session_hash,await hash(sessionCookie(r).split('=')[1]));
  const options = {headers:{Cookie:sessionCookie(r)}};
  const page = await worker.fetch(req(r.headers.get('Location'),options),env); const html = await page.text(); assert.match(html,/data-auto-download/); assert.ok(!html.includes('visitor@example.test'));
  const download = await worker.fetch(req(file,options),env); assert.equal(download.status,200); assert.equal((await download.arrayBuffer()).byteLength,4); assert.match(download.headers.get('Content-Disposition'),/attachment/); assert.match(download.headers.get('Cache-Control'),/no-store/);
  assert.equal(db.prepare('SELECT download_count FROM registrations').get().download_count,1);
});
test('invalid details, honeypot, foreign forms and oversized bodies cannot register', async () => {
  const {env,db,ready}=environment(); await ready;
  for (const values of [{name:''},{email:'invalid'},{name:'a'},{name:'bad\nname'},{website:'bot'},{email:'bad\n@example.test'}]) assert.equal((await register(env,values)).status,400);
  assert.equal((await register(env,{}, {Origin:'https://evil.test'})).status,403);
  assert.equal((await register(env,{}, {Origin:''})).status,403);
  assert.equal((await register(env,{name:'a'.repeat(9000)})).status,400);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,0);
});
test('error values are escaped; redirects and encoded paths cannot bypass registration', async () => {
  const {env}=environment(); const r=await register(env,{name:'<script>alert(1)</script>',email:'bad'}); const html=await r.text(); assert.ok(!html.includes('<script>')); assert.match(html,/&lt;script&gt;/);
  for(const path of ['https://evil.test/a.zip','//evil.test/a.zip','/downloads/../secret.zip','/downloads/%2e%2e/a.zip','/downloads/a.zip?x=1']) assert.equal(downloadPath(path),'');
  for(const path of ['/%64ownloads/inbox-zero/test.zip','/assets/%70ackages/inbox-zero/manual.pdf']) assert.equal((await worker.fetch(req(path),env)).status,400);
  assert.equal((await worker.fetch(req('//downloads/inbox-zero/test.zip'),env)).headers.get('Location'),file);
  const open=await register(env,{next:'https://evil.test/a.zip'}); assert.equal(open.headers.get('Location'),'/register/?success=1');
});
test('unverified duplicate email does not overwrite or expose an existing registration', async () => {
  const {env,db}=environment(); const first=await register(env); await register(env,{name:'Different Visitor'});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,2);
  assert.equal(db.prepare('SELECT name FROM registrations WHERE session_hash=?').get(await hash(sessionCookie(first).split('=')[1])).name,'Test Visitor');
});
test('rate limit is atomic and bounded', async () => {
  const {env,db}=environment(); const results=await Promise.all(Array.from({length:12},()=>register(env)));
  assert.equal(results.filter(r=>r.status===303).length,10); assert.equal(results.filter(r=>r.status===429).length,2);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,10);
});
test('expired and forged cookies cannot download; HEAD does not count as a download', async () => {
  const {env,db}=environment(); const r=await register(env); const c=sessionCookie(r);
  assert.equal((await worker.fetch(req(file,{method:'HEAD',headers:{Cookie:c}}),env)).status,200);
  assert.equal(db.prepare('SELECT download_count FROM registrations').get().download_count,0);
  db.prepare('UPDATE registrations SET session_expires_at = 0').run();
  assert.equal((await worker.fetch(req(file,{headers:{Cookie:c}}),env)).status,303);
  assert.equal((await worker.fetch(req(file,{headers:{Cookie:'__Host-tfi_registration='+'0'.repeat(64)}}),env)).status,303);
});
test('logout clears cookie without deleting data; deletion removes only the current registration', async () => {
  const {env,db}=environment(); const r=await register(env); await register(env,{email:'second@example.test'}); const c=sessionCookie(r);
  const logout=await worker.fetch(post('/api/registration/logout',{}, {Cookie:c}),env); assert.match(logout.headers.get('Set-Cookie'),/Max-Age=0/); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,2);
  const del=await worker.fetch(post('/api/registration/delete',{}, {Cookie:c}),env); assert.equal(del.status,303); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,1);
  assert.equal((await worker.fetch(req(file,{headers:{Cookie:c}}),env)).status,303);
});
test('private CSV export requires separate owner secret and escapes spreadsheet formulas', async () => {
  const {env}=environment(); const r=await register(env,{name:'=HYPERLINK("bad")'});
  assert.equal((await worker.fetch(req('/api/registrations/export'),env)).status,401);
  assert.equal((await worker.fetch(req('/api/registrations/export',{headers:{Cookie:sessionCookie(r)}}),env)).status,401);
  const out=await worker.fetch(req('/api/registrations/export',{headers:{Authorization:'Bearer test-admin-secret'}}),env); assert.equal(out.status,200); assert.match(await out.text(),/"'=HYPERLINK/); assert.match(out.headers.get('Cache-Control'),/no-store/);
});
test('hourly cleanup enforces retention and clears transient network hashes', async () => {
  const {env,db,obj}=environment(); await register(env); db.prepare('UPDATE registrations SET expires_at = 0').run(); db.prepare('UPDATE registration_rate_limits SET expires_at = 0').run(); await obj.alarm();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registrations').get().n,0); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM registration_rate_limits').get().n,0);
});
test('storage errors fail closed and do not claim registration or release files', async () => {
  const {env}=environment(); env.REGISTRATIONS.get=()=>({fetch:async()=>{throw new Error('unavailable')}});
  assert.equal((await register(env)).status,503);
  assert.equal((await worker.fetch(req(file,{headers:{Cookie:'__Host-tfi_registration='+'1'.repeat(64)}}),env)).status,503);
});
test('configuration runs Worker before assets and creates SQLite storage automatically',async()=>{
  const config=JSON.parse(await readFile(new URL('../wrangler.jsonc',import.meta.url))); assert.equal(config.assets.run_worker_first,true); assert.ok(config.migrations[0].new_sqlite_classes.includes('RegistrationStore'));
});
