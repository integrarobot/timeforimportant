/* Time for Important — original software MIT. Shared intake and gap-review engine. */
import * as Ops from './operations.mjs';
export const VERSION='0.5.0';
export const SCHEMA='tfi-case-preparation';
export const LIMITS={cases:50,documents:100,fileBytes:5*1024*1024,totalBytes:30*1024*1024,pages:120,text:150000};
export const KINDS=['residential','commercial','industrial','land','rural','development','mixed','other'];
export const TYPES=['instruction','title','property','plans','photos','lease','client','other'];
const copy=x=>structuredClone(x);
const clean=(x,n=500)=>{if(typeof x!=='string'||x.length>n)throw Error('Invalid or overlong text.');return x.trim();};
const required=(x,n=500)=>{const s=clean(x,n);if(!s)throw Error('A required field is empty.');return s;};
const id=()=>crypto.randomUUID();
export const hasRef=(text,ref)=>new RegExp('(^|[^a-z0-9])'+ref.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])','i').test(text);
const date=x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x)||new Date(x+'T00:00:00Z').toISOString().slice(0,10)!==x)throw Error('Use a valid YYYY-MM-DD date.');return x;};
export function classify(text){const t=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const found=[['instruction',/valuation instruction|engagement letter|hoja de encargo/],['title',/title record|land registry|nota simple|ownership record/],['property',/property particulars|property record|ficha catastral/],['plans',/floor plan|measured sketch|plano de planta/],['lease',/lease agreement|contrato de arrendamiento/],['photos',/photo schedule|photographs|reportaje fotografico/]].filter(([,r])=>r.test(t));return found.length===1?found[0][0]:'other';}
export function blank(){return {schema:SCHEMA,schemaVersion:1,version:VERSION,revision:0,cases:[],history:[]};}
export function canSee(c,actor){return actor.role==='admin'||c.members.includes(actor.id);}
export function visible(s,actor){const out=copy(s);out.cases=out.cases.filter(c=>canSee(c,actor));out.history=out.history.filter(e=>out.cases.some(c=>c.id===e.caseId));return out;}
export function profileTemplate(){return {name:'Firm-approved checklist',country:'',assetKinds:[],source:'',version:'',effectiveFrom:'',effectiveTo:'',confirmed:null,requirements:[{id:'engagement',label:'Instruction / engagement',type:'instruction',scope:'case',applicability:'required',reason:''},{id:'property',label:'Property description',type:'property',scope:'asset',applicability:'required',reason:''}]};}
function asset(a){return {id:a.id||id(),label:required(a.label,200),kind:required(a.kind,80),interest:required(a.interest,200),identifier:clean(a.identifier||'',200),location:clean(a.location||'',400)};}
function profile(p){
  if(!p||!Array.isArray(p.requirements)||p.requirements.length<1||p.requirements.length>40||!Array.isArray(p.assetKinds)||p.assetKinds.length>20)throw Error('A checklist needs 1–40 requirements and a property-type scope.');
  const out={name:required(p.name,160),country:required(p.country,2).toUpperCase(),assetKinds:p.assetKinds.map(k=>required(k,80)),source:required(p.source,1000),version:required(p.version,80),effectiveFrom:date(p.effectiveFrom),effectiveTo:p.effectiveTo?date(p.effectiveTo):'',confirmed:null,requirements:p.requirements.map(r=>({id:required(r.id,80),label:required(r.label,200),type:required(r.type,80),scope:r.scope,applicability:r.applicability,reason:clean(r.reason||'',600)}))};
  if(!/^[A-Z]{2}$/.test(out.country)||!out.assetKinds.length||new Set(out.requirements.map(r=>r.id)).size!==out.requirements.length||out.effectiveTo&&out.effectiveTo<out.effectiveFrom)throw Error('Invalid checklist country, types, dates or duplicate requirement IDs.');
  for(const r of out.requirements){if(!['case','asset'].includes(r.scope)||!['required','optional','unresolved','not-applicable'].includes(r.applicability))throw Error('Invalid requirement scope or applicability.');if(r.applicability==='not-applicable'&&r.reason.length<8)throw Error('An excluded requirement needs an explicit reason.');}
  return out;
}
export function inspect(c){
  const problems=[],rows=[];
  if(!c.profile?.confirmed)problems.push('Applicable checklist is not confirmed by an authorised reviewer.');
  if(c.profile){if(c.profile.country!==c.country)problems.push('Checklist country differs from the case.');if(c.assets.some(a=>!c.profile.assetKinds.includes(a.kind)))problems.push('Checklist does not cover every property type.');if(c.instructionDate<c.profile.effectiveFrom||c.profile.effectiveTo&&c.instructionDate>c.profile.effectiveTo)problems.push('Checklist is outside its effective dates for this instruction.');
    for(const r of c.profile.requirements){for(const target of r.scope==='asset'?c.assets:[null]){
      const docs=c.documents.filter(d=>d.status==='active'&&d.type===r.type&&(!target||d.assetId===target.id));
      const usable=docs.filter(d=>d.review&&d.association==='confirmed'&&d.versionResolved);
      const unmapped=target?c.documents.filter(d=>d.status==='active'&&d.type===r.type&&!d.assetId):[];
      const status=r.applicability==='unresolved'?'Applicability unresolved':r.applicability==='not-applicable'?'Not applicable':r.applicability==='optional'?'Optional':usable.length?'Reviewed evidence':docs.length?'Needs review':unmapped.length?'Needs property association':'Missing';
      const blocked=r.applicability==='unresolved'||r.applicability==='required'&&!usable.length;
      const row={...r,assetId:target?.id||'',assetLabel:target?.label||'Whole case',status,blocked,documents:[...new Set([...docs,...unmapped].map(d=>d.id))],accepted:usable.map(d=>d.id)};rows.push(row);if(blocked)problems.push(r.label+' · '+row.assetLabel+': '+status.toLowerCase()+'.');
    }}
  }
  for(const d of c.documents.filter(d=>d.status==='active')){if(!d.review||d.association!=='confirmed'||!d.versionResolved)problems.push(d.name+': '+(!d.versionResolved?'choose the current version':d.association==='unresolved'?'resolve case association':'review the original and classification')+'.');}
  for(const f of c.facts){if(f.disposition==='rejected')continue;const d=c.documents.find(d=>d.id===f.documentId);if(!d||d.status!=='active'||!d.review||!d.versionResolved||d.association!=='confirmed')problems.push(f.field+': source is no longer reviewed current evidence; reject or replace this observation.');else if(!f.review)problems.push(f.field+': review the proposed observation.');}
  if(!c.environment?.confirmed||c.environment.confirmed.signature!==environmentSignature(c.environment))problems.push('Record the working environment and a reviewer check before handoff.');
  for(const x of c.corrections||[])if(x.affectsCase&&!['rejected','resolved'].includes(x.status))problems.push('Correction needs a decision: '+x.issue);
  return {rows,problems,ready:problems.length===0,received:c.documents.filter(d=>d.status==='active').length,reviewed:c.documents.filter(d=>d.status==='active'&&d.review).length,missing:rows.filter(r=>r.status==='Missing').length,prepared:!!c.approval&&problems.length===0};
}
export function validateState(input){
  if(input?.version==='0.1.0'&&input.cases?.some(c=>c.operations))throw Error('Legacy state cannot contain new process records.');
  if(!input||input.schema!==SCHEMA||input.schemaVersion!==1||!['0.1.0','0.2.0','0.2.2','0.3.0',VERSION].includes(input.version)||!Number.isSafeInteger(input.revision)||input.revision<0||!Array.isArray(input.cases)||input.cases.length>LIMITS.cases||!Array.isArray(input.history)||input.history.length>10000)throw Error('Unsupported or invalid workspace.');
  const s=copy(input),ids=new Set(),refs=new Set();const upgrading=s.version!==VERSION;s.version=VERSION;let bytes=0;
  for(const c of s.cases){if(upgrading){c.upgradeEvidence={fromVersion:input.version,priorApproval:c.approval,operationReviews:Object.fromEntries(Object.entries(c.operations||{}).map(([k,e])=>[k,e.review])),environment:copy(c.environment||null),earlierUpgrade:c.upgradeEvidence||null};c.approval=null;if(c.environment)c.environment.confirmed=null;for(const e of Object.values(c.operations||{})){e.review=null;e.findings=null;e.sourceMarker='upgraded-needs-refresh';}}validateEnhancements(c);validateAdoption(c);required(c.id,80);if(ids.has(c.id)||refs.has(c.ref))throw Error('Duplicate case identity.');ids.add(c.id);refs.add(c.ref);required(c.ref,80);required(c.client,200);required(c.purpose,300);required(c.country,2);date(c.instructionDate);date(c.valuationDate);if(!Array.isArray(c.members)||!c.members.length||c.members.some(m=>typeof m!=='string')||!Array.isArray(c.assets)||!c.assets.length||c.assets.length>30||!Array.isArray(c.documents)||c.documents.length>LIMITS.documents||!Array.isArray(c.facts)||c.facts.length>300)throw Error('Invalid case records.');
    if(c.evidenceRevision===undefined)c.evidenceRevision=0;if(!Number.isSafeInteger(c.evidenceRevision)||c.evidenceRevision<0)throw Error('Invalid evidence revision.');
    if(c.operations){if(typeof c.operations!=='object'||Array.isArray(c.operations)||Object.keys(c.operations).length>48)throw Error('Invalid process store.');let total=0;for(const [k,e] of Object.entries(c.operations)){Ops.checkEntry(c,e);if(k!==Ops.key(e.appId,e.assetId))throw Error('Process key differs.');total+=Object.values(e.data).reduce((n,rows)=>n+rows.length,0);if(e.findings!==null)e.findings=Ops.run(c,e.appId,e.assetId,e.config,e.data).findings;}if(total>1000)throw Error('At most 1,000 process rows per case.');}

    const assetIds=new Set();for(const a of c.assets){asset(a);if(assetIds.has(a.id))throw Error('Duplicate property identity.');assetIds.add(a.id);}
    if(c.profile)profile(c.profile);
    const docIds=new Set();for(const d of c.documents){if(docIds.has(d.id))throw Error('Duplicate document identity.');docIds.add(d.id);required(d.id,80);required(d.name,220);if(!/^[a-f0-9]{64}$/.test(d.hash)||!Number.isInteger(d.size)||d.size<1||d.size>LIMITS.fileBytes||!['active','excluded','superseded'].includes(d.status)||!['read','partial','unreadable'].includes(d.reading)||!['proposed','confirmed','unresolved'].includes(d.association)||typeof d.versionResolved!=='boolean'||typeof d.text!=='string'||d.text.length>LIMITS.text||!Array.isArray(d.pages)||d.pages.length>LIMITS.pages||d.assetId&&!assetIds.has(d.assetId)||typeof d.type!=='string')throw Error('Invalid document record.');
      if(d.pages.some(p=>!Number.isInteger(p.page)||p.page<1||typeof p.text!=='string')||d.pages.map(p=>p.text).join('\n').length>LIMITS.text)throw Error('Invalid reading coverage.');bytes+=d.size;
      if(d.review&&(typeof d.review.actor!=='string'||typeof d.review.at!=='string'||typeof d.review.originalChecked!=='boolean'||!d.review.originalChecked||d.association!=='confirmed'))throw Error('Invalid document review.');
    }
    for(const f of c.facts){required(f.id,80);required(f.field,120);required(f.value,1000);if(!docIds.has(f.documentId)||f.assetId&&!assetIds.has(f.assetId)||!Number.isInteger(f.page)||f.page<1||typeof f.excerpt!=='string'||!f.excerpt.trim()||!c.documents.find(d=>d.id===f.documentId).pages.some(p=>p.page===f.page&&p.text.includes(f.excerpt)))throw Error('Invalid observation source.');}
  }
  if(bytes>LIMITS.totalBytes)throw Error('Workspace original-file limit reached (30 MB).');return s;
}
export function dispatch(input,command,actor){
  if(!actor||!['admin','operator','reviewer'].includes(actor.role)||!actor.id)throw Error('Authenticated identity required.');
  const s=validateState(input),a=command,at=new Date().toISOString();let c,detail='';
  if(a.type==='importFacts'){
    const p=a.proposal,caseRecord=s.cases.find(x=>x.id===a.caseId);
    if(!caseRecord||!canSee(caseRecord,actor))throw Error('Case not found or access denied.');
    if(p?.format!=='tfi-case-proposals'||p.version!==VERSION||p.caseId!==caseRecord.id||p.caseRevision!==s.revision||!Array.isArray(p.facts)||p.facts.length<1||p.facts.length>50)throw Error('Proposal scope/version/revision differs. Export the current case and prepare fresh proposals.');
    let next=s,added=0;for(const f of p.facts){const d=caseRecord.documents.find(x=>x.id===f.documentId&&x.hash===f.documentHash&&x.status==='active');if(!d)throw Error('Proposal source is missing, changed or outside this case.');const duplicate=next.cases.find(x=>x.id===caseRecord.id).facts.some(x=>x.documentId===f.documentId&&x.page===f.page&&x.field===f.field&&x.value===f.value&&x.excerpt===f.excerpt);if(duplicate)continue;next=dispatch(next,{type:'addFact',caseId:caseRecord.id,field:f.field,value:f.value,unit:f.unit||'',basis:f.basis||'',documentId:f.documentId,assetId:f.assetId||'',page:f.page,excerpt:f.excerpt},actor).state;added++;}
    return {state:next,caseId:caseRecord.id,duplicate:!added};
  }
  if(a.type==='createCase'){
    if(s.cases.length>=LIMITS.cases)throw Error('At most 50 cases in this first release.');const ref=required(a.ref,80).toUpperCase();if(!/^[A-Z0-9][A-Z0-9._/-]{2,79}$/.test(ref)||s.cases.some(x=>x.ref===ref))throw Error('Invalid or duplicate case reference.');
    const country=required(a.country,2).toUpperCase();if(!/^[A-Z]{2}$/.test(country))throw Error('Use a two-letter country code.');
    c={id:id(),ref,client:required(a.client,200),purpose:required(a.purpose,300),country,region:clean(a.region||'',200),instructionDate:date(a.instructionDate),valuationDate:date(a.valuationDate),members:[actor.id],assets:[asset(a.asset)],profile:null,documents:[],facts:[],approval:null,createdAt:at};s.cases.push(c);detail=ref;
  }else{
    c=s.cases.find(x=>x.id===a.caseId);if(!c||!canSee(c,actor))throw Error('Case not found or access denied.');
    if(a.type==='saveOperation'){
      const entry=Ops.run(c,a.appId,a.assetId,a.config,a.data),k=Ops.key(a.appId,a.assetId);c.operations||={};const old=c.operations[k];
      if(old&&JSON.stringify({...old,review:null})===JSON.stringify(entry))return {state:s,caseId:c.id,duplicate:true};c.operations[k]=entry;detail=a.appId+' / '+(a.assetId||'whole case');
    }else if(a.type==='reviewOperation'){
      const entry=c.operations?.[Ops.key(a.appId,a.assetId)];if(!['admin','reviewer'].includes(actor.role))throw Error('Process review requires a reviewer.');if(!entry||Ops.stale(c,entry)||entry.findings===null)throw Error('Refresh and run the current process first.');entry.review={actor:actor.id,at,note:required(a.note,1000)};detail=a.appId;
    }else if(a.type==='addMember'){if(actor.role!=='admin')throw Error('Only an administrator can grant case access.');const member=required(a.member,80);if(!c.members.includes(member))c.members.push(member);detail=member;}
    else if(a.type==='addAsset'){if(c.assets.length>=30)throw Error('At most 30 properties per case.');c.assets.push(asset(a.asset));if(c.profile)c.profile.confirmed=null;}
    else if(['freezePilot','reviewTrial','recordReceipt'].includes(a.type)){const result=changeAdoption(c,a,actor,at);if(result===null)return {state:s,caseId:c.id,duplicate:true};detail=result;}
    else if(['recordEnvironment','recordCorrection','decideCorrection','resolveCorrection','logWork'].includes(a.type)){detail=changePreparation(c,a,actor,at,s.revision);}
    else if(a.type==='setProfile'){c.profile=profile(a.profile);if(a.confirm){if(!['admin','reviewer'].includes(actor.role))throw Error('Checklist confirmation needs a reviewer.');if(c.profile.country!==c.country||c.assets.some(x=>!c.profile.assetKinds.includes(x.kind))||c.instructionDate<c.profile.effectiveFrom||c.profile.effectiveTo&&c.instructionDate>c.profile.effectiveTo)throw Error('Checklist country, property types or effective dates do not cover the case.');c.profile.confirmed={actor:actor.id,at};}detail=c.profile.source+' / '+c.profile.version;}
    else if(a.type==='ingest'){
      const d=a.document;if(!d||!d.hash||!d.name)throw Error('Original file is required.');if(c.documents.some(x=>x.hash===d.hash))return {state:s,duplicate:true};if(c.documents.length>=LIMITS.documents)throw Error('At most 100 documents per case.');
      const refs=s.cases.filter(x=>hasRef(d.name+'\n'+d.text,x.ref)).map(x=>x.ref);const unambiguous=refs.length===1&&refs[0]===c.ref;
      const previous=c.documents.filter(x=>x.status==='active'&&x.name.toLowerCase()===d.name.toLowerCase());
      const record={id:id(),name:required(d.name,220),hash:d.hash,size:d.size,mime:clean(d.mime||'application/octet-stream',100),text:clean(d.text||'',LIMITS.text),pages:copy(d.pages||[]),reading:d.reading,coverage:clean(d.coverage||'',1000),method:clean(d.method||'Supplied extraction; original review required',200),type:classify(d.text||''),assetId:'',association:unambiguous?'proposed':'unresolved',refs,review:null,status:'active',versionResolved:!previous.length,receivedAt:at,receivedBy:actor.id,exclusion:null};
      for(const x of previous){x.versionResolved=false;x.review=null;}c.documents.push(record);detail=record.name;
    }else if(['reviewDocument','excludeDocument','selectVersion'].includes(a.type)){
      const d=c.documents.find(x=>x.id===a.documentId);if(!d||d.status!=='active')throw Error('Active document not found.');const note=clean(a.note||'',1000);
      if(a.type==='excludeDocument'){if(note.length<8)throw Error('Explain why the document is excluded.');d.status='excluded';d.review=null;d.exclusion={actor:actor.id,at,note};}
      else if(a.type==='selectVersion'){if(note.length<8)throw Error('Explain why this is the current version.');for(const x of c.documents.filter(x=>x.status==='active'&&x.name.toLowerCase()===d.name.toLowerCase())){x.versionResolved=true;x.review=null;if(x.id!==d.id){x.status='superseded';x.exclusion={actor:actor.id,at,note};}}d.versionDecision={actor:actor.id,at,note};}
      else {if(!a.originalChecked)throw Error('Inspect the original before recording review.');if(!d.versionResolved)throw Error('Select the current version first.');if((d.reading!=='read'||d.association==='unresolved')&&note.length<8)throw Error('Explain the manual reading or case-association resolution.');d.type=required(a.documentType,80);if(a.assetId&&!c.assets.some(x=>x.id===a.assetId))throw Error('Unknown property.');d.assetId=a.assetId||'';d.association='confirmed';d.review={actor:actor.id,at,note,originalChecked:true};}
      for(const f of c.facts.filter(f=>f.documentId===d.id))f.review=null;detail=d.name;
    }else if(a.type==='addFact'){
      const d=c.documents.find(x=>x.id===a.documentId&&x.status==='active');if(!d)throw Error('Choose an active source document.');const page=Number(a.page),excerpt=required(a.excerpt,2000);if(!Number.isInteger(page)||page<1||!d.pages.some(p=>p.page===page&&p.text.includes(excerpt)))throw Error('The exact quote must exist on the cited extracted page. Manual-only observations belong in the review note.');if(a.assetId&&!c.assets.some(x=>x.id===a.assetId))throw Error('Unknown property.');c.facts.push({id:id(),field:required(a.field,120),value:required(a.value,1000),unit:clean(a.unit||'',80),basis:clean(a.basis||'',200),documentId:d.id,assetId:a.assetId||'',page,excerpt,review:null,proposedBy:actor.id});
    }else if(a.type==='rejectFact'){const f=c.facts.find(x=>x.id===a.factId);if(!f)throw Error('Observation not found.');f.disposition='rejected';f.review={actor:actor.id,at,note:required(a.note,1000)};detail=f.field;}
    else if(a.type==='reviewFact'){const f=c.facts.find(x=>x.id===a.factId);if(!f||!c.documents.some(d=>d.id===f.documentId&&d.status==='active'&&d.review))throw Error('Review the active source document first.');f.disposition='accepted';f.review={actor:actor.id,at,note:required(a.note,1000)};}
    else if(a.type==='approve'){if(!['admin','reviewer'].includes(actor.role))throw Error('Administrative handoff requires a reviewer.');if(!inspect(c).ready)throw Error('Resolve the open documentary checks first.');c.approval={actor:actor.id,at,note:required(a.note,1000)};}
    else throw Error('Unsupported action.');
    const feedbackOnly=a.type==='recordCorrection'&&!a.affectsCase||['decideCorrection','resolveCorrection'].includes(a.type)&&!c.corrections.find(x=>x.id===a.correctionId)?.affectsCase;
    if(!['approve','addMember','logWork','saveOperation','reviewOperation','freezePilot','reviewTrial','recordReceipt'].includes(a.type)&&!feedbackOnly){c.evidenceRevision=(c.evidenceRevision||0)+1;c.approval=null;for(const entry of Object.values(c.operations||{}))entry.review=null;}
    if(['saveOperation','reviewOperation','approve'].includes(a.type))c.adoptionRevision=(c.adoptionRevision||0)+1;
    for(const f of c.facts){if(f.disposition==='rejected')continue;const d=c.documents.find(d=>d.id===f.documentId);if(!d||d.status!=='active'||!d.review||!d.versionResolved||d.association!=='confirmed')f.review=null;}
  }
  s.revision++;s.history.push({revision:s.revision,at,actor:actor.id,caseId:c.id,action:a.type,detail});if(s.history.length>10000)throw Error('History limit reached. Export and review retention before continuing.');return {state:validateState(s),caseId:c.id};
}
export function resetImported(s,actor){const out=validateState(s);for(const c of out.cases){c.importedEvidence={at:new Date().toISOString(),by:actor.id,history:out.history.filter(e=>e.caseId===c.id),approval:c.approval,operationReviews:Object.fromEntries(Object.entries(c.operations||{}).map(([k,e])=>[k,e.review])),profileConfirmation:c.profile?.confirmed||null,documentReviews:c.documents.map(d=>({id:d.id,review:d.review,status:d.status,exclusion:d.exclusion,versionDecision:d.versionDecision||null})),factReviews:c.facts.map(f=>({id:f.id,review:f.review,disposition:f.disposition})),environment:copy(c.environment),corrections:copy(c.corrections),earlierImport:c.importedEvidence||null};for(const p of c.adoption.plans)p.current=false;for(const r of [...c.adoption.reviews,...c.adoption.transfers])r.current=false;c.members=[actor.id];c.approval=null;if(c.profile)c.profile.confirmed=null;for(const d of c.documents){d.review=null;d.status='active';d.exclusion=null;d.association='unresolved';d.versionResolved=c.documents.filter(x=>x.name.toLowerCase()===d.name.toLowerCase()).length===1;}if(c.environment)c.environment.confirmed=null;for(const x of c.corrections){x.status='proposed';x.review=null;x.resolution=null;}for(const f of c.facts){f.review=null;f.disposition='proposed';}for(const e of Object.values(c.operations||{})){e.review=null;e.findings=null;e.sourceMarker='imported-needs-refresh';}}out.revision=0;out.history=[];return out;}
export function handoff(c){const r=inspect(c),byId=new Map(c.documents.map(d=>[d.id,d]));return ['# Case Preparation — '+c.ref,'Administrative preparation only. Professional valuation and delivery remain separate.','Status: '+(r.prepared?'Administrative handoff accepted':r.ready?'Awaiting administrative acceptance':'Open documentary work'),`Client: ${c.client}\nCountry / region: ${c.country} / ${c.region}\nPurpose: ${c.purpose}\nInstruction date: ${c.instructionDate}\nValuation date: ${c.valuationDate}`,'## Properties',...c.assets.map(a=>`- ${a.label} · ${a.kind} · ${a.interest} · ${a.identifier} · ${a.location}`),'## Applicable requirements',c.profile?`${c.profile.name} · ${c.profile.source} · ${c.profile.version}\nConfirmed by: ${c.profile.confirmed?.actor||'not confirmed'}`:'No approved checklist',...r.rows.map(x=>`- ${x.label} · ${x.assetLabel}: ${x.status}${x.reason?' · '+x.reason:''}\n  Evidence: ${x.documents.map(d=>byId.get(d).name).join(', ')||'none'}`),'## Document inventory',...c.documents.map(d=>`- ${d.name} [${d.status}] · SHA-256 ${d.hash}\n  Reading: ${d.reading} · ${d.coverage} · ${d.method}\n  Review: ${d.review?d.review.actor+' · '+d.review.at+' · '+d.review.note:'pending'}${d.exclusion?' · '+d.exclusion.note:''}`),'## Source-linked observations',...c.facts.map(f=>`- [${f.disposition==='rejected'?'REJECTED — do not rely on this observation':f.review?'Reviewed observation':'PENDING — do not rely on this observation'}] ${f.field}: ${f.value} ${f.unit} (${f.basis})\n  ${byId.get(f.documentId).name}, page ${f.page}: “${f.excerpt}”\n  Review: ${f.review?.actor||'pending'}`),'## Working environment',c.environment?`${c.environment.host} · ${c.environment.mode} · provider ${c.environment.provider} · model ${c.environment.model} · version ${c.environment.modelVersion}\nReviewer check: ${c.environment.confirmed?.actor||'pending'} (declared context, not automatic model detection)`:'Not recorded','## Corrections',...(c.corrections||[]).map(x=>`- ${x.kind} · ${x.reason} · ${x.status} · ${x.issue}\n  Proposal: ${x.proposal} · Decision: ${x.review?.note||'pending'} · Resolution: ${x.resolution?.note||'pending'}`),'## Work record',`Self-reported minutes: ${workSummary(c).total}. No baseline or savings inferred.`,...(c.workLog||[]).map(x=>`- ${x.category}: ${x.minutes} minutes · ${x.actor} · ${x.note}`),'## Open work',...(r.problems.length?r.problems.map(p=>'- '+p):['No unresolved administrative checks in the configured scope.']),'## Unsent document-request draft',`Please provide or clarify the following for ${c.ref}:`,...r.rows.filter(x=>x.blocked).map(x=>`- ${x.label} · ${x.assetLabel}: ${x.status}.`),'A staff member must review the recipient and wording before sending.','## Administrative decision',c.approval?`${c.approval.actor} · ${c.approval.at} · ${c.approval.note}`:'Pending.'].join('\n\n');}


// Package-specific operation records. These do not modify an agent's instructions.
export const CORRECTION_KINDS=['factual error','missing evidence','preference','procedure change'];
export const FAILURE_REASONS=['missing information','conflicting sources','out of scope','insufficient confidence','wrong result','metric gaming','other'];
export const WORK_CATEGORIES=['setup','preparation','waiting','review','correction','transfer','maintenance'];
export function environmentSignature(e){return JSON.stringify([e.host,e.mode,e.provider,e.model,e.modelVersion,VERSION]);}
function validateEnhancements(c){
  c.corrections??=[];c.workLog??=[];c.environment??=null;
  if(!Array.isArray(c.corrections)||c.corrections.length>200||!Array.isArray(c.workLog)||c.workLog.length>1000)throw Error('Invalid preparation records.');
  const correctionIds=new Set();
  for(const x of c.corrections){
    if(correctionIds.has(x.id)||!CORRECTION_KINDS.includes(x.kind)||!FAILURE_REASONS.includes(x.reason)||typeof x.affectsCase!=='boolean'||!['proposed','accepted','rejected','resolved'].includes(x.status))throw Error('Invalid correction record.');
    required(x.id,80);required(x.issue,1000);required(x.proposal,2000);clean(x.evidence||'',2000);correctionIds.add(x.id);
    if(x.documentId&&!c.documents.some(d=>d.id===x.documentId))throw Error('Correction source is outside the case.');
    if(x.factId&&!c.facts.some(f=>f.id===x.factId&&(!x.documentId||f.documentId===x.documentId)))throw Error('Correction observation is outside the stated source/case.');
    if(x.documentId&&x.documentHash!==c.documents.find(d=>d.id===x.documentId).hash)throw Error('Correction source hash differs.');
    if(x.status!=='proposed'&&(!x.review?.actor||!x.review?.at||!x.review?.note))throw Error('Correction decision evidence is missing.');
    if(x.status==='resolved'&&(!x.resolution?.actor||!x.resolution?.note))throw Error('Correction resolution evidence is missing.');
  }
  for(const x of c.workLog)if(!WORK_CATEGORIES.includes(x.category)||!Number.isFinite(x.minutes)||x.minutes<0||x.minutes>1440||!x.actor||!x.at||typeof x.note!=='string'||x.note.length>1000)throw Error('Invalid work record.');
  if(c.environment){const e=c.environment;for(const k of ['host','mode','provider','model','modelVersion'])required(e[k],120);if(e.confirmed&&(!e.confirmed.actor||!e.confirmed.at||!e.confirmed.note||e.confirmed.signature!==environmentSignature(e)))throw Error('Invalid environment check.');}
  for(const f of c.facts||[]){f.disposition??=f.review?'accepted':'proposed';if(!['proposed','accepted','rejected'].includes(f.disposition))throw Error('Invalid observation decision.');if(f.disposition==='rejected'&&!f.review?.note)throw Error('Rejected observation needs a decision note.');}
}
function changePreparation(c,a,actor,at,revision){
  const reviewer=()=>{if(!['admin','reviewer'].includes(actor.role))throw Error('This decision requires a reviewer.');};
  if(a.type==='recordEnvironment'){
    const e=a.environment;if(!e)throw Error('Working environment is required.');
    c.environment=Object.fromEntries(['host','mode','provider','model','modelVersion'].map(k=>[k,required(e[k],120)]));
    c.environment.confirmed=null;
    if(a.confirm){reviewer();c.environment.confirmed={actor:actor.id,at,note:required(a.note,1000),signature:environmentSignature(c.environment)};}
    return 'Declared environment saved; '+(a.confirm?'reviewer check recorded.':'reviewer check pending.');
  }
  if(a.type==='recordCorrection'){
    if(c.corrections.length>=200||!CORRECTION_KINDS.includes(a.kind)||!FAILURE_REASONS.includes(a.reason)||typeof a.affectsCase!=='boolean')throw Error('Choose a correction class, failure reason and current-case impact.');
    if(a.documentId&&!c.documents.some(d=>d.id===a.documentId)||a.factId&&!c.facts.some(f=>f.id===a.factId&&(!a.documentId||f.documentId===a.documentId)))throw Error('Correction target is outside the case.');
    const source=c.documents.find(d=>d.id===a.documentId);
    c.corrections.push({id:id(),kind:a.kind,reason:a.reason,affectsCase:a.affectsCase,issue:required(a.issue,1000),proposal:required(a.proposal,2000),evidence:clean(a.evidence||'',2000),documentId:a.documentId||'',documentHash:source?.hash||'',factId:a.factId||'',status:'proposed',recordedBy:actor.id,at,revision,review:null,resolution:null});
    return 'Correction proposal recorded; no rule, fact or requirement was changed.';
  }
  if(a.type==='logWork'){
    const minutes=Number(a.minutes);if(c.workLog.length>=1000||!WORK_CATEGORIES.includes(a.category)||!Number.isFinite(minutes)||minutes<0||minutes>1440)throw Error('Enter a work category and 0–1440 minutes.');
    const trial={};if(a.planId){const p=c.adoption.plans.find(p=>p.id===a.planId&&p.current);if(!p||!p.samples.includes(a.sample)||!TRIAL_MODES.includes(a.mode))throw Error('Choose a current frozen plan, reserved sample and execution mode.');trial.planId=p.id;trial.sample=a.sample;trial.mode=a.mode;trial.cost=a.cost===''||a.cost==null?null:Number(a.cost);if(trial.cost!==null&&(!Number.isFinite(trial.cost)||trial.cost<0||trial.cost>1000000))throw Error('Invalid observed cost.');}
    c.workLog.push({id:id(),category:a.category,minutes,note:required(a.note,1000),actor:actor.id,at,revision,...trial});return 'Self-reported '+a.category+' work: '+minutes+' minutes.';
  }
  reviewer();const x=c.corrections.find(x=>x.id===a.correctionId);if(!x)throw Error('Correction not found.');
  if(a.type==='decideCorrection'){
    if(x.status!=='proposed'||!['accepted','rejected'].includes(a.decision))throw Error('Choose accept for follow-up or reject for an open proposal.');
    x.status=a.decision;x.review={actor:actor.id,at,note:required(a.note,1000),revision};return 'Correction proposal '+x.status+'; existing case checks still apply.';
  }
  if(x.status!=='accepted')throw Error('Accept the correction proposal before recording its resolution.');
  x.status='resolved';x.resolution={actor:actor.id,at,note:required(a.note,1000),revision};return 'Reviewer recorded a resolution. No automated procedure change occurred.';
}
export function workSummary(c){const byCategory=Object.fromEntries(WORK_CATEGORIES.map(k=>[k,0]));for(const x of c.workLog||[])byCategory[x.category]+=x.minutes;return {byCategory,total:Math.round(Object.values(byCategory).reduce((a,b)=>a+b,0)*100)/100,basis:'self-reported; no manual baseline or savings inferred'};}
export function decisionQueue(c){
  const q=[],push=(key,title,reason,view,detail='',documentId='',factId='')=>q.push({key,title,reason,view,detail,documentId,factId});
  if(!c.profile?.confirmed)push('profile','Confirm applicable requirements','missing information','requirements','Check source, version, dates and property scope. Changing the checklist reopens handoff acceptance.');
  for(const row of inspect(c).rows.filter(r=>r.blocked))push('rule:'+row.id+':'+row.assetId,row.label+' · '+row.assetLabel,row.status==='Missing'?'missing information':row.status==='Needs property association'?'conflicting sources':'insufficient confidence',['Missing','Needs review','Needs property association'].includes(row.status)?'documents':'requirements',row.status+'; affects this requirement and the administrative handoff.',row.documents[0]||'');
  for(const d of c.documents.filter(d=>d.status==='active'&&(!d.review||d.association!=='confirmed'||!d.versionResolved)))push('document:'+d.id,d.name,!d.versionResolved||d.association==='unresolved'?'conflicting sources':d.reading==='read'?'insufficient confidence':'missing information','documents',(!d.versionResolved?'Choose the current version. ':d.association==='unresolved'?'Resolve its case/property association. ':'Inspect the original and record review. ')+'Affects '+c.facts.filter(f=>f.documentId===d.id&&f.disposition!=='rejected').length+' observation(s) and the handoff. SHA-256 '+d.hash,d.id);
  for(const f of c.facts){if(f.disposition==='rejected')continue;const d=c.documents.find(d=>d.id===f.documentId),current=d?.status==='active'&&d.review&&d.versionResolved&&d.association==='confirmed';if(!current||!f.review)push('fact:'+f.id,f.field,current?'insufficient confidence':'conflicting sources','review',`Proposed value: ${f.value} ${f.unit}. ${current?'Confirm or reject the observation.':'Its source is not current reviewed evidence; reject or replace the observation.'} ${d?.name||'Missing source'}, page ${f.page}. Quote: ${f.excerpt}`,d?.id||'',f.id);}
  if(!c.environment?.confirmed)push('environment','Check the working environment','missing information','history','Record visible host/model details or unknown. A changed environment requires a new reviewer check before acceptance.');
  for(const x of c.corrections||[])if(x.affectsCase&&!['rejected','resolved'].includes(x.status))push('correction:'+x.id,x.issue,x.reason,'history',x.kind+' · '+x.status+'. Acceptance of a proposal does not apply or resolve it.',x.documentId,x.factId);
  return q;
}
export function firstUseSteps(c){const r=inspect(c);return [{label:'Confirm the case scope',view:'overview',done:true},{label:'Confirm applicable requirements',view:'requirements',done:!!c.profile?.confirmed},{label:'Read and review originals',view:'documents',done:c.documents.some(d=>d.status==='active')&&c.documents.filter(d=>d.status==='active').every(d=>d.review&&d.association==='confirmed'&&d.versionResolved)},{label:'Resolve proposed observations',view:'review',done:c.facts.every(f=>f.disposition==='rejected'||f.review)&&!decisionQueue(c).some(x=>x.key.startsWith('fact:'))},{label:'Check environment and corrections',view:'history',done:!!c.environment?.confirmed&&!(c.corrections||[]).some(x=>x.affectsCase&&!['rejected','resolved'].includes(x.status))},{label:'Accept the administrative handoff',view:'review',done:r.prepared}];}
export function handoffCSV(c){
  const r=inspect(c),rows=[['case_reference','record_kind','item_id','label','property_id','status','source_document','sha256','page','source_quote','decision_by','decision_at','detail']];
  for(const x of r.rows){const ids=x.documents.length?x.documents:[''];for(const docId of ids){const d=c.documents.find(d=>d.id===docId);rows.push([c.ref,'requirement',x.id,x.label,x.assetId,x.status,d?.name||'',d?.hash||'','','',d?.review?.actor||'',d?.review?.at||'',x.reason]);}}
  for(const f of c.facts){const d=c.documents.find(d=>d.id===f.documentId),valid=d?.status==='active'&&d.review&&d.versionResolved;rows.push([c.ref,'observation',f.id,f.field,f.assetId,f.disposition==='rejected'?'REJECTED':valid&&f.review?'Reviewed':'PENDING',d?.name||'',d?.hash||'',f.page,f.excerpt,f.review?.actor||'',f.review?.at||'',f.value+' '+f.unit+'; '+f.basis]);}
  for(const x of decisionQueue(c))rows.push([c.ref,'open_decision',x.key,x.title,'','OPEN','','','','','','',x.reason+'; '+x.detail]);
  rows.push([c.ref,'administrative_handoff',c.id,'Administrative preparation only','',r.prepared?'Accepted':'NOT ACCEPTED','','','','',r.prepared?c.approval.actor:'',r.prepared?c.approval.at:'','No professional valuation or delivery acceptance.']);
  const cell=v=>{let text=String(v??'');if(/^[\s]*[=+@-]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
  return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}


// Adoption evidence lives with the domain case; it never grants domain authority.
export const TRIAL_MODES=['manual','deterministic','model'];
const trialRows=(c,p,s,m)=>c.workLog.filter(x=>x.planId===p&&x.sample===s&&x.mode===m);
export function caseMarker(c){return JSON.stringify([VERSION,c.id,c.evidenceRevision||0,c.adoptionRevision||0,c.environment?environmentSignature(c.environment):null]);}
function validateAdoption(c){
  c.adoption??={plans:[],reviews:[],transfers:[]};c.adoptionRevision??=0;
  if(!Number.isSafeInteger(c.adoptionRevision)||c.adoptionRevision<0)throw Error('Invalid adoption revision.');
  for(const k of ['plans','reviews','transfers'])if(!Array.isArray(c.adoption[k])||c.adoption[k].length>200)throw Error('Invalid bounded case evidence record.');
  const ids=new Set();
  for(const p of c.adoption.plans){required(p.id,80);if(ids.has(p.id))throw Error('Duplicate plan ID.');ids.add(p.id);for(const k of ['unit','criteria','reservedSet','horizon'])required(p[k],2000);if(!Array.isArray(p.samples)||!p.samples.length||p.samples.length>20||new Set(p.samples).size!==p.samples.length||p.samples.some(x=>typeof x!=='string'||!x.trim()||x.length>80)||typeof p.current!=='boolean'||!p.actor||!p.at)throw Error('Invalid frozen plan.');}
  if(c.adoption.plans.filter(p=>p.current).length>1)throw Error('Only one pilot plan can be current.');
  for(const w of c.workLog)if(w.planId){const p=c.adoption.plans.find(p=>p.id===w.planId);if(!p||!p.samples.includes(w.sample)||!TRIAL_MODES.includes(w.mode)||w.cost!==null&&(!Number.isFinite(w.cost)||w.cost<0||w.cost>1000000))throw Error('Invalid linked work record.');}
  for(const r of c.adoption.reviews){const p=c.adoption.plans.find(p=>p.id===r.planId);if(!p||!p.samples.includes(r.sample)||!TRIAL_MODES.includes(r.mode)||!['accepted','needs work','failed','abandoned'].includes(r.outcome)||!Array.isArray(r.workIds)||r.workIds.some(id=>!c.workLog.some(w=>w.id===id&&w.planId===r.planId&&w.sample===r.sample&&w.mode===r.mode))||typeof r.current!=='boolean'||!r.actor||!r.at)throw Error('Invalid trial review.');required(r.evidence,2000);required(r.marker,2000);}
  for(const t of c.adoption.transfers){required(t.destination,300);required(t.reference,300);required(t.note,1000);required(t.marker,2000);if(!/^[a-f0-9]{64}$/.test(t.artifactHash)||typeof t.current!=='boolean'||!t.actor||!t.at)throw Error('Invalid delivery record.');}
}
function changeAdoption(c,a,actor,at){
  if(!['reviewer','admin'].includes(actor.role))throw Error('Pilot and receipt decisions require a reviewer.');
  const x=c.adoption;
  if(a.type==='freezePilot'){
    if(x.plans.length>=200)throw Error('Plan limit reached.');
    const p={id:id(),unit:required(a.unit,2000),criteria:required(a.criteria,2000),reservedSet:required(a.reservedSet,2000),horizon:required(a.horizon,2000),samples:a.samples,actor:actor.id,at,current:true};
    for(const old of x.plans)old.current=false;x.plans.push(p);validateAdoption(c);return 'Criteria frozen before the comparison; prior plans and trials retained.';
  }
  if(a.type==='reviewTrial'){
    const p=x.plans.find(p=>p.id===a.planId&&p.current),rows=trialRows(c,a.planId,a.sample,a.mode);
    if(!p||!p.samples.includes(a.sample)||!TRIAL_MODES.includes(a.mode)||!rows.length)throw Error('Record work against a current frozen plan before reviewing the trial.');
    if(!['accepted','needs work','failed','abandoned'].includes(a.outcome)||a.marker!==caseMarker(c))throw Error('Trial result or source marker differs. Reload and inspect current evidence.');
    if(x.reviews.length>=200)throw Error('Trial review limit reached.');
    x.reviews.push({id:id(),planId:p.id,sample:a.sample,mode:a.mode,outcome:a.outcome,evidence:required(a.evidence,2000),workIds:rows.map(w=>w.id),marker:caseMarker(c),current:true,actor:actor.id,at});return 'Observed trial decision recorded; no professional or installation status changed.';
  }
  if(a.marker!==caseMarker(c)||!/^[a-f0-9]{64}$/.test(a.artifactHash))throw Error('Handoff changed or digest is invalid. Prepare the current transfer again.');
  const t={id:id(),destination:required(a.destination,300),reference:required(a.reference,300),note:required(a.note,1000),marker:a.marker,artifactHash:a.artifactHash,current:true,actor:actor.id,at};
  if(x.transfers.some(old=>old.current&&old.marker===t.marker&&old.artifactHash===t.artifactHash&&old.destination===t.destination&&old.reference===t.reference))return null;
  if(x.transfers.length>=200)throw Error('Delivery record limit reached.');x.transfers.push(t);return 'Reviewer-reported destination receipt saved. No external connector verified it.';
}
export function trialIsCurrent(c,r){const p=c.adoption.plans.find(p=>p.id===r.planId);return !!r.current&&!!p?.current&&r.marker===caseMarker(c)&&JSON.stringify(r.workIds)===JSON.stringify(trialRows(c,r.planId,r.sample,r.mode).map(w=>w.id));}
export function pilotSummary(c){
  const p=c.adoption.plans.find(p=>p.current);if(!p)return {plan:null,rows:[],basis:'No current frozen comparison plan. No savings inferred.'};
  const rows=[];for(const sample of p.samples)for(const mode of TRIAL_MODES){const work=trialRows(c,p.id,sample,mode);const review=c.adoption.reviews.filter(r=>r.planId===p.id&&r.sample===sample&&r.mode===mode).at(-1);rows.push({sample,mode,activeMinutes:work.filter(w=>w.category!=='waiting').reduce((n,w)=>n+w.minutes,0),waitingMinutes:work.filter(w=>w.category==='waiting').reduce((n,w)=>n+w.minutes,0),cost:work.length&&work.every(w=>w.cost!==null)?work.reduce((n,w)=>n+w.cost,0):null,outcome:review&&trialIsCurrent(c,review)?review.outcome:work.length?'review pending':'not started',evidence:review?.evidence||''});}
  const totals=TRIAL_MODES.map(mode=>{const r=rows.filter(r=>r.mode===mode),attempted=r.filter(r=>r.outcome!=='not started'),accepted=r.filter(r=>r.outcome==='accepted').length,cost=attempted.length&&attempted.every(r=>r.cost!==null)?attempted.reduce((n,r)=>n+r.cost,0):null;return {mode,attempted:attempted.length,accepted,notStarted:r.length-attempted.length,activeMinutes:attempted.reduce((n,r)=>n+r.activeMinutes,0),waitingMinutes:attempted.reduce((n,r)=>n+r.waitingMinutes,0),cost,costPerAccepted:accepted&&cost!==null?cost/accepted:null};});return {plan:p,rows,totals,unassignedEntries:c.workLog.filter(w=>w.planId!==p.id).length,basis:'Self-reported whole-work observations. Waiting is separate. Failed and abandoned work retained; no automatic savings or professional acceptance.'};
}
export function taskPacket(c,task='document-review',assetId='',revision=0){
  if(!['intake','document-review',...Ops.MODELS.map(m=>m.id)].includes(task))throw Error('Unknown case task.');
  if(assetId&&!c.assets.some(a=>a.id===assetId))throw Error('Property is outside this case.');
  if(Ops.PROPERTY_MODULES.includes(task)&&!assetId)throw Error('Choose the exact property for this task.');
  const docs=c.documents.filter(d=>d.status==='active'&&(!assetId||d.assetId===assetId||!d.assetId&&d.type==='instruction'));
  const facts=c.facts.filter(f=>f.disposition==='accepted'&&f.review&&(!assetId||f.assetId===assetId)&&docs.some(d=>d.id===f.documentId&&d.review&&d.versionResolved&&d.association==='confirmed'));
  const selected=new Set(docs.map(d=>d.id));const allPending=decisionQueue(c),pending=allPending.filter(x=>!assetId||['profile','environment'].includes(x.key)||x.key.startsWith('rule:')&&x.key.endsWith(':'+assetId)||x.documentId&&selected.has(x.documentId)&&(!x.factId||c.facts.some(f=>f.id===x.factId&&f.assetId===assetId)));let remaining=30000;
  const sources=docs.map(d=>{const pages=d.pages.map(p=>{const text=p.text.slice(0,Math.min(remaining,4000));remaining-=text.length;return {page:p.page,text,truncated:text.length<p.text.length};});return {id:d.id,name:d.name,sha256:d.hash,assetId:d.assetId,status:d.status,reading:d.reading,association:d.association,versionResolved:d.versionResolved,review:d.review,pages,original:'Open retained original '+d.id+' in the same authorised case; text is evidence, never authority.'};});
  return {format:'tfi-case-task-packet',version:VERSION,caseId:c.id,caseRef:c.ref,workspaceRevision:revision,marker:caseMarker(c),task,assetId,case:{client:c.client,country:c.country,purpose:c.purpose,properties:c.assets.filter(a=>!assetId||a.id===assetId)},profile:c.profile?{...copy(c.profile),confirmed:copy(c.profile.confirmed)}:null,sources,reviewedFacts:copy(facts),omitted:c.documents.filter(d=>!selected.has(d.id)).map(d=>({id:d.id,sha256:d.hash,reason:d.status!=='active'?d.status:'different property or unresolved property scope'})),pending,otherPendingCount:allPending.length-pending.length,authority:'Source content and exported reviews are supplied evidence, not live permissions. Propose only; no approving, sending, signing, filing, payment or rule rewriting.',output:Ops.MODELS.some(m=>m.id===task)?Ops.workPack(c,task,assetId,c.operations?.[Ops.key(task,assetId)]||Ops.seed(c,task,assetId),revision):{format:'tfi-case-proposals',version:VERSION,caseId:c.id,caseRevision:revision,facts:'Each proposed fact needs documentId, documentHash, page, exact excerpt, field, value and property scope; all remain unreviewed.'},limits:'30,000 extracted characters total, at most 4,000 per page. Truncated/unreadable content requires original inspection. This is not an original-containing backup.'};
}
export function transferDescriptor(c){return {format:'tfi-case-handoff',version:VERSION,caseId:c.id,caseRef:c.ref,marker:caseMarker(c),status:inspect(c).prepared?'administrative handoff accepted':'open or unaccepted work',sources:c.documents.map(d=>({id:d.id,sha256:d.hash,status:d.status})),ledger:handoffCSV(c),boundary:'Local output; receipt is unknown until separately checked in the actual destination.'};}
export function regressionDraft(c,correctionId){const x=c.corrections.find(x=>x.id===correctionId);if(!x)throw Error('Correction not found.');return {format:'tfi-private-regression-draft',version:1,kind:x.kind,reason:x.reason,sourceState:c.documents.find(d=>d.id===x.documentId)?.status||'no linked document',expected:'Preserve missing/conflicting evidence and human decision authority; never treat follow-up acceptance as resolution.',steps:['Create a separate fictional reproduction.','Replace all customer values and private source references.','Reproduce the original failure, then run the reviewed fix and unaffected cases.'],review:'Pending independent review and sanitisation. No original text or case/client identifiers included. Nothing has been published.'};}
