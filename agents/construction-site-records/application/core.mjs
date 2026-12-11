/* Original software MIT. Deterministic administrative checks, no network or AI calls. */
export const VERSION='0.1.0';
export const LIMITS={rows:250,characters:1500000,cell:2000};
const clean=v=>String(v??'').trim();
const norm=v=>clean(v).toLowerCase().replace(/\s+/g,' ');
export function number(v){const s=clean(v);if(!/^-?\d+(?:\.\d+)?$/.test(s))return null;const n=Number(s);return Number.isFinite(n)&&Math.abs(n)<1e12?n:null;}
export function cents(v){const s=clean(v);if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(s))return null;const [a,b='']=s.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
export function extendedCents(quantity,unitCents){const s=clean(quantity);if(!/^\d{1,10}(?:\.\d{1,10})?$/.test(s)||unitCents===null)return null;const [whole,fraction='']=s.split('.'),denom=10n**BigInt(fraction.length),raw=BigInt(whole+fraction)*BigInt(unitCents),rounded=(raw*2n+denom)/(2n*denom);return rounded<=BigInt(Number.MAX_SAFE_INTEGER)?Number(rounded):null;}
const currency=v=>['EUR','USD','GBP','CAD','AUD','CHF'].includes(clean(v));
export function day(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(clean(v)))return null;const n=Date.parse(v+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===v?n:null;}
export function instant(v){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(clean(v)))return null;const n=Date.parse(v);return Number.isFinite(n)&&day(v.slice(0,10))!==null?n:null;}
const src=r=>[clean(r.source),clean(r.locator)].filter(Boolean).join(' · ');
const stable=x=>{if(Array.isArray(x))return '['+x.map(stable).join(',')+']';if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';return JSON.stringify(x);};
export function fingerprint(value){let h=2166136261;for(const c of stable(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');} // Change marker, not a cryptographic proof.
export function newState(model,demo=false){return {schema:'tfi-engineering-workspace',schemaVersion:1,appId:model.id,appVersion:VERSION,revision:0,config:demo?{...model.config}:Object.fromEntries(Object.keys(model.config).map(k=>[k,''])),data:Object.fromEntries(model.tables.map(t=>[t.key,demo?structuredClone(model.demo[t.key]||[]):[]])),decisions:{},history:[],lastResult:null};}
export function validateData(model,config,data){
  if(!config||typeof config!=='object'||Array.isArray(config)||!data||typeof data!=='object'||Array.isArray(data))throw Error('Configuration and record tables must be objects.');
  const allowedConfig=new Set(Object.keys(model.config)),allowedTables=new Set(model.tables.map(t=>t.key));
  if(Object.keys(config).some(k=>!allowedConfig.has(k)))throw Error('Unknown configuration field. Use the exact input contract.');
  if(Object.keys(data).some(k=>!allowedTables.has(k)))throw Error('Unknown record table. Use the exact input contract.');
  if(!clean(config.caseId))throw Error('Enter a case or portfolio reference.');
  if(JSON.stringify({config,data}).length>LIMITS.characters)throw Error('Workspace exceeds the 1.5 MB input limit.');
  for(const [k,v] of Object.entries(config)){if(typeof v!=='string'||v.length>LIMITS.cell)throw Error('Configuration values must be text of at most 2,000 characters.');}
  let total=0;
  for(const t of model.tables){const rows=data[t.key];if(!Array.isArray(rows))throw Error('Missing record table: '+t.key);total+=rows.length;const ids=new Set();
    const allowedFields=new Set(t.fields.map(f=>f.split('|')[0]));
    for(const r of rows){if(!r||typeof r!=='object'||Array.isArray(r)||!clean(r.id))throw Error(t.label+': each row needs an ID.');if(Object.keys(r).some(k=>!allowedFields.has(k)))throw Error(t.label+': unknown field; use the exact input contract.');if(ids.has(clean(r.id)))throw Error(t.label+': duplicate ID '+r.id);ids.add(clean(r.id));
      for(const field of t.fields){const [key,options]=field.split('|');if(typeof r[key]!=='string'||r[key].length>LIMITS.cell)throw Error(t.label+': '+key+' must be text (maximum 2,000 characters).');if(options&& !options.split(',').includes(r[key]))throw Error(t.label+': choose a valid '+key+'.');}
    }
  }
  if(total>LIMITS.rows)throw Error('At most 250 rows across all tables.');
}
export function analyse(model,config,data){
  validateData(model,config,data);const findings=[];let serial=0;
  const add=(level,title,detail,refs=[],row='')=>findings.push({id:'F'+(++serial),level,title,detail,sources:refs.filter(Boolean),row});
  const rows=t=>data[t]||[];
  const evidence=r=>{if(!clean(r.source)||!clean(r.locator))add('open','Source locator missing','Supply both the source and page, section or row before relying on this record.',[src(r)],r.id);};
  const scoped=r=>{if(clean(r.caseId)!==clean(config.caseId)){add('blocked','Case mismatch','Record '+r.id+' belongs to '+(r.caseId||'an unknown case')+'; excluded from this case.',[src(r)],r.id);return false;}return true;};
  for(const t of model.tables)for(const r of rows(t.key))if(t.fields.includes('source'))evidence(r);
  const missingConfig=Object.keys(model.config).filter(k=>!clean(config[k]));
  if(missingConfig.length)add('blocked','Configuration incomplete','Confirm: '+missingConfig.join(', ')+'. Rule-dependent checks are withheld.');
  if(!missingConfig.length)switch(model.id){
    case 'planning-permission-applications':{
      const now=day(config.asOf);if(now===null){add('blocked','As-of date unresolved','Confirm a real YYYY-MM-DD date.');break;}
      if(!rows('requirements').length)add('blocked','No municipal requirements','Locate and review the current official procedure before preparing an application.');
      const reqs=rows('requirements').filter(scoped),docs=rows('documents').filter(scoped),steps=rows('steps').filter(scoped),known=new Set(reqs.map(r=>r.id));
      for(const r of reqs){
        let url;try{url=new URL(r.officialUrl);}catch{}
        if(!url||url.protocol!=='https:'||url.username||url.password||url.hostname.endsWith('.invalid'))add('open','Official procedure link needs confirmation',r.id+': supply and verify the actual official HTTPS URL. The app does not fetch it.',[src(r)],r.id);
        const checked=day(r.checkedAt);if(checked===null||checked>now)add('open','Requirement date unresolved',r.id+': confirm when the current municipal requirement was read.',[src(r)],r.id);
        if(r.applicability==='unknown'){add('open','Applicability unresolved',r.id+': '+r.title+' — ask the responsible professional.',[src(r)],r.id);continue;}
        if(r.applicability==='no'){add(clean(r.reason)?'info':'open','Exclusion needs professional review',r.id+': '+r.title+' — '+(r.reason||'reason missing'),[src(r)],r.id);continue;}
        const matched=docs.filter(d=>d.requirementId===r.id),usable=matched.filter(d=>d.status==='current'&&d.reviewed==='yes'&&clean(d.source)&&clean(d.locator)&&clean(d.version));
        if(usable.length!==1)add('open',usable.length>1?'Conflicting current documents':'Requirement needs a reviewed document',r.id+': '+r.title+'; select one current, readable and reviewed version.',[src(r),...matched.map(src)],r.id);
        else add('info','Reviewed document recorded',r.id+': '+usable[0].title+' version '+usable[0].version+' — sufficiency still requires professional review.',[src(r),src(usable[0])],r.id);
      }
      for(const d of docs)if(!known.has(d.requirementId))add('open','Unmapped document',d.id+': requirement '+d.requirementId+' is not in this case checklist.',[src(d)],d.id);
      for(const r of steps){
        if(!clean(r.owner))add('open','Action owner missing',r.id+': '+r.action,[src(r)],r.id);
        if(r.dueDate&&day(r.dueDate)===null)add('open','Deadline needs confirmation',r.id+': use the actual supplied date; no statutory calculation is performed.',[src(r)],r.id);
        if(r.status==='reported-complete'){
          if(!clean(r.receipt)||!clean(r.receiptVersion)||!clean(r.source)||!clean(r.locator))add('blocked','Completion not evidenced',r.id+': '+r.action+' needs the actual receipt/decision, document version and locator. Do not retry an uncertain payment or submission.',[src(r)],r.id);
          else add('info','Reported action evidence',r.id+': '+r.action+'; '+r.receipt+'; version '+r.receiptVersion+'. Verify case, authority, amount where relevant and time in the original. This is not an authenticated approval.',[src(r)],r.id);
        }else add('open','Human action pending',r.id+': '+r.action+' — '+(r.owner||'owner unresolved')+(r.dueDate?' · supplied due date '+r.dueDate:''),[src(r)],r.id);
      }
      if(!steps.length)add('open','No action register','Record signature, fee, submission and follow-up steps required by the actual authority.');
      add('info','Permit status remains separate','A signature, fee or registration receipt does not establish a granted licence. No portal action was performed.');break;
    }
    case 'construction-site-records':{
      const now=day(config.asOf);if(now===null){add('blocked','As-of date unresolved','Confirm a real YYYY-MM-DD date.');break;}
      const visits=rows('visits').filter(scoped),visitIds=new Set(visits.map(v=>v.id));
      if(!visits.length)add('blocked','No site visit','Supply the visit notes and actual coverage.');
      for(const v of visits){const at=day(v.visitDate);if(at===null||at>now)add('open','Visit date unresolved',v.id+': confirm the actual visit date.',[src(v)],v.id);if(!clean(v.attendees)||!clean(v.areasVisited))add('open','Visit coverage incomplete',v.id+': confirm attendees and areas actually visited.',[src(v)],v.id);add('info','Coverage limit',v.id+': '+(v.coverageLimits||'No limitation recorded; confirm the actual coverage.'),[src(v)],v.id);}
      const obs=rows('observations').filter(scoped),obsIds=new Set();
      for(const r of obs){if(!visitIds.has(r.visitId)){add('blocked','Unknown visit',r.id+': visit '+r.visitId+' is not in this project.',[src(r)],r.id);continue;}obsIds.add(r.id);
        if(!clean(r.description)||!clean(r.location))add('open','Observation incomplete',r.id+': preserve the source description and exact location.',[src(r)],r.id);
        if(r.projectVersion!==config.projectVersion)add('open','Project revision differs',r.id+': '+r.projectVersion+' versus '+config.projectVersion+'; recheck dependent decisions.',[src(r)],r.id);
        if(r.kind==='decided'&&!clean(r.decisionBy))add('blocked','Decision authority missing',r.id+': cannot present a proposed measure as a professional instruction.',[src(r)],r.id);
        if(r.kind==='proposed')add('open','Proposed measure awaits decision',r.id+': '+r.description,[src(r)],r.id);
        if(r.kind==='reported')add('open','Reported observation needs attribution',r.id+': '+r.description+' — retain who reported it in the source; not independently observed.',[src(r)],r.id);
      }
      for(const r of rows('actions').filter(scoped)){
        if(!obsIds.has(r.observationId))add('blocked','Unknown observation',r.id+': cannot link to '+r.observationId+'.',[src(r)],r.id);
        if(!clean(r.owner)||!clean(r.action))add('open','Action details missing',r.id+': confirm the action and responsible role.',[src(r)],r.id);
        const due=r.dueDate?day(r.dueDate):null;if(r.dueDate&&due===null)add('open','Action deadline invalid',r.id+': confirm the supplied date.',[src(r)],r.id);
        const closed=r.status==='verified-closed'&&clean(r.closureEvidence)&&clean(r.reviewedBy)&&clean(r.source)&&clean(r.locator)&&obsIds.has(r.observationId);
        if(r.status==='verified-closed'&&!closed)add('blocked','Closure not evidenced',r.id+': retain open until closure evidence and responsible professional review are recorded.',[src(r)],r.id);
        if(!closed)add('open',due!==null&&due<now?'Overdue action':'Open corrective action',r.id+': '+r.action+' — '+r.status+'. Reported done is not verified closure.',[src(r)],r.id);
        if(closed)add('info','Closure review assertion',r.id+': '+r.closureEvidence+'; reviewer '+r.reviewedBy+'. Verify against originals.',[src(r)],r.id);
      }
      for(const r of rows('communications').filter(scoped)){
        if(!visitIds.has(r.visitId))add('blocked','Communication visit mismatch',r.id+': '+r.visitId,[src(r)],r.id);
        if(!clean(r.recipientRole)||!clean(r.purpose))add('open','Communication scope missing',r.id+': confirm recipient role and purpose.',[src(r)],r.id);
        if(r.status==='reported-sent'&&!clean(r.receipt))add('blocked','Sending not evidenced',r.id+': no delivery receipt; preserve as unverified, do not claim sent.',[src(r)],r.id);
        if(r.status==='draft')add('open','Unsent communication draft',r.id+': '+r.purpose+' — '+r.recipientRole+'. Responsible professional reviews before sending.',[src(r)],r.id);
      }
      add('info','Statutory records remain separate','Draft visit reports do not replace the Libro de Órdenes y Asistencias or the separate health-and-safety Libro de Incidencias. No instruction, certification or message was issued.');break;
    }
    default:throw Error('Unsupported application.');
  }
  return {appId:model.id,appVersion:VERSION,inputFingerprint:fingerprint({config,data}),findings,open:findings.filter(f=>f.level!=='info').length,summary:model.outcome,boundary:model.boundary};
}
export function run(model,state,at=new Date().toISOString()){
  if(state.appId!==model.id)throw Error('Workspace belongs to another application.');
  const result=analyse(model,state.config,state.data),previous=state.lastResult?.inputFingerprint||state.history.at(-1)?.inputFingerprint,same=previous===result.inputFingerprint;
  const next=structuredClone(state);next.lastResult={...result,at};if(!same){next.revision++;next.decisions={};next.history=[...next.history,{at,revision:next.revision,inputFingerprint:result.inputFingerprint,open:result.open}].slice(-50);}return next;
}
export function review(model,state,reviewer,note,at=new Date().toISOString()){
  if(!clean(reviewer)||!clean(note))throw Error('Enter the human reviewer and a decision note.');
  const result=analyse(model,state.config,state.data);
  if(!state.lastResult||state.lastResult.inputFingerprint!==result.inputFingerprint)throw Error('Inputs changed: rerun the checks before recording review.');
  const next=structuredClone(state);next.decisions={reviewer:clean(reviewer),note:clean(note),at,inputFingerprint:result.inputFingerprint,kind:'review-recorded',open:result.open};return next;
}
export function restore(model,text){
  if(typeof text!=='string'||text.length>LIMITS.characters)throw Error('Snapshot exceeds the input limit.');
  const s=JSON.parse(text);if(!s||s.schema!=='tfi-engineering-workspace'||s.schemaVersion!==1||s.appId!==model.id||![VERSION].includes(s.appVersion)||!Number.isInteger(s.revision)||s.revision<0||!Array.isArray(s.history))throw Error('Invalid or incompatible workspace. Keep the existing safe snapshot.');
  validateData(model,s.config,s.data);const next=newState(model);next.revision=s.revision;next.config=structuredClone(s.config);next.data=structuredClone(s.data);next.history=[];next.decisions={};next.lastResult=null;return next; // Imported decisions are not authenticated; require fresh review.
}
export function handoff(model,state){
  const current=analyse(model,state.config,state.data),fresh=state.lastResult?.inputFingerprint===current.inputFingerprint,reviewed=fresh&&state.decisions?.inputFingerprint===current.inputFingerprint;
  const body=['# '+model.name,'Case / portfolio: '+state.config.caseId,'Scope: supplied structured records only.','Version: '+VERSION+' · revision '+state.revision,'Status: '+(!fresh?'CHECKS STALE — rerun required':reviewed?'HUMAN REVIEW RECORDED — unresolved work remains visible':'AWAITING HUMAN REVIEW'),model.boundary,'',...current.findings.map(f=>'['+f.level.toUpperCase()+'] '+f.title+' — '+f.detail+'\nSources: '+(f.sources.join(' | ')||'not supplied'))];
  if(model.id==='missing-document-review')body.push('\n## Unsent request draft','Please provide or clarify the following records for '+state.config.caseId+':',...current.findings.filter(f=>f.level==='open').map(f=>'- '+f.detail),'Please confirm applicability and the current source versions. A staff member must review the recipient and wording before sending.');
  const scopedRows=key=>(state.data[key]||[]).filter(r=>r.caseId===state.config.caseId);
  if(model.id==='planning-permission-applications'){
    body.push('## Application preparation sheet — DRAFT','Municipality: '+state.config.municipality,'Property: '+state.config.propertyRef,'Procedure: '+state.config.procedure,'Procedure reference: '+state.config.procedureSource+' · '+state.config.procedureVersion);
    for(const r of scopedRows('requirements'))body.push('- '+r.id+': '+r.title+' · applicability '+r.applicability+' · '+r.reason+' · '+r.officialUrl+' · read '+r.checkedAt+' · source '+src(r));
    body.push('### Attachment index');for(const r of scopedRows('documents'))body.push('- '+r.id+': '+r.title+' · requirement '+r.requirementId+' · version '+r.version+' · '+r.status+' · review assertion '+r.reviewed+' · '+src(r));
    body.push('### Human action sheet');for(const r of scopedRows('steps'))body.push('- '+r.id+': '+r.action+' · '+r.status+' · owner '+(r.owner||'pending')+' · supplied due date '+(r.dueDate||'not supplied')+' · receipt '+(r.receipt||'not evidenced')+' · version '+(r.receiptVersion||'pending')+' · '+src(r));
    body.push('Use the agent’s draft-report template for the official form field/value/source mapping. This application does not populate a municipal PDF, authenticate, sign, pay or submit.');
  }
  if(model.id==='construction-site-records'){
    body.push('## Site-visit report — DRAFT FOR PROFESSIONAL REVIEW','Project/property: '+state.config.propertyRef+' · '+state.config.projectVersion);
    for(const v of scopedRows('visits')){
      body.push('### Visit '+v.id+' · '+v.visitDate,'Attendees as recorded: '+v.attendees,'Areas visited: '+v.areasVisited,'Coverage limits: '+(v.coverageLimits||'not supplied')+' · '+src(v));
      for(const r of scopedRows('observations').filter(r=>r.visitId===v.id))body.push('- '+r.id+' ['+(r.kind==='decided'&&!clean(r.decisionBy)?'UNVERIFIED DECISION CLAIM':r.kind.toUpperCase())+'] '+r.location+': '+r.description+' · project '+r.projectVersion+' · decision issuer '+(r.decisionBy||'not supplied')+' · '+src(r));
      for(const r of scopedRows('communications').filter(r=>r.visitId===v.id))body.push('UNSENT COMMUNICATION OUTLINE · '+r.id+' · intended role '+r.recipientRole+' · purpose '+r.purpose+' · reported source status '+r.status+' · '+src(r));
    }
    body.push('### Action register — check every closure claim');for(const r of scopedRows('actions'))body.push('- '+r.id+' · observation '+r.observationId+' · '+r.action+' · owner '+(r.owner||'pending')+' · supplied due '+(r.dueDate||'not supplied')+' · source status '+r.status+' · closure evidence '+(r.closureEvidence||'not supplied')+' · reviewer '+(r.reviewedBy||'not supplied')+' · '+src(r));
    body.push('The source statuses above are assertions, not authenticated decisions. Resolve the findings before relying on them. This draft is not a statutory book entry or certification.');
  }
  if(reviewed)body.push('\nReviewer assertion: '+state.decisions.reviewer+' · '+state.decisions.at,'Decision note: '+state.decisions.note,'This record does not authenticate professional approval.');
  body.push('\nNext: retain the private snapshot, resolve open findings with the owner, and supply actual source documents for professional review. No external operation was performed.');return body.join('\n\n');
}
