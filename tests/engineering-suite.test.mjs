import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as C from '../prototypes/engineering-workbench/source/core.mjs';
const models=JSON.parse(fs.readFileSync(new URL('../content/engineering-methods/methods.json',import.meta.url)));
const [permit,site]=models;
const run=(m,edit=()=>{})=>{const s=C.newState(m,true);edit(s);return C.run(m,s);};
const has=(s,title)=>s.lastResult.findings.some(f=>f.title===title);
for(const m of models){
 test(m.id+' keeps open work on replay and restore',()=>{let s=run(m);const rev=s.revision;s=C.run(m,s);assert.equal(s.revision,rev);assert.ok(s.lastResult.open>0);s=C.review(m,s,'Human','Review noted; open items retained');const text=JSON.stringify(s);const next=C.restore(m,text);assert.equal(next.decisions.reviewer,undefined);assert.equal(next.lastResult,null);assert.equal(C.run(m,next).lastResult.open,s.lastResult.open);});
 test(m.id+' invalidates review on changed evidence',()=>{let s=C.review(m,run(m),'Human','Review');s.config.client='Changed client';assert.throws(()=>C.review(m,s,'Human','Stale review'));s=C.run(m,s);assert.deepEqual(s.decisions,{});});
 test(m.id+' rejects foreign scope and unknown input fields',()=>{assert.throws(()=>run(m,s=>s.config.extra='bad'));assert.throws(()=>run(m,s=>s.data[m.tables[0].key][0].unexpected='bad'));const s=run(m,s=>s.data[m.tables[0].key][0].caseId='FOREIGN');assert.ok(has(s,'Case mismatch'));});
 test(m.id+' rejects duplicate rows, invalid enums and oversized data',()=>{assert.throws(()=>run(m,s=>s.data[m.tables[0].key].push({...s.data[m.tables[0].key][0]})));assert.throws(()=>run(m,s=>s.config.client='x'.repeat(2001)));assert.throws(()=>run(m,s=>{const t=m.tables.find(t=>t.fields.some(f=>f.includes('|'))),key=t.fields.find(f=>f.includes('|')).split('|')[0];s.data[t.key][0][key]='invented';}));});
 test(m.id+' rejects corrupt/foreign imports and retains caller state',()=>{const s=run(m),before=JSON.stringify(s);assert.throws(()=>C.restore(m,'{'));assert.throws(()=>C.restore(m,JSON.stringify({...s,appId:'foreign'})));assert.throws(()=>C.restore(m,JSON.stringify({...s,appVersion:'99.0.0'})));assert.equal(JSON.stringify(s),before);});
 test(m.id+' missing setup blocks dependent conclusions',()=>{const s=run(m,s=>s.config.reviewer='');assert.ok(has(s,'Configuration incomplete'));assert.equal(s.lastResult.findings.filter(f=>f.level==='info').length,0);});
 test(m.id+' source gaps remain visible',()=>{const s=run(m,s=>s.data[m.tables[0].key][0].locator='');assert.ok(has(s,'Source locator missing'));});
 test(m.id+' handoff reports stale checks and human boundaries',()=>{const s=C.newState(m,true);const h=C.handoff(m,s);assert.match(h,/CHECKS STALE/);assert.ok(h.includes(m.boundary));});
}
test('permit cannot infer submission or grant from a fee',()=>{const s=run(permit);assert.ok(has(s,'Completion not evidenced'));assert.ok(has(s,'Permit status remains separate'));assert.ok(has(s,'Applicability unresolved'));});
test('permit detects competing reviewed document versions',()=>{const s=run(permit,s=>{s.data.documents[0].status='current';s.data.documents[0].reviewed='yes';s.data.documents.push({...s.data.documents[0],id:'D2',version:'2'});});assert.ok(has(s,'Conflicting current documents'));});
test('permit rejects unmapped and wrong-case attachments',()=>{let s=run(permit,s=>s.data.documents[0].requirementId='OTHER');assert.ok(has(s,'Unmapped document'));s=run(permit,s=>s.data.documents[0].caseId='OTHER');assert.ok(has(s,'Case mismatch'));assert.ok(has(s,'Requirement needs a reviewed document'));});
test('permit tracks supplied dates without invented statutory calculation',()=>{const s=run(permit,s=>{s.data.steps[0].dueDate='2026-02-30';s.data.requirements[0].checkedAt='2027-01-01';});assert.ok(has(s,'Deadline needs confirmation'));assert.ok(has(s,'Requirement date unresolved'));});
test('site cannot invent decision authority or close reported done',()=>{const s=run(site,s=>s.data.observations[0].kind='decided');assert.ok(has(s,'Decision authority missing'));assert.ok(has(s,'Open corrective action'));});
test('site closure requires actual evidence and reviewer',()=>{const s=run(site,s=>s.data.actions[0].status='verified-closed');assert.ok(has(s,'Closure not evidenced'));assert.ok(has(s,'Open corrective action'));});
test('site drawing changes and unknown visits stay visible',()=>{const s=run(site,s=>{s.data.observations[0].projectVersion='Project revision 1';s.data.communications[0].visitId='V999';});assert.ok(has(s,'Project revision differs'));assert.ok(has(s,'Communication visit mismatch'));});
test('site alleged sending without receipt remains blocked',()=>{const s=run(site,s=>s.data.communications[0].status='reported-sent');assert.ok(has(s,'Sending not evidenced'));});
test('site orphan observation cannot support closure',()=>{const s=run(site,s=>{s.data.observations[0].visitId='FOREIGN';s.data.actions[0].status='verified-closed';s.data.actions[0].closureEvidence='claim';s.data.actions[0].reviewedBy='claim';});assert.ok(has(s,'Unknown visit'));assert.ok(has(s,'Unknown observation'));assert.ok(has(s,'Closure not evidenced'));});
