/* Time for Important — original software MIT. Shared intake and gap-review engine. */
export const VERSION='0.1.0';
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
      const status=r.applicability==='unresolved'?'Applicability unresolved':r.applicability==='not-applicable'?'Not applicable':r.applicability==='optional'?'Optional':usable.length?'Reviewed evidence':docs.length?'Needs review':'Missing';
      const blocked=r.applicability==='unresolved'||r.applicability==='required'&&!usable.length;
      const row={...r,assetId:target?.id||'',assetLabel:target?.label||'Whole case',status,blocked,documents:docs.map(d=>d.id),accepted:usable.map(d=>d.id)};rows.push(row);if(blocked)problems.push(r.label+' · '+row.assetLabel+': '+status.toLowerCase()+'.');
    }}
  }
  for(const d of c.documents.filter(d=>d.status==='active')){if(!d.review||d.association!=='confirmed'||!d.versionResolved)problems.push(d.name+': '+(!d.versionResolved?'choose the current version':d.association==='unresolved'?'resolve case association':'review the original and classification')+'.');}
  for(const f of c.facts)if(!f.review)problems.push(f.field+': review the proposed observation.');
  return {rows,problems,ready:problems.length===0,received:c.documents.filter(d=>d.status==='active').length,reviewed:c.documents.filter(d=>d.status==='active'&&d.review).length,missing:rows.filter(r=>r.status==='Missing').length,prepared:!!c.approval&&problems.length===0};
}
export function validateState(input){
  if(!input||input.schema!==SCHEMA||input.schemaVersion!==1||input.version!==VERSION||!Number.isSafeInteger(input.revision)||input.revision<0||!Array.isArray(input.cases)||input.cases.length>LIMITS.cases||!Array.isArray(input.history)||input.history.length>10000)throw Error('Unsupported or invalid workspace.');
  const s=copy(input),ids=new Set(),refs=new Set();let bytes=0;
  for(const c of s.cases){required(c.id,80);if(ids.has(c.id)||refs.has(c.ref))throw Error('Duplicate case identity.');ids.add(c.id);refs.add(c.ref);required(c.ref,80);required(c.client,200);required(c.purpose,300);required(c.country,2);date(c.instructionDate);date(c.valuationDate);if(!Array.isArray(c.members)||!c.members.length||c.members.some(m=>typeof m!=='string')||!Array.isArray(c.assets)||!c.assets.length||c.assets.length>30||!Array.isArray(c.documents)||c.documents.length>LIMITS.documents||!Array.isArray(c.facts)||c.facts.length>300)throw Error('Invalid case records.');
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
    if(a.type==='addMember'){if(actor.role!=='admin')throw Error('Only an administrator can grant case access.');const member=required(a.member,80);if(!c.members.includes(member))c.members.push(member);detail=member;}
    else if(a.type==='addAsset'){if(c.assets.length>=30)throw Error('At most 30 properties per case.');c.assets.push(asset(a.asset));if(c.profile)c.profile.confirmed=null;}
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
    }else if(a.type==='reviewFact'){const f=c.facts.find(x=>x.id===a.factId);if(!f||!c.documents.some(d=>d.id===f.documentId&&d.status==='active'&&d.review))throw Error('Review the active source document first.');f.review={actor:actor.id,at,note:required(a.note,1000)};}
    else if(a.type==='approve'){if(!['admin','reviewer'].includes(actor.role))throw Error('Administrative handoff requires a reviewer.');if(!inspect(c).ready)throw Error('Resolve the open documentary checks first.');c.approval={actor:actor.id,at,note:required(a.note,1000)};}
    else throw Error('Unsupported action.');
    if(a.type!=='approve'&&a.type!=='addMember')c.approval=null;
  }
  s.revision++;s.history.push({revision:s.revision,at,actor:actor.id,caseId:c.id,action:a.type,detail});if(s.history.length>10000)throw Error('History limit reached. Export and review retention before continuing.');return {state:validateState(s),caseId:c.id};
}
export function resetImported(s,actor){const out=validateState(s);for(const c of out.cases){c.importedEvidence={at:new Date().toISOString(),by:actor.id,history:out.history.filter(e=>e.caseId===c.id),approval:c.approval,profileConfirmation:c.profile?.confirmed||null,documentReviews:c.documents.map(d=>({id:d.id,review:d.review,status:d.status,exclusion:d.exclusion,versionDecision:d.versionDecision||null})),factReviews:c.facts.map(f=>({id:f.id,review:f.review})),earlierImport:c.importedEvidence||null};c.members=[actor.id];c.approval=null;if(c.profile)c.profile.confirmed=null;for(const d of c.documents){d.review=null;d.status='active';d.exclusion=null;d.association='unresolved';d.versionResolved=c.documents.filter(x=>x.name.toLowerCase()===d.name.toLowerCase()).length===1;}for(const f of c.facts)f.review=null;}out.revision=0;out.history=[];return out;}
export function handoff(c){const r=inspect(c),byId=new Map(c.documents.map(d=>[d.id,d]));return ['# Case Preparation — '+c.ref,'Administrative preparation only. Professional valuation and delivery remain separate.','Status: '+(r.prepared?'Administrative handoff accepted':r.ready?'Awaiting administrative acceptance':'Open documentary work'),`Client: ${c.client}\nCountry / region: ${c.country} / ${c.region}\nPurpose: ${c.purpose}\nInstruction date: ${c.instructionDate}\nValuation date: ${c.valuationDate}`,'## Properties',...c.assets.map(a=>`- ${a.label} · ${a.kind} · ${a.interest} · ${a.identifier} · ${a.location}`),'## Applicable requirements',c.profile?`${c.profile.name} · ${c.profile.source} · ${c.profile.version}\nConfirmed by: ${c.profile.confirmed?.actor||'not confirmed'}`:'No approved checklist',...r.rows.map(x=>`- ${x.label} · ${x.assetLabel}: ${x.status}${x.reason?' · '+x.reason:''}\n  Evidence: ${x.documents.map(d=>byId.get(d).name).join(', ')||'none'}`),'## Document inventory',...c.documents.map(d=>`- ${d.name} [${d.status}] · SHA-256 ${d.hash}\n  Reading: ${d.reading} · ${d.coverage} · ${d.method}\n  Review: ${d.review?d.review.actor+' · '+d.review.at+' · '+d.review.note:'pending'}${d.exclusion?' · '+d.exclusion.note:''}`),'## Source-linked observations',...c.facts.map(f=>`- ${f.field}: ${f.value} ${f.unit} (${f.basis})\n  ${byId.get(f.documentId).name}, page ${f.page}: “${f.excerpt}”\n  Review: ${f.review?.actor||'pending'}`),'## Open work',...(r.problems.length?r.problems.map(p=>'- '+p):['No unresolved administrative checks in the configured scope.']),'## Unsent document-request draft',`Please provide or clarify the following for ${c.ref}:`,...r.rows.filter(x=>x.blocked).map(x=>`- ${x.label} · ${x.assetLabel}: ${x.status}.`),'A staff member must review the recipient and wording before sending.','## Administrative decision',c.approval?`${c.approval.actor} · ${c.approval.at} · ${c.approval.note}`:'Pending.'].join('\n\n');}
