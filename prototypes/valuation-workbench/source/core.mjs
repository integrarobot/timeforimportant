/* Original software MIT. Deterministic administrative checks, no network or AI calls. */
export const VERSION='0.1.2';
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
export function newState(model,demo=false){return {schema:'tfi-valuation-workspace',schemaVersion:1,appId:model.id,appVersion:VERSION,revision:0,config:demo?{...model.config}:Object.fromEntries(Object.keys(model.config).map(k=>[k,''])),data:Object.fromEntries(model.tables.map(t=>[t.key,demo?structuredClone(model.demo[t.key]||[]):[]])),decisions:{},history:[],lastResult:null};}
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
    case 'missing-document-review':{
      if(!rows('requirements').length)add('blocked','No approved requirements','Supply the applicable checklist before checking completeness.');
      const docs=rows('documents').filter(scoped);const ids=new Set(rows('requirements').map(r=>r.id));
      for(const d of docs)if(!ids.has(d.requirementId))add('open','Unmapped record','No requirement matches '+d.requirementId+'.',[src(d)],d.id);
      for(const r of rows('requirements')){
        const refs=[config.requirementsSource+' · '+config.requirementsVersion];
        if(r.applicability==='out-of-scope'||r.applicability==='conditional'&&r.condition==='unmet'){add('info','Exclusion needs owner confirmation',r.id+': '+r.title+' — supplied applicability excludes it; confirm the reason.',refs,r.id);continue;}
        if(r.applicability==='conditional'&&r.condition==='unknown'){add('open','Applicability unresolved',r.id+': '+r.title+' — resolve the condition before any completeness conclusion.',refs,r.id);continue;}
        const matching=docs.filter(d=>d.requirementId===r.id);const usable=matching.filter(d=>d.readable==='yes'&&d.reviewed==='yes'&&d.versionStatus==='current'&&clean(d.source)&&clean(d.locator));
        if(usable.length>1)add('open','Multiple current records',r.id+': choose and justify the current record; do not silently select one.',matching.map(src),r.id);
        else if(usable.length===1)add('info','Evidence recorded',r.id+': '+r.title+' — recorded as readable, current and human-reviewed; professional sufficiency remains separate.',[...refs,src(usable[0])],r.id);
        else add('open',matching.length?'Record needs review':'Missing record',r.id+': '+r.title+(matching.length?' — present but unreadable, superseded, uncited or awaiting human review.':' — no matching case record received.'),[...refs,...matching.map(src)],r.id);
      }break;
    }
    case 'inspection-preparation':{
      if(instant(config.visitAt)===null)add('open','Visit time unresolved','Use an ISO date/time with an explicit UTC offset.');
      try{new Intl.DateTimeFormat('en',{timeZone:config.timezone}).format();}catch{add('open','Timezone unresolved','Confirm a valid timezone for the visit.');}
      if(config.accessConfirmed!=='yes')add('open','Access not confirmed','Confirm safe authorised access with the contact before attending.');
      if(!rows('items').length)add('open','No visit checklist','Add preparation items from the instruction and property evidence.');
      for(const r of rows('items').filter(scoped))add(r.status==='ready'?'info':'open',r.topic||'Preparation item',r.status==='ready'?'Recorded ready; the inspecting valuer confirms coverage.':r.question||'Ask the valuer what evidence or access is needed.',[src(r)],r.id);break;
    }
    case 'valuation-assignment-coordinator':{
      const now=day(config.asOf),max=number(config.availabilityMaxAgeDays),needed=number(config.requiredCapacity);let eligible=0;
      if(now===null||max===null||max<0||needed===null||needed<=0){add('blocked','Assignment rules incomplete','Confirm as-of date, nonnegative freshness days and positive required capacity.');break;}
      for(const r of rows('valuers')){const reasons=[];let uncertain=false;const cap=number(r.capacity),load=number(r.workload),checked=day(r.checkedAt);
        if(norm(r.specialty)!==norm(config.specialty)||norm(r.region)!==norm(config.region))reasons.push('specialty or region does not match');
        if(r.credential!=='current')reasons.push('credential '+r.credential);
        if(r.conflict!=='no')reasons.push('conflict '+r.conflict);
        if(r.available!=='yes')reasons.push('availability '+r.available);
        if(cap===null||cap<0||load===null||load<0){reasons.push('invalid capacity/workload');uncertain=true;}else if(cap<needed)reasons.push('insufficient capacity');
        if(checked===null||checked>now||now-checked>max*86400000){reasons.push('availability evidence missing, future-dated or stale');uncertain=true;}
        if(!clean(r.source)||!clean(r.locator)){reasons.push('missing citation');uncertain=true;}
        if(!reasons.length){eligible++;add('info','Eligible candidate for coordinator review',r.id+': declared capacity '+cap+', workload '+load+'. Eligibility is based on supplied assertions; no appointment made.',[src(r)],r.id);}
        else add(uncertain||r.conflict==='unknown'||r.credential==='unknown'||r.available==='unknown'?'open':'blocked','Not eligible on current evidence',r.id+': '+reasons.join('; ')+'.',[src(r)],r.id);
      }if(!eligible)add('open','No eligible candidate','The coordinator must obtain evidence or revise the assignment constraints.');break;
    }
    case 'comparable-evidence-pack':{
      const now=day(config.asOf),max=number(config.maxAgeDays);
      if(now===null||max===null||max<0)add('blocked','Freshness rule unresolved','Confirm a valid as-of date and nonnegative maximum evidence age.');
      if(!rows('comparables').length)add('open','No comparable evidence','Add authorised source records; the application does not search the market.');
      for(const r of rows('comparables')){const price=number(r.price),area=number(r.area),date=day(r.observedAt);
        if(r.evidenceType!=='transaction')add('open',r.evidenceType==='listing'?'Asking price, not a sale':'Evidence type unknown','Keep '+r.id+' separate from completed transaction evidence.',[src(r)],r.id);
        if(r.verification!=='confirmed')add('open','Unverified evidence',r.id+': obtain verification from an authorised source.',[src(r)],r.id);
        if(date===null||now===null||max===null||max<0||date>now||now-date>max*86400000)add('open','Date or freshness needs review',r.id+': evidence is missing, future-dated, stale or not covered by a confirmed rule.',[src(r)],r.id);
        if(price===null||price<=0||area===null||area<=0||!currency(r.currency)||!clean(r.areaBasis))add('open','Ratio withheld',r.id+': positive price and area, supported explicit currency and area basis are required.',[src(r)],r.id);
        else add('info','Per-record ratio only',r.id+': '+(price/area).toFixed(2)+' '+r.currency+'/'+r.unit+' ('+r.areaBasis+'). '+(r.limitations||'No limitations supplied; ask the valuer.')+' No cross-record average or property value.',[src(r)],r.id);
      }break;
    }
    case 'property-record-cross-check':{
      const groups=new Map();for(const r of rows('observations').filter(scoped)){if(!clean(r.field)||!clean(r.value)){add('open','Incomplete observation','Supply field and value.',[src(r)],r.id);continue;}
        if(day(r.effectiveDate)===null)add('open','Effective date unresolved','Confirm the source effective date before interpreting differences.',[src(r)],r.id);
        const k=norm(r.field);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
      if(!groups.size)add('open','No comparable property observations','Add cited observations for this property.');
      for(const [field,rs]of groups){const bases=new Set(rs.map(r=>norm(r.unit)+'|'+norm(r.basis)));if(bases.size>1)add('open','Different definitions or units',field+': preserve '+rs.map(r=>r.value+' '+r.unit+' ('+r.basis+')').join(' / ')+'. Do not treat these as equivalent.',rs.map(src));
        for(const basis of bases){const same=rs.filter(r=>norm(r.unit)+'|'+norm(r.basis)===basis),values=new Set(same.map(r=>norm(r.value)));
          if(values.size>1)add('open','Conflicting property values',field+': '+same.map(r=>r.value+' '+r.unit+' on '+r.effectiveDate).join(' / ')+'. The professional resolves the discrepancy.',same.map(src));
          else add('info',same.length>1?'Matching supplied values':'Single source only',field+': '+same[0].value+' '+same[0].unit+' ('+same[0].basis+'). '+(same.length>1?'Agreement is not authenticity.':'No independent cross-check.'),same.map(src));
        }
      }break;
    }
    case 'valuation-report-consistency':{
      const groups=new Map();for(const r of rows('facts')){if(!clean(r.key)||!clean(r.value)){add('open','Incomplete figure','Supply key and value.',[src(r)],r.id);continue;}const k=norm(r.key);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
      for(const [key,rs]of groups){if(new Set(rs.map(r=>norm(r.unit)+'|'+norm(r.basis))).size>1)add('open','Figure definitions differ',key+': units or bases differ; compare originals before resolving.',rs.map(src));
        for(const r of rs){const same=rs.filter(q=>norm(q.unit)===norm(r.unit)&&norm(q.basis)===norm(r.basis));if(r!==same[0])continue;if(new Set(same.map(q=>number(q.value)===null?norm(q.value):String(number(q.value)))).size>1)add('open','Repeated figure mismatch',key+': '+same.map(q=>q.value+' '+q.unit).join(' / '),same.map(src));}
      }
      for(const r of rows('lines')){const q=number(r.quantity),unit=cents(r.unitPrice),amount=cents(r.amount);if(q===null||q<0||unit===null||amount===null||!currency(r.currency)){add('open','Arithmetic withheld','Use nonnegative quantity, plain decimal two-place amounts and a supported explicit currency.',[src(r)],r.id);continue;}
        const expected=extendedCents(r.quantity,unit);if(expected===null)add('blocked','Arithmetic range exceeded','Use at most ten quantity decimals and an authorised decimal tool outside the supported range.',[src(r)],r.id);else add(expected===amount?'info':'open',expected===amount?'Arithmetic matches':'Arithmetic mismatch',r.id+': expected '+(expected/100).toFixed(2)+' '+r.currency+'; recorded '+(amount/100).toFixed(2)+'. Quantity × unit price; round half up to two decimals.',[src(r)],r.id);
      }
      const annexes=new Set(config.annexIds.split(',').map(clean).filter(Boolean));for(const r of rows('references'))if(!annexes.has(r.target))add('open','Annex target missing',r.id+': '+r.target+' is absent from the supplied annex inventory.',[src(r)],r.id);
      add('info','Review coverage','Only supplied structured rows for '+config.reportVersion+' were checked. This is not a full-document or professional review.');break;
    }
    case 'valuation-delivery-tracker':{
      const now=instant(config.asOf),max=number(config.maxAgeDays);if(now===null||max===null||max<0){add('blocked','As-of time unresolved','Use an ISO time with UTC offset and nonnegative maximum update age.');break;}
      if(!rows('cases').length)add('open','No case board','Supply the current authorised case register.');
      for(const r of rows('cases')){const due=instant(r.dueAt),updated=instant(r.updatedAt);if(due===null)add('open','Due time unresolved',r.id+': explicit offset/timezone needed.',[src(r)],r.id);
        if(updated===null||updated>now||now-updated>max*86400000)add('open','Case update stale or uncertain',r.id+': confirm current stage and next action.',[src(r)],r.id);
        if(!clean(r.owner))add('open','Owner missing',r.id+': assign a responsible coordinator.',[src(r)],r.id);
        const delivered=r.stage==='delivered'&&clean(r.receipt)&&r.signoff==='yes';
        if(r.stage==='delivered'&&!delivered)add('blocked','Delivery not evidenced',r.id+': stage says delivered but receipt or sign-off is missing; keep open.',[src(r)],r.id);
        if(!delivered&&due!==null&&due<now)add('open','Overdue open assignment',r.id+': due '+r.dueAt+'. '+(r.blocker||'Obtain a next action from the owner.'),[src(r)],r.id);
        if(r.signoff!=='yes')add('open','Sign-off unresolved',r.id+': professional sign-off is '+r.signoff+'.',[src(r)],r.id);
        if(clean(r.blocker))add('open','Open blocker',r.id+': '+r.blocker,[src(r)],r.id);
        if(delivered)add('info','Recorded delivery receipt',r.id+': '+r.receipt+' — verify case, version, destination and time in the actual receipt.',[src(r)],r.id);
      }break;
    }
    case 'valuation-revision-log':{
      if(!rows('revisions').length)add('open','No revision requests','Supply the original observations and current report version.');
      for(const r of rows('revisions').filter(scoped)){if(!clean(r.observation)){add('open','Observation missing','Recover the original request.',[src(r)],r.id);continue;}
        if(!clean(r.evidence))add('open','Change evidence missing',r.id+': '+r.observation,[src(r)],r.id);
        else if(r.evidenceVersion!==config.currentVersion)add('open','Evidence or acceptance is stale',r.id+': evidence refers to '+r.evidenceVersion+'; current report is '+config.currentVersion+'. Revalidate the change.',[src(r),r.decisionSource],r.id);
        else if(r.decision==='accepted'&&clean(r.validator)&&clean(r.decisionSource))add('info','Recorded validator acceptance',r.id+': '+r.validator+' accepted the cited evidence in '+r.evidenceVersion+'. This records a supplied decision, not an authenticated approval.',[src(r),r.decisionSource],r.id);
        else add('open',r.decision==='rejected'?'Correction rejected':'Awaiting validator decision',r.id+': change evidence located; explicit current-version acceptance and decision provenance are required.',[src(r),r.decisionSource],r.id);
      }break;
    }
    case 'valuation-billing-pack':{
      if(!currency(config.currency))add('blocked','Currency unsupported','Use an explicit supported two-decimal currency; no currency conversion is provided.');
      const assignments=rows('assignments'),known=new Set(assignments.map(r=>r.id));
      for(const r of rows('invoices'))if(!known.has(r.caseId))add('open','Unmatched invoice line',r.id+': assignment '+r.caseId+' is absent from the supplied work register.',[src(r)],r.id);
      if(!assignments.length)add('open','No assignment register','Supply accepted work and agreed fee terms.');
      for(const r of assignments){const matched=rows('invoices').filter(i=>i.caseId===r.id&&i.status!=='void'),fee=cents(r.fee);let invalid=false;
        if(r.accepted!=='yes'||!clean(r.deliveryReceipt)){add('blocked','Billing trigger not evidenced',r.id+': confirmed acceptance and delivery receipt are required.',[src(r)],r.id);invalid=true;}
        if(fee===null||!currency(r.currency)||r.currency!==config.currency){add('blocked','Fee or currency unresolved',r.id+': use explicit agreed fees at two-decimal precision and matching currency.',[src(r),config.termsSource],r.id);invalid=true;}
        if(matched.length>1){add('blocked','Possible duplicate billing',r.id+': '+matched.map(i=>i.id+' ('+i.status+')').join(', ')+'. Review every non-void line before proceeding.',matched.map(src),r.id);invalid=true;}
        for(const i of matched){const net=cents(i.net);if(net===null||!currency(i.currency)||i.currency!==r.currency){add('blocked','Invoice amount or currency unresolved',i.id+': no cross-currency comparison is allowed.',[src(i),src(r)],i.id);invalid=true;}else if(fee!==null)add(net===fee?'info':'open',net===fee?'Recorded fee matches':'Fee difference',r.id+': agreed '+(fee/100).toFixed(2)+' '+r.currency+'; '+i.status+' invoice '+i.id+' records '+(net/100).toFixed(2)+'.',[src(r),src(i),config.termsSource],r.id);}
        if(!invalid&&!matched.length&&clean(config.termsSource)&&clean(config.termsVersion)&&clean(r.source)&&clean(r.locator))add('info','Candidate for billing review',r.id+': '+(fee/100).toFixed(2)+' '+r.currency+' net fee; no existing non-void invoice line found. Administration must approve and issue.',[src(r),config.termsSource],r.id);
      }break;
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
  const s=JSON.parse(text);if(!s||s.schema!=='tfi-valuation-workspace'||s.schemaVersion!==1||s.appId!==model.id||!['0.1.0','0.1.1',VERSION].includes(s.appVersion)||!Number.isInteger(s.revision)||s.revision<0||!Array.isArray(s.history))throw Error('Invalid or incompatible workspace. Keep the existing safe snapshot.');
  validateData(model,s.config,s.data);const next=newState(model);next.revision=s.revision;next.config=structuredClone(s.config);next.data=structuredClone(s.data);next.history=s.history.slice(-50);next.decisions={};next.lastResult=null;return next; // Imported decisions are not authenticated; require fresh review.
}
export function handoff(model,state){
  const current=analyse(model,state.config,state.data),fresh=state.lastResult?.inputFingerprint===current.inputFingerprint,reviewed=fresh&&state.decisions?.inputFingerprint===current.inputFingerprint;
  const body=['# '+model.name,'Case / portfolio: '+state.config.caseId,'Scope: supplied structured records only.','Version: '+VERSION+' · revision '+state.revision,'Status: '+(!fresh?'CHECKS STALE — rerun required':reviewed?'HUMAN REVIEW RECORDED — unresolved work remains visible':'AWAITING HUMAN REVIEW'),model.boundary,'',...current.findings.map(f=>'['+f.level.toUpperCase()+'] '+f.title+' — '+f.detail+'\nSources: '+(f.sources.join(' | ')||'not supplied'))];
  if(model.id==='missing-document-review')body.push('\n## Unsent request draft','Please provide or clarify the following records for '+state.config.caseId+':',...current.findings.filter(f=>f.level==='open').map(f=>'- '+f.detail),'Please confirm applicability and the current source versions. A staff member must review the recipient and wording before sending.');
  if(reviewed)body.push('\nReviewer assertion: '+state.decisions.reviewer+' · '+state.decisions.at,'Decision note: '+state.decisions.note,'This record does not authenticate professional approval.');
  body.push('\nNext: retain the private snapshot, resolve open findings with the owner, and supply actual source documents for professional review. No external operation was performed.');return body.join('\n\n');
}
