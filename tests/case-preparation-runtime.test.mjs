import test from 'node:test';
import {createHash} from 'node:crypto';
import * as C from '../prototypes/case-preparation/source/core.mjs';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../prototypes/case-preparation'),script=path.join(root,'server.mjs');
async function freePort(){const s=net.createServer();await new Promise((ok,no)=>s.once('error',no).listen(0,'127.0.0.1',ok));const port=s.address().port;await new Promise(ok=>s.close(ok));return port;}
async function start(dir,port){const p=spawn(process.execPath,[script,'serve','--data',dir,'--port',String(port)],{stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let log='';const timer=setTimeout(()=>reject(Error('Runtime did not start.')),8000);p.stdout.on('data',d=>{log+=d;if(log.includes('Loopback only.')){clearTimeout(timer);resolve();}});p.once('exit',code=>{clearTimeout(timer);reject(Error('Runtime exited: '+code));});p.stderr.on('data',d=>{if(String(d).includes('EADDRINUSE')){clearTimeout(timer);reject(Error('Test port unavailable.'));}});});return p;}
async function stop(p){p.kill('SIGTERM');await new Promise(resolve=>p.once('exit',resolve));}
function cli(dir,...args){const r=spawnSync(process.execPath,[script,...args,'--data',dir],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
async function session(dir,port,user){const file=await readFile(path.join(dir,'first-login-'+user+'.txt'),'utf8'),password=/Password: (.+)/.exec(file)[1],origin='http://127.0.0.1:'+port;let cookie='',csrf='';
 const send=async(url,input,headers={})=>{const r=await fetch(origin+url,{method:input?'POST':'GET',headers:{...(input?{'Content-Type':'application/json',Origin:origin,'X-CSRF-Token':csrf}:{}),Cookie:cookie,...headers},body:input?JSON.stringify(input):undefined});const raw=await r.text();let data;try{data=JSON.parse(raw);}catch{data=raw;}return {status:r.status,data,headers:r.headers};};
 const login=await send('/api/login',{user,password});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];csrf=login.data.csrf;return {send,origin};
}
test('Private runtime: enforced identity, integrity, transaction conflicts, portable originals and fresh-process recovery',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'tfi-case-runtime-')),dir2=await mkdtemp(path.join(os.tmpdir(),'tfi-case-import-'));let p,p2;
 try{
  cli(dir,'init');cli(dir,'add-user','--user','operator','--role','operator');cli(dir,'add-user','--user','outsider','--role','reviewer');
  assert.equal((await stat(path.join(dir,'workspace.sqlite'))).mode&0o777,0o600);
  const port=await freePort();p=await start(dir,port);let admin=await session(dir,port,'admin'),op=await session(dir,port,'operator'),outsider=await session(dir,port,'outsider');
  assert.equal((await fetch(admin.origin+'/api/workspace')).status,401);
  assert.equal((await admin.send('/api/action',{baseRevision:0,action:{}},{'X-CSRF-Token':'wrong'})).status,403);
  assert.equal((await admin.send('/api/action',{baseRevision:0,action:{}},{Origin:'https://foreign.invalid'})).status,403);
  let r=await admin.send('/api/action',{baseRevision:0,action:{type:'createCase',ref:'RUN-001',client:'Fictional client',country:'GB',purpose:'Synthetic industrial preparation',instructionDate:'2026-12-09',valuationDate:'2026-11-30',asset:{label:'Example warehouse',kind:'industrial',interest:'Fictional leasehold',identifier:'Z9',location:'Synthetic address'}}});assert.equal(r.status,200);let w=r.data.workspace,c=w.cases[0];
  const mutate=async(action,who=admin)=>{const r=await who.send('/api/action',{baseRevision:w.revision,action:{caseId:c.id,...action}});if(r.status===200){w=r.data.workspace;c=w.cases[0];}return r;};
  assert.equal((await outsider.send('/api/workspace')).data.workspace.cases.length,0);
  assert.equal((await outsider.send('/api/export?case='+c.id)).status,404);
  const profile={name:'Synthetic industrial checklist',country:'GB',assetKinds:['industrial'],source:'Fictional requirements p1',version:'Fixture 1.0',effectiveFrom:'2026-01-01',effectiveTo:'',requirements:[{id:'engagement',label:'Instruction',type:'instruction',scope:'case',applicability:'required',reason:''}]};
  assert.equal((await mutate({type:'setProfile',profile,confirm:true})).status,200);
  const original=Buffer.from('VALUATION INSTRUCTION\nReference RUN-001\nThis retained original is entirely fictional.'),document={name:'RUN-001.txt',text:'FALSIFIED CLIENT TEXT',reading:'read',pages:[],coverage:'Untrusted client claim'};
  r=await admin.send('/api/action',{baseRevision:w.revision,action:{type:'ingest',caseId:c.id,document},original:original.toString('base64')});assert.equal(r.status,200);w=r.data.workspace;c=w.cases[0];const d=c.documents[0];assert.match(d.text,/entirely fictional/);assert.doesNotMatch(d.text,/FALSIFIED/);
  assert.equal((await mutate({type:'reviewDocument',documentId:d.id,documentType:'instruction',assetId:'',originalChecked:true,note:'Checked the retained fictional original.'})).status,200);
  assert.equal((await mutate({type:'addMember',member:'operator'})).status,200);
  assert.equal((await mutate({type:'approve',note:'Forged operator approval.'},op)).status,400);
  assert.equal((await mutate({type:'recordEnvironment',environment:{host:'Private loopback test',mode:'Manual / deterministic',provider:'none',model:'none',modelVersion:'not applicable'},confirm:true,note:'Actual source, role and original-integrity checks performed in this temporary runtime.'})).status,200);
  assert.equal((await mutate({type:'approve',note:'Administrative test accepted.'})).status,200);assert.ok(c.approval);
  assert.equal((await mutate({type:'recordCorrection',kind:'missing evidence',reason:'missing information',affectsCase:true,issue:'Check the fictional file handoff',proposal:'Inspect original and transfer scope',evidence:'Synthetic runtime exercise'})).status,200);
  assert.equal((await mutate({type:'approve',note:'Must remain blocked.'})).status,400);
  const correctionId=c.corrections[0].id;
  assert.equal((await mutate({type:'decideCorrection',correctionId,decision:'accepted',note:'Accepted for a checked source review.'},op)).status,400);
  assert.equal((await mutate({type:'decideCorrection',correctionId,decision:'rejected',note:'The original and configured scope already resolve this synthetic issue.'})).status,200);
  assert.equal((await mutate({type:'approve',note:'Accepted after actual synthetic review.'})).status,200);
  assert.equal((await mutate({type:'logWork',category:'transfer',minutes:2.5,note:'Fictional export integrity and scope check.'})).status,200);
  const process={type:'saveOperation',appId:'inspection-preparation',assetId:c.assets[0].id,config:{caseId:c.ref,client:c.client,visitAt:'2026-12-15T10:00:00+00:00',timezone:'Europe/London',accessConfirmed:'no',contact:'Fictional test contact'},data:{items:[]}};
  assert.equal((await mutate(process,op)).status,200);assert.ok(c.approval);const processKey=process.appId+':'+process.assetId;
  assert.ok(c.operations[processKey].findings.some(f=>f.title==='Access not confirmed'));
  assert.equal((await mutate({type:'reviewOperation',appId:process.appId,assetId:process.assetId,note:'Attempt by operator.'},op)).status,400);
  assert.equal((await mutate({type:'reviewOperation',appId:process.appId,assetId:process.assetId,note:'Synthetic review; access remains open.'})).status,200);
  assert.equal((await outsider.send('/api/action',{baseRevision:w.revision,action:{caseId:c.id,...process}})).status,400);
  assert.equal((await admin.send('/source/operations.mjs')).status,200);
  const t={type:'recordReceipt',marker:C.caseMarker(c),artifactHash:createHash('sha256').update(JSON.stringify(C.transferDescriptor(c))).digest('hex'),destination:'Synthetic runtime receiver',reference:'RECEIPT-001',note:'Inspected the synthetic payload; no live firm connection.'};
  assert.equal((await mutate({...t,artifactHash:'0'.repeat(64)})).status,400);
  assert.equal((await mutate(t,op)).status,400);
  assert.equal((await mutate(t)).status,200);assert.equal(c.adoption.transfers.length,1);
  assert.equal((await mutate(t)).data.duplicate,true);
  const backup=(await admin.send('/api/export?case='+c.id)).data;assert.equal(Buffer.from(backup.originals[0].base64,'base64').toString(),original.toString());
  const unauthorized=await outsider.send('/api/original?case='+c.id+'&document='+d.id);assert.equal(unauthorized.status,404);
  const base=w.revision,pair=await Promise.all([admin.send('/api/action',{baseRevision:base,action:{type:'addMember',caseId:c.id,member:'operator'}}),admin.send('/api/action',{baseRevision:base,action:{type:'addMember',caseId:c.id,member:'operator'}})]);assert.deepEqual(pair.map(x=>x.status).sort(),[200,409]);
  await stop(p);p=null;p=await start(dir,port);admin=await session(dir,port,'admin');r=await admin.send('/api/workspace');w=r.data.workspace;c=w.cases[0];assert.ok(c.approval);assert.equal(c.operations[processKey].review.actor,'admin');assert.equal(c.corrections[0].status,'rejected');assert.equal(c.workLog[0].minutes,2.5);assert.ok(c.environment.confirmed);assert.equal(c.documents[0].review.actor,'admin');assert.equal((await admin.send('/api/export?case='+c.id)).data.originals[0].base64,backup.originals[0].base64);
  cli(dir2,'init');const port2=await freePort();p2=await start(dir2,port2);const second=await session(dir2,port2,'admin');const tampered=structuredClone(backup);tampered.originals[0].base64=Buffer.from('tampered original').toString('base64');assert.equal((await second.send('/api/import',{baseRevision:0,bundle:tampered})).status,400);assert.equal((await second.send('/api/workspace')).data.workspace.revision,0);
  r=await second.send('/api/import',{baseRevision:0,bundle:backup});assert.equal(r.status,200);const restored=r.data.workspace.cases[0];assert.equal(restored.approval,null);assert.equal(restored.profile.confirmed,null);assert.equal(restored.documents[0].review,null);assert.ok(restored.importedEvidence.approval);assert.equal(restored.operations[processKey].review,null);assert.equal(restored.operations[processKey].findings,null);assert.equal((await second.send('/api/export?case='+restored.id)).data.originals[0].base64,backup.originals[0].base64);
  const before=r.data.workspace.revision;assert.equal((await second.send('/api/import',{baseRevision:before,bundle:backup})).status,400);assert.equal((await second.send('/api/workspace')).data.workspace.revision,before);
  const operatorAgain=await session(dir,port,'operator');cli(dir,'disable-user','--user','operator');assert.equal((await operatorAgain.send('/api/workspace')).status,401);
 }finally{if(p)await stop(p);if(p2)await stop(p2);await rm(dir,{recursive:true,force:true});await rm(dir2,{recursive:true,force:true});}
});
