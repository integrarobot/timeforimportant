import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/assets/apps/tender-readiness/core.mjs';
const reviewer='Morgan Reviewer (fictional)';
function configured(mode='gaps'){
 let s=C.createCase(mode);s=C.setContext(s,{...C.CONTEXT,bidderCountry:'Spain'});s=C.setContext(s,{sourcesConfirmed:true});return C.verifyTimezone(s,true);
}
function approve(s,id){return C.reviewRow(s,id,'approved',reviewer,'Inspected the cited embedded source and evidence; fictional review.');}
function approveMatched(s){for(const r of C.rows(s))if(r.comparison==='matched')s=approve(s,r.id);return s;}
test('No jurisdiction or timezone defaults; blank/unsupported buyer context blocks approval',()=>{
 let s=C.createCase();assert.ok(C.contextIssues(s).length);assert.equal(C.outcome(s).status,'blocked');assert.equal(C.rows(s).find(r=>r.id==='D-DEADLINE').timezone,'Unknown');assert.throws(()=>approve(s,'C-DECL'));
 for(const field of Object.keys(C.CONTEXT)){let t=configured('clean');t=C.setContext(t,{[field]:'unsupported'});assert.equal(C.outcome(t).status,'blocked');assert.throws(()=>approve(t,'C-DECL'));}
 assert.throws(()=>C.setContext(s,{sourcesConfirmed:'yes'}));
});
test('Bidder home country is independent; cross-border equivalence remains manual',()=>{
 let s=configured('clean');s=C.setContext(s,{bidderCountry:'England'});s=C.setContext(s,{sourcesConfirmed:true});assert.equal(s.context.country,'Spain');assert.equal(C.outcome(s).status,'blocked');s=C.setContext(s,{equivalenceReviewed:true});assert.equal(C.outcome(s).status,'review-required');
});
test('No excluded lot requirements/evidence in matrix, gaps or spreadsheet; no lots means no requirements',()=>{
 let s=configured();assert.ok(C.rows(s).every(r=>r.lot!=='L2'));assert.ok(!C.exportCSV(s).includes('L2-PLANT'));assert.ok(!C.exportCSV(s).includes('E-PLANT'));assert.throws(()=>approve(s,'L2-PLANT'));
 s=C.selectLots(s,['L2']);assert.ok(C.rows(s).some(r=>r.id==='L2-PLANT'));assert.ok(!C.rows(s).some(r=>r.id.startsWith('L1-')));assert.ok(!C.exportCSV(s).includes('L1-METHOD'));
 s=C.selectLots(s,[]);assert.deepEqual(C.rows(s),[]);assert.equal(C.exportCSV(s).split('\r\n').length,2);assert.equal(C.outcome(s).status,'blocked');
});
test('Missing, unreadable and matched are distinct; agent matches cannot become human approval',()=>{
 const s=configured();assert.equal(C.rows(s).find(r=>r.id==='L1-REF').comparison,'missing');assert.equal(C.rows(s).find(r=>r.id==='L1-COST').comparison,'unreadable');assert.equal(C.rows(s).find(r=>r.id==='C-DECL').review.status,'pending');
 assert.throws(()=>approve(s,'L1-REF'));assert.throws(()=>approve(s,'L1-COST'));assert.throws(()=>C.recordDisposition(s,'matrix-reviewed',reviewer,'No'));
});
test('Critical A2: reopen only changed row, retain unaffected IDs/checks and independent gap; preserve prior decision',()=>{
 const before=approveMatched(configured());const unchanged=C.rows(before).filter(r=>r.id!=='D-DEADLINE').map(r=>[r.id,r.token,r.review]);
 const after=C.applyRevision(before,C.PACKETS.amendment);const changed=C.rows(after).find(r=>r.id==='D-DEADLINE');
 assert.equal(changed.review.status,'pending');assert.equal(changed.timezone,'Unknown');assert.equal(changed.sourceVersion,2);
 assert.deepEqual(C.rows(after).filter(r=>r.id!=='D-DEADLINE').map(r=>[r.id,r.token,r.review]),unchanged);
 assert.ok(after.audit.some(a=>a.type==='review-reopened'&&a.detail.id==='D-DEADLINE'&&a.detail.prior.status==='approved'));
 assert.equal(C.rows(after).find(r=>r.id==='L1-REF').comparison,'missing');assert.equal(C.outcome(after).status,'blocked');
 let reviewed=approve(C.setContext(C.verifyTimezone(after,true),{sourcesConfirmed:true}),'D-DEADLINE');assert.equal(C.outcome(reviewed).status,'blocked');assert.ok(!C.rows(reviewed).some(r=>r.lot==='L2'));
});
test('Current-revision replay is a no-op; stale revision blocks without rolling back',()=>{
 const s=C.applyRevision(approveMatched(configured()),C.PACKETS.amendment);assert.deepEqual(C.applyRevision(s,C.PACKETS.amendment),s);
 const t=C.applyRevision(s,C.PACKETS.baseline);assert.equal(t.packet,'amendment');assert.equal(t.conflict.kind,'stale');assert.equal(C.outcome(t).status,'blocked');assert.deepEqual(C.applyRevision(t,C.PACKETS.baseline),t);assert.throws(()=>C.resolveConflict(t,'use-incoming',reviewer,'Older source'));
});
test('Simultaneous conflicting sources need reasoned human resolution; wrong procedure and modified packets reject',()=>{
 let s=C.applyRevision(configured(),C.PACKETS.amendment);s=C.applyRevision(s,C.PACKETS.conflict);assert.equal(s.conflict.kind,'simultaneous');assert.equal(C.outcome(s).status,'blocked');assert.throws(()=>C.resolveConflict(s,'retain-current',reviewer,''));s=C.resolveConflict(s,'use-incoming',reviewer,'Synthetic source choice only');assert.equal(s.packet,'conflict');assert.equal(C.rows(s).find(r=>r.id==='D-DEADLINE').review.status,'pending');
 assert.throws(()=>C.applyRevision(s,{...C.PACKETS.amendment,caseId:'SOME-OTHER-PROCEDURE'}));assert.throws(()=>C.applyRevision(s,{...C.PACKETS.amendment,deadline:'invented'}));
});
test('Clean case needs all individual reviews and an independent reviewer disposition; any change reopens disposition',()=>{
 let s=configured('clean');assert.equal(C.outcome(s).status,'review-required');s=approveMatched(s);assert.equal(C.outcome(s).status,'matrix-reviewed');assert.equal(s.disposition.status,'pending');s=C.recordDisposition(s,'matrix-reviewed',reviewer,'Checked synthetic matrix only; no bid decision');assert.equal(s.disposition.status,'matrix-reviewed');s=C.applyRevision(s,C.PACKETS.amendment);assert.equal(s.disposition.status,'pending');assert.equal(C.outcome(s).status,'blocked');
});
test('Supplying clean evidence only invalidates changed evidence reviews; selected lot check IDs persist',()=>{
 const s=approveMatched(configured());const t=C.setEvidenceMode(s,'clean');assert.equal(C.rows(t).find(r=>r.id==='C-DECL').review.status,'approved');assert.equal(C.rows(t).find(r=>r.id==='L1-REF').review.status,'pending');assert.equal(C.rows(t).find(r=>r.id==='L1-COST').comparison,'matched');
});
test('Checkpoint round-trip retains versions, pending work, reviews and stable IDs; corrupt or incompatible state rejects',()=>{
 const s=C.applyRevision(approveMatched(configured()),C.PACKETS.amendment);const t=C.restoreSnapshot(JSON.stringify(s));assert.deepEqual(t,s);assert.deepEqual(C.rows(t).map(r=>r.id),C.rows(s).map(r=>r.id));assert.equal(C.outcome(t).status,'blocked');
 for(const edit of [x=>x.schema=99,x=>x.caseId='other',x=>x.lots=['L3'],x=>x.context.sourcesConfirmed='true',x=>x.audit.pop(),x=>x.packet='unknown',x=>x.evidenceMode='external',x=>x.upload='private']){const bad=structuredClone(s);edit(bad);assert.throws(()=>C.restoreSnapshot(bad));}
 assert.throws(()=>C.restoreSnapshot('{'));
});
test('Save/readback, second-writer conflicts, interrupted writes and unavailable stores never claim success',()=>{
 const values=new Map();const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};const s=configured();const one=C.saveCheckpoint(storage,s,null);assert.deepEqual(C.restoreSnapshot(storage.getItem(C.STORAGE_KEY)),s);
 assert.throws(()=>C.saveCheckpoint(storage,s,null));assert.equal(values.get(C.STORAGE_KEY),one);
 assert.throws(()=>C.saveCheckpoint({...storage,setItem(){throw Error('quota')}},C.verifyTimezone(s,false),one));assert.equal(values.get(C.STORAGE_KEY),one);
 assert.throws(()=>C.saveCheckpoint({getItem(){throw Error('store unavailable')}},s,null));
 const bad={getItem:()=>null,setItem(){}};assert.throws(()=>C.saveCheckpoint(bad,s,null));
});
test('CSV preserves citations, jurisdictions and separate decision fields; hostile formula prefixes are neutralised',()=>{
 let s=configured();s=C.reviewRow(s,'C-DECL','approved',reviewer,'\t=HYPERLINK("bad")');const csv=C.exportCSV(s);assert.ok(csv.startsWith('\ufeff'));assert.ok(csv.includes("'=HYPERLINK"));assert.ok(csv.includes('bidder_home_country'));assert.ok(csv.includes('automatic_comparison'));assert.ok(csv.includes('human_review'));assert.ok(csv.includes('sources.html#rules'));assert.ok(!csv.includes('L2-PLANT'));assert.ok(C.auditCSV(s).includes('human-row-review'));
});
test('Source text is only embedded data, no operational capabilities or inferred file fingerprints',()=>{
 const s=configured();assert.ok(Object.values(C.SOURCES).every(source=>source.location.startsWith('sources.html#')));assert.ok(C.rows(s).every(r=>!('hash'in r)));assert.throws(()=>C.reviewRow(s,'C-DECL','ready',reviewer,'No'));assert.throws(()=>C.reviewRow(s,'C-DECL','approved','Agent','No'));assert.throws(()=>C.recordDisposition(s,'submit',reviewer,'No'));
});

test('A genuinely new Node execution recovers changed-source pending work from the checkpoint',async()=>{
 const {spawnSync}=await import('node:child_process');const s=C.applyRevision(approveMatched(configured()),C.PACKETS.amendment);
 const moduleUrl=new URL('../src/assets/apps/tender-readiness/core.mjs',import.meta.url).href;
 const script=`import {readFileSync} from 'node:fs';import * as C from ${JSON.stringify(moduleUrl)};const s=C.restoreSnapshot(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify({rows:C.rows(s).map(r=>[r.id,r.review.status,r.comparison]),outcome:C.outcome(s).status,audit:s.audit.length}));`;
 const child=spawnSync(process.execPath,['--input-type=module','-e',script],{input:JSON.stringify(s),encoding:'utf8'});assert.equal(child.status,0,child.stderr);const actual=JSON.parse(child.stdout);assert.equal(actual.outcome,'blocked');assert.deepEqual(actual.rows,C.rows(s).map(r=>[r.id,r.review.status,r.comparison]));assert.equal(actual.audit,s.audit.length);
});
