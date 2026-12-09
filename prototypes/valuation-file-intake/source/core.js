/* Time for Important — Valuation File Intake 0.1.0. Original code MIT. */
(function (root) {
  'use strict';
  const VERSION='0.1.0';
  const TYPES={instruction:['Instruction / engagement','Encargo / contratación'],ownership:['Ownership / title record','Titularidad / registro'],property:['Property particulars','Datos del inmueble'],plans:['Plans / measured sketch','Planos / croquis acotado'],photos:['Photographs','Fotografías'],client:['Client instructions','Instrucciones del cliente'],other:['Other supporting document','Otro documento'],unknown:['Unclassified','Sin clasificar']};
  const uid=()=>crypto.randomUUID();
  const now=()=>new Date().toISOString();
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const clone=o=>JSON.parse(JSON.stringify(o));
  const hasRef=(text,ref)=>new RegExp('(^|[^a-z0-9])'+ref.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])','i').test(text);
  function log(s,action,detail){s.log.push({at:now(),action,detail});if(s.log.length>300)s.log.splice(0,s.log.length-300);}
  function blank(){return {schemaVersion:1,version:VERSION,lang:'en',activeCaseId:null,cases:[],documents:[],policies:[{id:'example',name:'Residential lending — example',source:'Fictional client checklist; replace with your approved requirements',version:'Example 1.0',required:['instruction','ownership','property','plans']}],log:[]};}
  function addCase(s,input){
    const ref=String(input.ref||'').trim().toUpperCase();
    if(!/^[A-Z0-9][A-Z0-9._/-]{2,39}$/.test(ref))throw Error('CASE_REFERENCE');
    if(s.cases.some(c=>c.ref===ref))throw Error('DUPLICATE_CASE');
    if(!String(input.client||'').trim()||!String(input.property||'').trim())throw Error('CASE_DETAILS');
    if(!s.policies.some(p=>p.id===input.policyId))throw Error('POLICY');
    const c={id:uid(),ref,client:String(input.client).trim(),property:String(input.property).trim(),purpose:String(input.purpose||'').trim(),policyId:input.policyId,requirementsConfirmed:false,reviewer:'',approval:null};
    s.cases.push(c);s.activeCaseId=c.id;log(s,'case-created',ref);return c;
  }
  function classify(text){
    const t=norm(text);
    const recipes=[['client',/client (instructions|requirements)|instrucciones (del cliente|particulares)/],['instruction',/engagement letter|valuation instruction|instruccion de tasacion|hoja de encargo|valuation request/],['ownership',/title (register|record|deed)|land registry|nota simple|certificado de titularidad|ownership record/],['property',/property particulars|property record|ficha (del inmueble|catastral)|datos del inmueble|property data/],['plans',/floor plan|measured sketch|plano (acotado|de planta)|croquis acotado/],['photos',/photograph|fotografias|photo schedule/]];
    const hits=recipes.filter(([,rx])=>rx.test(t)).map(([type])=>type);
    return hits.length===1?hits[0]:'unknown';
  }
  function touch(s,caseId,reason){for(const c of s.cases){if(!caseId||c.id===caseId){if(c.approval)log(s,'approval-invalidated',c.ref+': '+reason);c.approval=null;}}}
  function addDocument(s,input){
    if(!input.hash||!input.name)throw Error('DOCUMENT');
    const duplicate=s.documents.find(d=>d.hash===input.hash);
    if(duplicate)return {duplicate:true,document:duplicate};
    if(s.documents.length>=100)throw Error('DOCUMENT_LIMIT');
    const text=String(input.text||'').slice(0,100000);
    const candidates=s.cases.filter(c=>hasRef(input.name+'\n'+text,c.ref)).map(c=>c.id);
    const readable=text.trim().length>=25;
    const d={id:uid(),name:String(input.name).slice(0,220),hash:String(input.hash),size:input.size||0,text,pages:(input.pages||[]).slice(0,100).map(p=>({page:p.page,text:String(p.text).slice(0,10000)})),reading:readable?'read':'unreadable',readingNote:input.readingNote||'',type:readable?classify(text):'unknown',caseId:candidates.length===1?candidates[0]:null,candidates,confirmed:false,manualReview:false,note:'',archived:false,versionGroup:null,versionResolved:true,createdAt:now()};
    const previous=s.documents.filter(x=>norm(x.name)===norm(d.name)&&x.caseId===d.caseId&&!x.archived);
    if(previous.length){const group=previous[0].versionGroup||previous[0].id;previous.forEach(x=>{x.versionGroup=group;x.versionResolved=false;});d.versionGroup=group;d.versionResolved=false;}
    s.documents.push(d);touch(s,d.caseId,'New or changed document');log(s,'document-received',d.name);return {duplicate:false,document:d};
  }
  function reviewDocument(s,id,input){
    const d=s.documents.find(x=>x.id===id);if(!d)throw Error('DOCUMENT');
    const c=s.cases.find(x=>x.id===input.caseId);if(!c)throw Error('CASE');
    if(!Object.hasOwn(TYPES,input.type)||input.type==='unknown')throw Error('DOCUMENT_TYPE');
    const reviewer=String(input.reviewer||'').trim();if(!reviewer)throw Error('REVIEWER');
    const note=String(input.note||'').trim();
    const manual=d.reading!=='read';
    const reassignment=d.caseId!==c.id;
    if((manual||reassignment)&&note.length<8)throw Error('REVIEW_NOTE');
    if(manual&&!input.manualReview)throw Error('MANUAL_REVIEW');
    if(!d.versionResolved)throw Error('VERSION_CONFLICT');
    const old=d.caseId;touch(s,old,'Document review changed');touch(s,c.id,'Document reviewed');
    Object.assign(d,{caseId:c.id,type:input.type,confirmed:true,manualReview:manual,note,reviewer,reviewedAt:now()});
    c.reviewer=reviewer;
    log(s,'document-reviewed',`${d.name} → ${c.ref}; ${reviewer}${note?'; '+note:''}`);return d;
  }
  function excludeDocument(s,id,reason){const d=s.documents.find(x=>x.id===id);if(!d||String(reason||'').trim().length<5)throw Error('EXCLUSION_REASON');d.archived=true;d.note=String(reason).trim();touch(s,d.caseId,'Document excluded');log(s,'document-excluded',d.name+': '+d.note);}
  function chooseVersion(s,id){const d=s.documents.find(x=>x.id===id);if(!d||!d.versionGroup)throw Error('VERSION');for(const x of s.documents.filter(x=>x.versionGroup===d.versionGroup)){x.archived=x.id!==id;x.versionResolved=true;if(x.id!==id)x.note='Superseded by '+d.name+' ('+d.hash.slice(0,12)+')';}d.confirmed=false;touch(s,d.caseId,'Current version selected');log(s,'version-selected',d.name+' ['+d.hash.slice(0,12)+']');}
  function updatePolicy(s,caseId,input){const c=s.cases.find(x=>x.id===caseId);if(!c)throw Error('CASE');if(!String(input.source||'').trim()||!String(input.version||'').trim())throw Error('POLICY_SOURCE');const required=[...new Set(input.required||[])];if(!required.length||required.some(t=>!Object.hasOwn(TYPES,t)||t==='unknown'))throw Error('REQUIREMENTS');const p={id:uid(),name:String(input.name||'Case checklist').slice(0,160),source:String(input.source).slice(0,500),version:String(input.version).slice(0,80),required};s.policies.push(p);c.policyId=p.id;c.requirementsConfirmed=!!input.confirmed;touch(s,c.id,'Requirements changed');log(s,'requirements-updated',c.ref+': '+p.version);return p;}
  function inspect(s,caseId){
    const c=s.cases.find(x=>x.id===caseId);if(!c)return null;
    const policy=s.policies.find(p=>p.id===c.policyId);
    const docs=s.documents.filter(d=>!d.archived&&d.caseId===caseId);
    const unresolved=s.documents.filter(d=>!d.archived&&!d.caseId);
    const accepted=docs.filter(d=>d.confirmed&&d.versionResolved&&(d.reading==='read'||d.manualReview));
    const required=policy.required.map(type=>({type,accepted:accepted.filter(d=>d.type===type),found:docs.filter(d=>d.type===type)}));
    const missing=required.filter(r=>!r.found.length);
    const pending=docs.filter(d=>!accepted.includes(d));
    const unsatisfied=required.filter(r=>!r.accepted.length);
    const ready=!!c.requirementsConfirmed&&!unsatisfied.length&&!pending.length&&!unresolved.length;
    return {case:c,policy,docs,unresolved,accepted,required,missing,pending,unsatisfied,ready};
  }
  function fingerprint(s,id){const r=inspect(s,id);return JSON.stringify({case:[r.case.ref,r.case.client,r.case.property,r.case.purpose,r.case.policyId,r.case.requirementsConfirmed],policy:r.policy,documents:r.docs.map(d=>[d.id,d.hash,d.type,d.confirmed,d.manualReview,d.note,d.archived,d.versionResolved]),unresolved:r.unresolved.map(d=>[d.id,d.hash])});}
  function approve(s,id,reviewer){const r=inspect(s,id);if(!r?.ready)throw Error('NOT_READY');if(!String(reviewer||'').trim())throw Error('REVIEWER');r.case.reviewer=String(reviewer).trim();r.case.approval={at:now(),reviewer:r.case.reviewer,snapshot:fingerprint(s,id)};log(s,'prepared-for-review',r.case.ref+': '+r.case.reviewer);return r.case.approval;}
  function approved(s,id){const c=s.cases.find(x=>x.id===id);return !!c?.approval&&c.approval.snapshot===fingerprint(s,id);}
  function validateState(input,importing=false){
    if(!input||input.schemaVersion!==1||!Array.isArray(input.cases)||!Array.isArray(input.documents)||!Array.isArray(input.policies)||!Array.isArray(input.log))throw Error('INVALID_STATE');
    if(input.documents.length>100||input.cases.length>100||input.policies.length>200||JSON.stringify(input).length>3000000)throw Error('STATE_LIMIT');
    const s=clone(input),unique=xs=>new Set(xs.map(x=>x.id)).size===xs.length&&xs.every(x=>typeof x.id==='string'&&x.id.length<100);
    if(!unique(s.cases)||!unique(s.documents)||!unique(s.policies))throw Error('INVALID_STATE');
    for(const p of s.policies)if(!Array.isArray(p.required)||!p.required.length||p.required.some(t=>!Object.hasOwn(TYPES,t)||t==='unknown')||typeof p.source!=='string'||typeof p.version!=='string')throw Error('INVALID_POLICY');
    for(const c of s.cases)if(typeof c.ref!=='string'||typeof c.client!=='string'||typeof c.property!=='string'||!s.policies.some(p=>p.id===c.policyId))throw Error('INVALID_CASE');
    if(new Set(s.cases.map(c=>c.ref)).size!==s.cases.length)throw Error('INVALID_CASE');
    for(const d of s.documents)if(typeof d.name!=='string'||typeof d.hash!=='string'||typeof d.text!=='string'||!Array.isArray(d.pages)||!Object.hasOwn(TYPES,d.type)||(d.caseId&&!s.cases.some(c=>c.id===d.caseId))||!Array.isArray(d.candidates))throw Error('INVALID_DOCUMENT');
    for(const d of s.documents)if(!['read','unreadable','partial'].includes(d.reading)||['confirmed','manualReview','archived','versionResolved'].some(k=>typeof d[k]!=='boolean')||d.pages.some(p=>!p||!Number.isInteger(p.page)||p.page<1||typeof p.text!=='string'))throw Error('INVALID_DOCUMENT');
    for(const e of s.log)if(!e||typeof e.at!=='string'||typeof e.action!=='string'||typeof e.detail!=='string')throw Error('INVALID_STATE');
    s.activeCaseId=s.cases.some(c=>c.id===s.activeCaseId)?s.activeCaseId:(s.cases[0]?.id||null);s.lang=s.lang==='es'?'es':'en';
    if(importing){for(const c of s.cases){c.approval=null;c.requirementsConfirmed=false;}for(const d of s.documents)d.confirmed=false;log(s,'snapshot-imported','Imported records require a fresh review');}
    return s;
  }
  function demo(){const s=blank();const a=addCase(s,{ref:'TFI-2026-001',client:'Example Lending — fictional',property:'18 Willow Lane · fictional property',purpose:'Residential lending · demonstration',policyId:'example'});a.requirementsConfirmed=true;a.reviewer='Demo reviewer';const b=addCase(s,{ref:'TFI-2026-002',client:'Example Lending — fictional',property:'42 Cedar Road · fictional property',purpose:'Residential lending · demonstration',policyId:'example'});b.requirementsConfirmed=true;
    const entries=[['01_instruction_TFI-2026-001.txt','VALUATION INSTRUCTION\nReference: TFI-2026-001\nProperty: 18 Willow Lane, fictional property.\nPurpose: residential lending.\nRequester: Example Lending — FICTIONAL.','instruction'],['02_title_TFI-2026-001.txt','TITLE RECORD\nReference: TFI-2026-001\nProperty: 18 Willow Lane — FICTIONAL.\nThis synthetic ownership record exists only to demonstrate document intake.','ownership']];
    for(let i=0;i<entries.length;i++){const [name,text]=entries[i];const d=addDocument(s,{name,text,hash:'demo-'+i,pages:[{page:1,text}] }).document;reviewDocument(s,d.id,{caseId:a.id,type:entries[i][2],reviewer:'Demo reviewer'});}
    addDocument(s,{name:'property_notes_unassigned.txt',text:'PROPERTY PARTICULARS\nThis fictional property note has no case reference. It must remain unassigned until a person checks the original.',hash:'demo-unassigned',pages:[{page:1,text:'No reliable case reference.'}]});
    s.activeCaseId=a.id;log(s,'demo-loaded','All records are fictional');return s;
  }
  root.Intake={VERSION,TYPES,uid,now,norm,clone,blank,demo,addCase,addDocument,reviewDocument,excludeDocument,chooseVersion,updatePolicy,inspect,approve,approved,fingerprint,validateState};
})(globalThis);
