// Original software MIT. Deterministic comparison of embedded structured fixtures only.
import {VERSION,CASE_ID,CONTEXT,SOURCES,REQUIREMENTS,EVIDENCE,PACKETS} from './fixtures.mjs';
export {VERSION,CASE_ID,CONTEXT,SOURCES,REQUIREMENTS,EVIDENCE,PACKETS};
const copy=x=>JSON.parse(JSON.stringify(x));
const fail=message=>{throw new Error(message)};
function log(s,type,detail){s.sequence++;s.audit.push({sequence:s.sequence,type,detail});s.disposition={status:'pending',reviewer:null,note:''};}
export function createCase(mode='gaps'){
 if(!['gaps','clean'].includes(mode))fail('Unknown embedded fixture');
 const s={schema:1,appVersion:VERSION,caseId:CASE_ID,context:{country:'',territory:'',regime:'',portal:'',bidderCountry:'',sourcesConfirmed:false,equivalenceReviewed:false},lots:['L1'],packet:'baseline',timezoneVerified:false,evidenceMode:mode,reviews:{},conflict:null,disposition:{status:'pending',reviewer:null,note:''},sequence:0,audit:[]};
 log(s,'created',`Embedded ${mode} fixture; no real tender data`);return s;
}
export function contextIssues(s){
 const issues=[];
 for(const [key,value]of Object.entries(CONTEXT))if(s.context[key]!==value)issues.push(`Confirm supported buyer ${key}; only the Spain/Asturias synthetic regime and embedded portal are implemented.`);
 if(!['Spain','England','Other'].includes(s.context.bidderCountry))issues.push('Select bidder home country separately.');
 if(!s.context.sourcesConfirmed)issues.push('Inspect and confirm the embedded source versions.');
 if(s.context.bidderCountry&&s.context.bidderCountry!=='Spain'&&!s.context.equivalenceReviewed)issues.push('Cross-border evidence requires manual equivalence review; no automatic country mapping.');
 if(!s.lots.length)issues.push('Select at least one lot.');
 if(s.conflict)issues.push('Unresolved source revision conflict.');
 return issues;
}
function evidenceFor(s,id){
 if(!id)return null;
 const e=copy(EVIDENCE[id]);
 if(s.evidenceMode==='clean'&&['E-REF','E-COST'].includes(id)){e.status='readable';e.version=2;e.section+=' (complete fixture v2)';e.text='Complete synthetic evidence, manually structured and reviewed as a fixture.';}
 return e;
}
export function rows(s){
 if(!s.lots.length)return [];
 const packet=PACKETS[s.packet];
 return REQUIREMENTS.filter(r=>r.lot==='common'||s.lots.includes(r.lot)).map(original=>{
  const r=copy(original);r.caseId=s.caseId;r.currency='EUR';r.source=original.id==='D-DEADLINE'?packet.source:r.source;
  r.sourceVersion=SOURCES[r.source].version;r.sourceLocation=SOURCES[r.source].location;r.sourceIssued=SOURCES[r.source].issued;r.checkedAt=SOURCES[r.source].checkedAt;r.sourceKind=SOURCES[r.source].kind;
  r.deadline=packet.deadline;r.timezone=s.timezoneVerified?'Europe/Madrid':'Unknown';r.offset=s.timezoneVerified?'UTC+01:00':'Unknown';
  r.timezoneSource=s.timezoneVerified?SOURCES[packet.zone?packet.source:'timezone'].location:'';
  r.evidence=evidenceFor(s,r.evidence);
  r.comparison=r.id==='D-DEADLINE'?(s.timezoneVerified?'matched':'unknown'):(r.evidence?.status==='readable'?'matched':r.evidence?.status==='missing'?'missing':'unreadable');
  r.explanation=r.id==='D-DEADLINE'?'Raw deadline copied from the stated source; timezone requires explicit source verification.':r.comparison==='matched'?'Structured fixture marks this record readable; semantic sufficiency is manual.':r.comparison==='missing'?'Required evidence was not supplied.':'Evidence cannot be read; no PDF parsing is claimed.';
  // No hash claim: this is an internal comparison token, not a file fingerprint.
  r.token=JSON.stringify([r.id,r.source,r.sourceVersion,r.id==='D-DEADLINE'?[r.deadline,r.timezone,r.timezoneSource]:r.evidence]);
  const review=s.reviews[r.id];r.review=review?.token===r.token?copy(review):{status:'pending',reviewer:null,note:''};return r;
 });
}
function invalidate(s,before,reason){
 const current=new Map(rows(s).map(r=>[r.id,r]));
 for(const old of before){const next=current.get(old.id);if(next&&old.token!==next.token&&s.reviews[old.id]){
  log(s,'review-reopened',{id:old.id,prior:copy(s.reviews[old.id]),reason});delete s.reviews[old.id];
 }}
}
export function setContext(state,changes){
 const allowed=['country','territory','regime','portal','bidderCountry','sourcesConfirmed','equivalenceReviewed'];
 if(Object.keys(changes).some(k=>!allowed.includes(k)))fail('Unsupported context field');
 for(const [key,value]of Object.entries(changes))if(['sourcesConfirmed','equivalenceReviewed'].includes(key)?typeof value!=='boolean':typeof value!=='string'||value.length>200)fail('Invalid context value');
 const s=copy(state);Object.assign(s.context,changes);
 if(Object.keys(changes).some(k=>['country','territory','regime','portal','bidderCountry'].includes(k)&&changes[k]!==state.context[k])){
  s.context.sourcesConfirmed=false;s.context.equivalenceReviewed=false;
  for(const [id,review]of Object.entries(s.reviews)){log(s,'review-reopened',{id,prior:review,reason:'Buyer regime or bidder context changed'});}s.reviews={};
 }
 log(s,'context-reviewed',changes);return s;
}
export function selectLots(state,lots){
 if(!Array.isArray(lots)||new Set(lots).size!==lots.length||lots.some(l=>!['L1','L2'].includes(l)))fail('Unknown or duplicate lot');
 const s=copy(state);s.lots=[...lots].sort();log(s,'lots-selected',{selected:s.lots,excluded:['L1','L2'].filter(l=>!lots.includes(l))});return s;
}
export function verifyTimezone(state,confirmed){const s=copy(state),before=rows(s);s.timezoneVerified=confirmed===true;log(s,'timezone-reviewed',{confirmed:s.timezoneVerified,source:s.timezoneVerified?(PACKETS[s.packet].zone?PACKETS[s.packet].source:'timezone'):null});invalidate(s,before,'Timezone evidence changed');return s;}
export function setEvidenceMode(state,mode){if(!['gaps','clean'].includes(mode))fail('Unknown fixture');const s=copy(state),before=rows(s);s.evidenceMode=mode;log(s,'embedded-evidence-changed',mode);invalidate(s,before,'Supplied evidence changed');return s;}
export function applyRevision(state,packet){
 if(!packet||packet.caseId!==CASE_ID)fail('Different procedure: no merge');
 if(!Object.values(PACKETS).some(p=>JSON.stringify(p)===JSON.stringify(packet)))fail('Only the embedded revision fixtures are supported');
 const current=PACKETS[state.packet];if(packet.id===current.id)return copy(state);
 if(state.conflict?.incoming===packet.id)return copy(state);
 const s=copy(state),before=rows(s);
 if(packet.version<=current.version){
  s.conflict={incoming:packet.id,kind:packet.version<current.version?'stale':'simultaneous',current:current.id};
  if(s.reviews['D-DEADLINE']){log(s,'review-reopened',{id:'D-DEADLINE',prior:s.reviews['D-DEADLINE'],reason:'Conflicting or stale source requires review'});delete s.reviews['D-DEADLINE'];}
  log(s,'source-conflict',s.conflict);return s;
 }
 s.packet=packet.id;s.timezoneVerified=false;s.context.sourcesConfirmed=false;s.conflict=null;log(s,'amendment-applied',{from:current.id,to:packet.id,changed:['D-DEADLINE']});invalidate(s,before,'Amended deadline/source version');return s;
}
export function resolveConflict(state,choice,reviewer,note){
 if(!state.conflict||!['retain-current','use-incoming'].includes(choice)||reviewer!=='Morgan Reviewer (fictional)'||!note?.trim())fail('A fictional reviewer and resolution reason are required');
 if(choice==='use-incoming'&&state.conflict.kind==='stale')fail('An older revision cannot silently replace the current one');
 const s=copy(state),before=rows(s),conflict=s.conflict;
 if(choice==='use-incoming'){s.packet=conflict.incoming;s.timezoneVerified=false;}
 s.conflict=null;s.context.sourcesConfirmed=false;log(s,'source-conflict-resolved',{conflict,choice,reviewer,note});invalidate(s,before,'Reviewer selected governing source');return s;
}
export function reviewRow(state,id,status,reviewer,note){
 if(!['approved','pending'].includes(status)||reviewer!=='Morgan Reviewer (fictional)'||!note?.trim())fail('Select the fictional reviewer and give a review note');
 const row=rows(state).find(r=>r.id===id);if(!row)fail('Requirement is not in the selected lots');
 if(status==='approved'&&(contextIssues(state).length||row.comparison!=='matched'))fail('Blocked or unverified evidence cannot be approved');
 const s=copy(state);const review={status,reviewer,note:note.trim(),token:row.token};log(s,'human-row-review',{id,previous:s.reviews[id]||null,review});s.reviews[id]=review;return s;
}
export function outcome(s){
 const matrix=rows(s),issues=contextIssues(s),gaps=matrix.filter(r=>r.comparison!=='matched'),pending=matrix.filter(r=>r.review.status!=='approved');
 return {status:issues.length||gaps.length?'blocked':pending.length?'review-required':'matrix-reviewed',issues,gaps:gaps.map(r=>r.id),pending:pending.map(r=>r.id),message:issues.length||gaps.length?'Blocked / not ready':pending.length?'Matched evidence still needs human review':'Sample matrix reviewed — bid/no-bid remains a separate human decision'};
}
export function recordDisposition(state,status,reviewer,note){
 if(!['hold','matrix-reviewed'].includes(status)||reviewer!=='Morgan Reviewer (fictional)'||!note?.trim())fail('Reviewer and disposition note are required');
 if(status==='matrix-reviewed'&&outcome(state).status!=='matrix-reviewed')fail('Cannot complete review while gaps or pending checks remain');
 const s=copy(state);log(s,'human-disposition',{status,reviewer,note});s.disposition={status,reviewer,note};return s;
}
const safe=x=>{let s=String(x??'');if(/^[\s\u0000-\u0020]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
export function exportCSV(s){
 const cols=['case_id','requirement_id','lot','stage','requirement','buyer_country','territory','regime','buyer_portal','bidder_home_country','equivalence_reviewed','source_kind','source_version','source_location','page','section','source_issued','checked_at','deadline_raw','timezone','offset','timezone_source','evidence_id','evidence_status','evidence_location','automatic_comparison','human_review','reviewer','review_note','matrix_status','human_disposition','audit_sequence'];
 const data=rows(s).map(r=>[s.caseId,r.id,r.lot,r.stage,r.text,s.context.country,s.context.territory,s.context.regime,s.context.portal,s.context.bidderCountry,s.context.equivalenceReviewed,r.sourceKind,r.sourceVersion,r.sourceLocation,r.page,r.section,r.sourceIssued,r.checkedAt,r.deadline,r.timezone,r.offset,r.timezoneSource,r.evidence?.id,r.evidence?.status,r.evidence?r.evidence.location+' '+r.evidence.section:'',r.comparison,r.review.status,r.review.reviewer,r.review.note,outcome(s).status,s.disposition.status,s.sequence]);
 return '\ufeff'+[cols,...data].map(line=>line.map(safe).join(',')).join('\r\n')+'\r\n';
}
export function auditCSV(s){return '\ufeff'+[['sequence','event','details'],...s.audit.map(a=>[a.sequence,a.type,JSON.stringify(a.detail)])].map(row=>row.map(safe).join(',')).join('\r\n')+'\r\n';}
export function restoreSnapshot(value){
 if(typeof value==='string'&&value.length>2000000)fail('Sample checkpoint is too large');
 const s=typeof value==='string'?JSON.parse(value):copy(value);
 const keys=['schema','appVersion','caseId','context','lots','packet','timezoneVerified','evidenceMode','reviews','conflict','disposition','sequence','audit'];
 if(!s||Object.keys(s).sort().join()!==keys.sort().join()||s.schema!==1||s.appVersion!==VERSION||s.caseId!==CASE_ID||!['gaps','clean'].includes(s.evidenceMode)||!PACKETS[s.packet]||typeof s.timezoneVerified!=='boolean'||!Number.isInteger(s.sequence)||s.sequence<0||!Array.isArray(s.audit)||s.audit.length!==s.sequence)fail('Unsupported or corrupt sample checkpoint');
 if(Object.keys(s.context).sort().join()!==Object.keys(createCase().context).sort().join()||['sourcesConfirmed','equivalenceReviewed'].some(k=>typeof s.context[k]!=='boolean')||['country','territory','regime','portal','bidderCountry'].some(k=>typeof s.context[k]!=='string'||s.context[k].length>200))fail('Invalid context');
 if(!Array.isArray(s.lots)||new Set(s.lots).size!==s.lots.length||s.lots.some(x=>!['L1','L2'].includes(x)))fail('Invalid lots');
 if(!s.reviews||typeof s.reviews!=='object'||Array.isArray(s.reviews)||Object.keys(s.reviews).some(id=>!REQUIREMENTS.some(r=>r.id===id)))fail('Invalid review records');
 if(s.audit.some((a,i)=>a.sequence!==i+1||typeof a.type!=='string')||!['pending','hold','matrix-reviewed'].includes(s.disposition.status))fail('Invalid audit or disposition');
 if(s.conflict&&(!PACKETS[s.conflict.incoming]||s.conflict.current!==s.packet||!['stale','simultaneous'].includes(s.conflict.kind)))fail('Invalid source conflict');
 for(const review of Object.values(s.reviews))if(!['pending','approved'].includes(review.status)||review.reviewer!=='Morgan Reviewer (fictional)'||typeof review.note!=='string'||!review.note.trim()||typeof review.token!=='string')fail('Invalid row review');
 if(s.disposition.status==='matrix-reviewed'&&outcome(s).status!=='matrix-reviewed')fail('Checkpoint disposition contradicts unresolved evidence');
 // Checkpoint is an unauthenticated same-browser sample record, not proof of reviewer identity or professional acceptance.
 return s;
}
export const STORAGE_KEY='tfi-tender-readiness-sample-v1';
export function saveCheckpoint(storage,state,expected){
 const prior=storage.getItem(STORAGE_KEY);if(prior!==expected)fail('Another tab or changed checkpoint: reopen before saving');
 restoreSnapshot(state);const text=JSON.stringify(state);storage.setItem(STORAGE_KEY,text);if(storage.getItem(STORAGE_KEY)!==text)fail('Save readback failed; no save confirmed');return text;
}
