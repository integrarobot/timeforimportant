/* Local private runtime. Original software MIT, Time for Important. Node.js 24+. */
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as Core from './source/core.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),mode=args[0]||'serve',option=(key,fallback)=>{const i=args.indexOf('--'+key);return i<0?fallback:args[i+1];};
const data=path.resolve(option('data',path.join(process.cwd(),'private-case-preparation'))),port=Number(option('port','8894'));
fs.mkdirSync(data,{recursive:true,mode:0o700});
const dbPath=path.join(data,'workspace.sqlite');
if(mode!=='init'&&!fs.existsSync(dbPath))throw Error('Initialise the private runtime first: node server.mjs init --data /private/path');
const db=new DatabaseSync(dbPath);fs.chmodSync(dbPath,0o600);db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON;');
db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, role TEXT NOT NULL, salt TEXT NOT NULL, digest BLOB NOT NULL, active INTEGER NOT NULL DEFAULT 1); CREATE TABLE IF NOT EXISTS originals (hash TEXT PRIMARY KEY, data BLOB NOT NULL); CREATE TABLE IF NOT EXISTS revisions (revision INTEGER PRIMARY KEY, body TEXT NOT NULL);');
const state=()=>Core.validateState(JSON.parse(db.prepare('SELECT body FROM workspace WHERE id=1').get().body));
function save(s){const body=JSON.stringify(s);db.prepare('INSERT OR REPLACE INTO workspace VALUES (1,?)').run(body);db.prepare('INSERT OR REPLACE INTO revisions VALUES (?,?)').run(s.revision,body);db.prepare('DELETE FROM revisions WHERE revision < ?').run(Math.max(0,s.revision-50));}
function createUser(username,role){if(!/^[a-zA-Z0-9._-]{3,60}$/.test(username)||!['admin','operator','reviewer'].includes(role))throw Error('Invalid user or role.');if(db.prepare('SELECT id FROM users WHERE id=?').get(username))throw Error('User already exists.');const password=randomBytes(24).toString('base64url'),salt=randomBytes(16).toString('hex');db.prepare('INSERT INTO users (id,role,salt,digest) VALUES (?,?,?,?)').run(username,role,salt,scryptSync(password,salt,64));const file=path.join(data,'first-login-'+username+'.txt');fs.writeFileSync(file,`Case Preparation — local sign-in\nUser: ${username}\nPassword: ${password}\nURL: http://127.0.0.1:${port}\nKeep this file private. Delete it after storing the password securely.\n`,{mode:0o600,flag:'wx'});console.log('Private first-sign-in instructions: '+file);}
if(mode==='init'){if(db.prepare('SELECT id FROM workspace WHERE id=1').get())throw Error('Workspace already exists; it was not overwritten.');save(Core.blank());createUser(option('user','admin'),'admin');db.close();process.exit(0);}
if(mode==='add-user'){createUser(option('user',''),option('role','operator'));db.close();process.exit(0);}
if(['disable-user','enable-user'].includes(mode)){const result=db.prepare('UPDATE users SET active=? WHERE id=?').run(mode==='enable-user'?1:0,option('user',''));if(!result.changes)throw Error('User not found.');console.log('Runtime access updated. Active requests recheck this flag.');db.close();process.exit(0);}
if(mode!=='serve'||!Number.isInteger(port)||port<1024||port>65535)throw Error('Use serve with a port from 1024 to 65535.');
const sessions=new Map(),attempts=new Map();
const origin='http://127.0.0.1:'+port,host='127.0.0.1:'+port;
const publicFiles={'/':['index.html','text/html; charset=utf-8'],'/source/core.mjs':['source/core.mjs','text/javascript; charset=utf-8'],'/source/ui.js':['source/ui.js','text/javascript; charset=utf-8'],'/runtime.css':['runtime.css','text/css; charset=utf-8'],'/brand.svg':['brand.svg','image/svg+xml'],'/font.woff':['font.woff','font/woff']};
for(const name of ['operations.mjs','process-engine.mjs','process-models.mjs'])publicFiles['/source/'+name]=['source/'+name,'text/javascript; charset=utf-8'];
function reply(res,status,body,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',...headers});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body));}
async function body(req){let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>43*1024*1024)throw Error('Request is too large.');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
const original=(hash)=>db.prepare('SELECT data FROM originals WHERE hash=?').get(hash)?.data;
function decodeOriginal(b64,hash){if(typeof b64!=='string'||b64.length>Math.ceil(Core.LIMITS.fileBytes/3)*4+4||!/^[A-Za-z0-9+/]*={0,2}$/.test(b64))throw Error('Invalid original encoding.');const bytes=Buffer.from(b64,'base64');if(bytes.length<1||bytes.length>Core.LIMITS.fileBytes||bytes.toString('base64')!==b64)throw Error('Invalid original size or encoding.');const actual=createHash('sha256').update(bytes).digest('hex');if(hash&&hash!==actual)throw Error('Original hash does not match the retained bytes.');return {bytes,hash:actual};}
function checkedBundle(bundle,actor){if(bundle?.format!=='tfi-case-bundle'||bundle.bundleVersion!==1||!Array.isArray(bundle.originals)||bundle.originals.length>Core.LIMITS.documents)throw Error('Unsupported case bundle.');const imported=Core.resetImported(bundle.workspace,actor);if(imported.cases.length!==1)throw Error('Import exactly one case per bundle.');const blobs=new Map();for(const b of bundle.originals){const x=decodeOriginal(b.base64,b.hash);if(blobs.has(x.hash))throw Error('Duplicate original in bundle.');blobs.set(x.hash,x.bytes);}for(const d of imported.cases[0].documents){if(!blobs.has(d.hash)||blobs.get(d.hash).length!==d.size)throw Error('A retained original is missing or has the wrong size.');if(/\.(txt|csv)$/i.test(d.name)){const text=Buffer.from(blobs.get(d.hash)).toString('utf8');d.text=text.slice(0,Core.LIMITS.text);d.pages=[{page:1,text:d.text}];d.reading=text.length>d.text.length?'partial':text.trim()?'read':'unreadable';d.method='UTF-8 re-decoded from restored original by local runtime';}}Core.validateState(imported);return {imported,blobs};}
const server=http.createServer(async(req,res)=>{
  try{
    if(req.headers.host!==host){reply(res,403,{error:'Unrecognised host.'});return;}
    const url=new URL(req.url,origin),method=req.method;
    if(!['GET','POST'].includes(method)){reply(res,405,{error:'Method not allowed.'});return;}
    if(method==='POST'&&(req.headers.origin!==origin||!String(req.headers['content-type']||'').startsWith('application/json'))){reply(res,403,{error:'Same-origin JSON requests are required.'});return;}
    if(method==='GET'&&publicFiles[url.pathname]){const [file,mime]=publicFiles[url.pathname];reply(res,200,fs.readFileSync(path.join(root,file)),{'Content-Type':mime,'Content-Security-Policy':"default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self'; font-src 'self'; worker-src blob: https://cdnjs.cloudflare.com; connect-src 'self' https://cdnjs.cloudflare.com; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});return;}
    if(url.pathname==='/api/login'&&method==='POST'){
      const current=attempts.get('local')||{n:0,at:Date.now()};if(Date.now()-current.at>60000){current.n=0;current.at=Date.now();}if(++current.n>12){reply(res,429,{error:'Too many sign-in attempts. Try again in one minute.'});return;}attempts.set('local',current);
      const b=await body(req),u=typeof b.user==='string'?db.prepare('SELECT * FROM users WHERE id=? AND active=1').get(b.user):null;const candidate=scryptSync(String(b.password||'').slice(0,200),u?.salt||'dummy-local-salt',64);if(!u||!timingSafeEqual(candidate,Buffer.from(u.digest))){reply(res,401,{error:'Invalid credentials.'});return;}
      const sid=randomBytes(32).toString('hex'),csrf=randomBytes(32).toString('hex');sessions.set(sid,{actor:{id:u.id,role:u.role},csrf,expires:Date.now()+12*3600000});attempts.delete('local');reply(res,200,{actor:{id:u.id,role:u.role},csrf},{'Set-Cookie':`tfi_cp=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200`});return;
    }
    const sid=String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('tfi_cp='))?.slice(7),session=sessions.get(sid);if(!session||session.expires<Date.now()){if(sid)sessions.delete(sid);reply(res,401,{error:'Sign in to the private workspace.'});return;}
    const user=db.prepare('SELECT id,role FROM users WHERE id=? AND active=1').get(session.actor.id);if(!user){sessions.delete(sid);reply(res,401,{error:'Runtime access has been revoked.'});return;}const actor={id:user.id,role:user.role};
    if(method==='POST'&&req.headers['x-csrf-token']!==session.csrf){reply(res,403,{error:'Invalid request token.'});return;}
    if(url.pathname==='/api/me'&&method==='GET'){reply(res,200,{actor,csrf:session.csrf,mode:'private-local',version:Core.VERSION});return;}
    if(url.pathname==='/api/logout'&&method==='POST'){sessions.delete(sid);reply(res,200,{ok:true},{'Set-Cookie':'tfi_cp=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});return;}
    if(url.pathname==='/api/workspace'&&method==='GET'){reply(res,200,{workspace:Core.visible(state(),actor)});return;}
    if(['/api/original','/api/export'].includes(url.pathname)&&method==='GET'){
      const s=state(),c=s.cases.find(x=>x.id===url.searchParams.get('case'));if(!c||!Core.canSee(c,actor)){reply(res,404,{error:'Case not found.'});return;}
      if(url.pathname==='/api/original'){const d=c.documents.find(x=>x.id===url.searchParams.get('document'));if(!d)throw Error('Document not found.');const bytes=original(d.hash);if(!bytes)throw Error('Original unavailable.');reply(res,200,Buffer.from(bytes),{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(d.name)}`});return;}
      const hashes=[...new Set(c.documents.map(d=>d.hash))],w={...Core.blank(),revision:s.revision,cases:[c],history:s.history.filter(e=>e.caseId===c.id)};reply(res,200,{format:'tfi-case-bundle',bundleVersion:1,exportedAt:new Date().toISOString(),workspace:w,originals:hashes.map(hash=>{const bytes=original(hash);if(!bytes)throw Error('Original missing: export blocked.');return {hash,base64:Buffer.from(bytes).toString('base64')};})});return;
    }
    if(['/api/action','/api/import'].includes(url.pathname)&&method==='POST'){
      const input=await body(req);db.exec('BEGIN IMMEDIATE');try{
        const s=state();if(input.baseRevision!==s.revision){reply(res,409,{error:'The workspace changed. Reload and review before retrying.'});db.exec('ROLLBACK');return;}
        let next,result,blobs=new Map();
        if(url.pathname==='/api/import'){
          const checked=checkedBundle(input.bundle,actor),c=checked.imported.cases[0];if(input.newReference)c.ref=String(input.newReference).trim().toUpperCase();if(!/^[A-Z0-9][A-Z0-9._/-]{2,79}$/.test(c.ref)||s.cases.some(x=>x.ref===c.ref||x.id===c.id))throw Error('This case already exists. Restore into an empty workspace, or use a reviewed new reference.');next={...s,cases:[...s.cases,c],revision:s.revision+1,history:[...s.history,{revision:s.revision+1,at:new Date().toISOString(),actor:actor.id,caseId:c.id,action:'import',detail:'Originals verified; prior review retained as imported evidence, current review reset.'}]};Core.validateState(next);blobs=checked.blobs;result={caseId:c.id};
        }else{
          const action=input.action;if(action?.type==='addMember'&&!db.prepare('SELECT id FROM users WHERE id=?').get(action.member))throw Error('Create that runtime user before granting case access.');
          if(action?.type==='ingest'){
            const d=action.document,x=decodeOriginal(input.original,d?.hash);blobs.set(x.hash,x.bytes);action.document={...d,hash:x.hash,size:x.bytes.length};
            if(/\.(txt|csv)$/i.test(d.name)){const text=x.bytes.toString('utf8');action.document.text=text.slice(0,Core.LIMITS.text);action.document.pages=[{page:1,text:text.slice(0,Core.LIMITS.text)}];action.document.reading=text.length>Core.LIMITS.text?'partial':text.trim().length?'read':'unreadable';action.document.method='UTF-8 decoded from retained original by local runtime';action.document.coverage=text.length>Core.LIMITS.text?'Text truncated at 150,000 characters':'Entire UTF-8 text file';}
          }
          if(action?.type==='recordReceipt'){const c=s.cases.find(c=>c.id===action.caseId);if(!c||!Core.canSee(c,actor))throw Error('Case not found.');if(action.artifactHash!==createHash('sha256').update(JSON.stringify(Core.transferDescriptor(c))).digest('hex'))throw Error('Handoff digest differs from the current case.');}
          result=Core.dispatch(s,action,actor);next=result.state;
        }
        if(JSON.stringify(next).length>12*1024*1024)throw Error('Metadata limit reached. Export and review retention.');
        let total=Number(db.prepare('SELECT COALESCE(SUM(length(data)),0) AS size FROM originals').get().size);for(const [hash,bytes] of blobs)if(!original(hash))total+=bytes.length;if(total>Core.LIMITS.totalBytes)throw Error('Private original store limit reached (30 MB).');
        for(const [hash,bytes] of blobs)db.prepare('INSERT OR IGNORE INTO originals VALUES (?,?)').run(hash,bytes);save(next);db.exec('COMMIT');reply(res,200,{workspace:Core.visible(next,actor),caseId:result.caseId,duplicate:!!result.duplicate});
      }catch(e){db.exec('ROLLBACK');throw e;}return;
    }
    reply(res,404,{error:'Resource not found.'});
  }catch(e){reply(res,400,{error:e.message||'Request could not be completed.'});}
});
server.listen(port,'127.0.0.1',()=>console.log(`Case Preparation ${Core.VERSION}: ${origin}\nLoopback only. Data remains in ${data}. Stop with Ctrl+C. Sessions end when the server stops.`));
const stop=()=>server.close(()=>{db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
