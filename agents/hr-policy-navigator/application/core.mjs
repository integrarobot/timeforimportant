/* Original software MIT. Deterministic administrative checks, no network or AI calls. */
export const VERSION='0.1.1';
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
export function newState(model,demo=false){return {schema:'tfi-people-hr-workspace',schemaVersion:1,appId:model.id,appVersion:VERSION,revision:0,config:demo?{...model.config}:Object.fromEntries(Object.keys(model.config).map(k=>[k,''])),data:Object.fromEntries(model.tables.map(t=>[t.key,demo?structuredClone(model.demo[t.key]||[]):[]])),decisions:{},history:[],lastResult:null};}
export function validateData(model,config,data){
  if(!config||typeof config!=='object'||Array.isArray(config)||!data||typeof data!=='object'||Array.isArray(data))throw Error('Configuration and record tables must be objects.');
  if(!clean(config.caseId))throw Error('Enter a case or portfolio reference.');
  if(Object.keys(config).some(k=>!Object.hasOwn(model.config,k))||Object.keys(data).some(k=>!model.tables.some(t=>t.key===k)))throw Error('Unknown configuration or table key.');
  if(JSON.stringify({config,data}).length>LIMITS.characters)throw Error('Workspace exceeds the 1.5 MB input limit.');
  for(const [k,v] of Object.entries(config)){if(typeof v!=='string'||v.length>LIMITS.cell)throw Error('Configuration values must be text of at most 2,000 characters.');}
  let total=0;
  for(const t of model.tables){const rows=data[t.key];if(!Array.isArray(rows))throw Error('Missing record table: '+t.key);total+=rows.length;const ids=new Set();
    for(const r of rows){if(!r||typeof r!=='object'||Array.isArray(r)||!clean(r.id))throw Error(t.label+': each row needs an ID.');if(ids.has(clean(r.id)))throw Error(t.label+': duplicate ID '+r.id);ids.add(clean(r.id));
      if(Object.keys(r).some(k=>!t.fields.some(f=>f.split('|')[0]===k)))throw Error('Unknown record field.');
      for(const field of t.fields){const [key,options]=field.split('|');if(typeof r[key]!=='string'||r[key].length>LIMITS.cell)throw Error(t.label+': '+key+' must be text (maximum 2,000 characters).');if(options&& !options.split(',').includes(r[key]))throw Error(t.label+': choose a valid '+key+'.');}
    }
  }
  if(total>LIMITS.rows)throw Error('At most 250 rows across all tables.');
}
export function analyse(model,config,data){
  validateData(model,config,data);
  const findings=[];let serial=0;
  const add=(level,title,detail,refs=[],row='')=>findings.push({id:'F'+(++serial),level,title,detail,sources:refs.filter(Boolean),row});
  const cite=r=>[src(r),config.rulesSource+' · '+config.rulesVersion];
  const rows=t=>(data[t]||[]).filter(r=>{
    if(r.caseId!==config.caseId){add('blocked','Case mismatch',r.id+': excluded from this case.',[src(r)],r.id);return false;}
    return true;
  });
  const validDate=(v,title,id,refs=[])=>{const n=day(v);if(n===null)add('blocked',title,id+': use a real YYYY-MM-DD date.',refs,id);return n;};
  const num=(v,min=0,max=1e9)=>{const n=number(v);return n===null||n<min||n>max?null:n;};
  const approval=(r,status,source,person='')=>status==='approved'&&clean(source)&&(!person||clean(person));
  for(const t of model.tables)for(const r of data[t.key])if(!clean(r.source)||!clean(r.locator))add('blocked','Source locator missing',r.id+': original source and page, section or row are required.',[],r.id);
  const missing=Object.keys(model.config).filter(k=>!clean(config[k]));
  const asOf=day(config.asOf);
  if(missing.length)add('blocked','Configuration incomplete','Confirm: '+missing.join(', ')+'. Dependent conclusions are withheld.');
  if(asOf===null)add('blocked','As-of date invalid','Use a real YYYY-MM-DD date.');
  const sameEmployee=r=>{if(r.employeeId!==config.employeeId){add('blocked','Employee mismatch',r.id+': excluded; confirm the exact employee reference.',cite(r),r.id);return false;}return true;};
  const inPeriod=(r,date,start,end)=>{const d=day(date);if(d===null||d<start||d>end){add('open','Outside period or invalid date',r.id+': evidence is excluded from period-dependent conclusions.',cite(r),r.id);return false;}return true;};
  if(!missing.length&&asOf!==null)switch(model.id){
    case 'performance-reviews':{
      const start=validDate(config.periodStart,'Review period invalid','periodStart'),end=validDate(config.periodEnd,'Review period invalid','periodEnd');
      if(start===null||end===null||start>end||end>asOf){add('blocked','Review period unresolved','Start must precede end; end must not exceed the as-of date.');break;}
      const criteria=new Set(config.criteriaIds.split(',').map(clean).filter(Boolean));const seen=new Set();
      for(const r of rows('evidence').filter(sameEmployee)){
        if(!inPeriod(r,r.eventDate,start,end))continue;
        if(!criteria.has(r.criterionId)){add('open','Criterion not in scope',r.id+': '+r.criterionId+' needs an applicable criterion version.',cite(r),r.id);continue;}
        seen.add(r.criterionId);add(r.disputed==='yes'?'open':'info',r.disputed==='yes'?'Disputed account — preserve both views':'Attributed evidence',r.id+' · '+r.kind+': '+r.observation+' No rating is generated.',cite(r),r.id);
      }
      for(const id of criteria)if(!seen.has(id))add('open','Evidence coverage gap',id+': no in-period evidence supplied. Absence is not a negative assessment.');
      for(const r of rows('actions').filter(sameEmployee)){
        if(!clean(r.owner)||day(r.dueDate)===null)add('open','Action owner or date missing',r.id+': agree support, owner and a valid review date.',cite(r),r.id);
        const agreed=clean(r.agreementSource);if(r.status!=='proposed'&&!agreed)add('blocked','Agreement not evidenced',r.id+': preserve as a proposal until explicit human agreement is supplied.',cite(r),r.id);
        if(r.status==='completed'&&!clean(r.completionSource))add('blocked','Completion not evidenced',r.id+': retain open until outcome evidence is reviewed.',cite(r),r.id);
        if(r.status==='proposed')add('open','Development proposal',r.id+': '+r.action+' — not an agreement.',cite(r),r.id);
        if(agreed)add('info','Supplied agreement reference',r.id+': '+r.agreementSource+'; verify the original and retain any disagreement.',cite(r),r.id);
      }break;
    }
    case 'variable-pay-goals':{
      const gs=rows('goals'),ss=rows('scenarios');let blocked=false;
      const min=cents(config.minimum),target=cents(config.target),max=cents(config.maximum),award=cents(config.targetAward);
      if(config.formula!=='linear-capped-v1'||target!==10000||min===null||max===null||min>target||max<target||award===null||!currency(config.currency)){add('blocked','Unsupported payout rules','Use linear-capped-v1, target 100.00%, documented bounds and supported two-decimal currency. No formula is inferred.');break;}
      let weights=0n;
      for(const g of gs){const w=cents(g.weightPercent);if(w===null||w>10000||!clean(g.metric)||!clean(g.unit)){add('blocked','Goal definition incomplete',g.id+': supply measurable metric, unit and weight 0–100%.',cite(g),g.id);blocked=true;}else weights+=BigInt(w);
        if(!approval(g,g.approved==='yes'?'approved':'pending',g.approvalSource)||!clean(g.source)||!clean(g.locator)){add('blocked','Goal approval missing',g.id+': no payout scenario until all goal definitions are evidenced and approved.',cite(g),g.id);blocked=true;}}
      if(!gs.length||weights!==10000n){add('blocked','Weights must total 100.00%','Supply a nonempty goal set with exact weights totalling 100.00%.');blocked=true;}
      for(const s of ss)if(!gs.some(g=>g.id===s.goalId)){add('blocked','Unknown goal',s.id+': '+s.goalId+' is not defined.',cite(s),s.id);blocked=true;}
      let weighted=0n;
      for(const g of gs){const matching=ss.filter(s=>s.goalId===g.id);if(matching.length!==1){add('blocked','Scenario coverage ambiguous',g.id+': exactly one scenario row per goal is required.',matching.map(src));blocked=true;continue;}
        const s=matching[0],att=cents(s.attainmentPercent),w=cents(g.weightPercent);if(att===null||w===null||!clean(s.source)||!clean(s.locator)){add('blocked','Attainment or evidence invalid',s.id+': use nonnegative plain decimal percent with at most two places and a citation.',cite(s),s.id);blocked=true;}else weighted+=BigInt(att)*BigInt(w);}
      if(!blocked){const lo=BigInt(min)*10000n,hi=BigInt(max)*10000n,bounded=weighted<lo?lo:weighted>hi?hi:weighted,n=BigInt(award)*bounded,den=100000000n,result=(n*2n+den)/(den*2n);add('info','Hypothetical linear payout',(Number(result)/100).toFixed(2)+' '+config.currency+'; weighted attainment '+(Number(weighted)/1000000).toFixed(4)+'%. Clamp then round half up once. Not a pay entitlement or payroll instruction.',[config.rulesSource,...gs.map(src),...ss.map(src)]);}
      break;
    }
    case 'onboarding-checklist':case 'offboarding-checklist':{
      const date=model.id==='onboarding-checklist'?config.startDate:config.exitDate;if(day(date)===null)add('blocked','Employment event date invalid','Confirm the event date before dependent planning.');
      const tasks=rows('tasks').filter(sameEmployee);if(!tasks.length)add('open','No approved task list supplied','Obtain the applicable role-specific checklist.');
      for(const r of tasks){const due=validDate(r.dueDate,'Task due date invalid',r.id,cite(r));
        if(!clean(r.owner))add('open','Task owner missing',r.id+': '+r.task,cite(r),r.id);
        const complete=r.status==='completed'&&clean(r.evidence)&&clean(r.source)&&clean(r.locator),excluded=r.status==='not-applicable'&&clean(r.reason);
        if(r.status==='completed'&&!complete)add('blocked','Completion not evidenced',r.id+': '+r.task+' — status alone is insufficient.',cite(r),r.id);
        if(r.status==='not-applicable'&&!excluded)add('blocked','Exclusion needs a reason',r.id+': owner must confirm applicability.',cite(r),r.id);
        if(!complete&&!excluded)add('open',due!==null&&due<asOf?'Overdue open task':'Open task',r.id+': '+r.task,cite(r),r.id);
        if(complete)add('info','Supplied completion evidence',r.id+': '+r.evidence+' — owner must verify the original receipt. No execution performed.',cite(r),r.id);
      }break;
    }
    case 'leave-coverage-planner':{
      const start=day(config.periodStart),end=day(config.periodEnd);if(start===null||end===null||end<start){add('blocked','Planning period invalid','Confirm start and end dates.');break;}
      const cover=rows('coverage'),requests=rows('requests'),key=r=>[r.date,r.shift,r.role].join('|'),dups=new Set();
      const reqKeys=new Map();for(const r of requests){const k=[r.employeeId,r.date,r.shift].join('|');if(reqKeys.has(k)){dups.add(k);add('blocked','Duplicate absence reference',r.id+' and '+reqKeys.get(k)+': same employee/date/shift; affected calculation withheld.',cite(r));}else reqKeys.set(k,r.id);}
      const duplicateRoster=new Set();for(const c of cover)if(cover.filter(q=>key(q)===key(c)).length>1)duplicateRoster.add(key(c));
      for(const k of duplicateRoster)add('blocked','Duplicate roster bucket',k+': resolve duplicate baseline before calculating.');
      for(const r of requests)if(!cover.some(c=>key(c)===key(r)))add('blocked','No matching roster bucket',r.id+': cannot calculate coverage.',cite(r),r.id);
      for(const c of cover){if(duplicateRoster.has(key(c)))continue;if(!inPeriod(c,c.date,start,end))continue;
        const baseline=cents(c.baseline)===null?null:Number(cents(c.baseline))/100,minimum=cents(c.minimum)===null?null:Number(cents(c.minimum))/100;let bad=baseline===null||minimum===null||!clean(c.source)||!clean(c.locator),approved=0,pending=[];
        for(const r of requests.filter(r=>key(r)===key(c))){const u=cents(r.units)===null||cents(r.units)<1||cents(r.units)>100?null:Number(cents(r.units))/100,k=[r.employeeId,r.date,r.shift].join('|');
          if(u===null||dups.has(k)||!clean(r.employeeId)||!clean(r.source)||!clean(r.locator)){bad=true;add('blocked','Absence units or identity unresolved',r.id+': confirm units >0 and ≤1 with a unique employee reference and citation.',cite(r),r.id);continue;}
          if(r.status==='approved'){if(!clean(r.approvalSource)){bad=true;add('blocked','Leave approval not evidenced',r.id+': retain unresolved.',cite(r),r.id);}else approved+=u;}
          if(r.status==='pending')pending.push(r);
        }
        if(bad){add('blocked','Coverage calculation withheld',c.id+': invalid or ambiguous baseline/absence evidence.',cite(c),c.id);continue;}
        const available=Math.round((baseline-approved)*100)/100;
        if(available<0){add('blocked','Absences exceed baseline',c.id+': check whether baseline already subtracts absences.',cite(c));continue;}
        add(available<minimum?'open':'info',available<minimum?'Approved-leave coverage shortfall':'Approved-leave baseline',key(c)+': '+available+' available; minimum '+minimum+'.',cite(c),c.id);
        for(const r of pending){const n=Math.round((available-Number(r.units))*100)/100;add(n<minimum?'open':'info',n<minimum?'Pending scenario shortfall':'Pending scenario only',r.id+': if this request alone were approved, '+n+' available. No decision made.',[...cite(c),...cite(r)],r.id);}
        if(pending.length>1){const n=Math.round((available-pending.reduce((s,r)=>s+Number(r.units),0))*100)/100;add(n<minimum?'open':'info','All-pending scenario',key(c)+': '+n+' available if all pending requests were approved. This is not a recommendation.',cite(c));}
      }if(!cover.length)add('blocked','Roster missing','Supply baseline staffing before all submitted absences.');break;
    }
    case 'training-needs-brief':{
      const reqs=rows('requirements').filter(r=>{if(r.roleId!==config.roleId){add('blocked','Role mismatch',r.id+': excluded.',cite(r));return false;}return true;}),evidence=rows('evidence').filter(sameEmployee),options=rows('options');
      if(!reqs.length)add('blocked','Role requirements missing','Supply approved requirements and versions.');
      const ids=new Set(reqs.map(r=>r.requirementId));if(ids.size!==reqs.length)add('blocked','Duplicate requirement reference','Resolve conflicting role definitions before drawing conclusions.');
      for(const r of [...evidence,...options])if(!ids.has(r.requirementId))add('blocked','Unknown requirement',r.id+': '+r.requirementId+' is not in the role scope.',cite(r));
      for(const r of reqs){const es=evidence.filter(e=>e.requirementId===r.requirementId&&day(e.evidenceDate)!==null&&day(e.evidenceDate)<=asOf);add(!es.length||es.some(e=>e.status!=='demonstrated')?'open':'info',!es.length?'Evidence gap — competence unknown':'Development evidence for review',r.requirementId+': '+r.description+'; '+(es.map(e=>e.status+' — '+e.observation).join(' / ')||'no usable dated evidence')+'. No capability rating or certification.',[...cite(r),...es.map(src)]);}
      for(const e of evidence)if(day(e.evidenceDate)===null||day(e.evidenceDate)>asOf)add('open','Evidence date unresolved',e.id+': excluded from dated development evidence.',cite(e));
      for(const o of options){if(num(o.estimatedHours)===null)add('open','Learning effort unresolved',o.id+': confirm the time assumption.',cite(o));if(o.status==='agreed'&&!clean(o.agreementSource))add('blocked','Learning agreement not evidenced',o.id+': keep as a proposal.',cite(o));else add('open',o.status==='proposed'?'Learning proposal':'Supplied learning agreement',o.id+': '+o.activity+'; support: '+o.support+'. Review outcomes and actual agreement separately.',cite(o));}break;
    }
    case 'recruitment-coordination':{
      try{new Intl.DateTimeFormat('en',{timeZone:config.timezone}).format();}catch{add('blocked','Timezone invalid','Supply a valid IANA timezone.');break;}
      const scope=r=>{if(r.requisitionId!==config.requisitionId){add('blocked','Requisition mismatch',r.id+': excluded from this requisition.',cite(r));return false;}return true;};
      const interviews=rows('interviews').filter(scope).filter(r=>r.status!=='cancelled'),valid=[];
      for(const r of interviews){const s=instant(r.startsAt),e=instant(r.endsAt);if(s===null||e===null||s>=e||!clean(r.interviewer)||!clean(r.candidateId)){add('blocked','Interview interval or identity invalid',r.id+': explicit UTC offsets, end after start and participant IDs are required.',cite(r));continue;}valid.push(r);
        if(r.status==='confirmed'&&!clean(r.confirmationSource))add('blocked','Confirmation not evidenced',r.id+': retain as an unconfirmed arrangement.',cite(r));
        if(r.status==='proposed')add('open','Proposed interview',r.id+': confirm availability before communicating.',cite(r));}
      for(let i=0;i<valid.length;i++)for(let j=i+1;j<valid.length;j++){const a=valid[i],b=valid[j];if((a.interviewer===b.interviewer||a.candidateId===b.candidateId)&&instant(a.startsAt)<instant(b.endsAt)&&instant(b.startsAt)<instant(a.endsAt))add('open','Interview overlap',a.id+' / '+b.id+': shared participant and overlapping time. No candidate preference implied.',[...cite(a),src(b)]);}
      for(const r of rows('records').filter(scope)){if(r.status==='missing'||!clean(r.evidence))add('open','Administrative record unresolved',r.id+' · '+r.candidateId+': '+r.record+'. Received does not mean reviewed.',cite(r));else add('info','Supplied administrative record',r.id+': '+r.status+'; evidence '+r.evidence+'. No suitability assessment.',cite(r));}break;
    }
    case 'hr-policy-navigator':{
      const passages=rows('passages'),current=[];
      for(const p of passages){const from=day(p.effectiveFrom),to=clean(p.effectiveTo)?day(p.effectiveTo):Infinity;
        if(p.policyId!==config.policyId){add('blocked','Policy identity mismatch',p.id+': excluded.',cite(p));continue;}
        if(p.approval!=='approved'||p.version!==config.rulesVersion||from===null||to===null||from>asOf||to<asOf||from>to){add('open','Policy passage not current for this scope',p.id+': draft, superseded, wrong version or ineffective date; no substantive answer from this passage.',cite(p));continue;}
        if(!clean(p.text)||!clean(p.scope)||!clean(p.source)||!clean(p.locator)){add('blocked','Policy text or citation missing',p.id+': obtain the original approved passage.',cite(p));continue;}
        current.push(p);add('info','Approved-version passage supplied',p.id+' · '+p.topic+' · Scope: '+p.scope+' · Passage: '+p.text+' Applicability and relevance to the question require HR review.',cite(p));
      }
      if(!current.length)add('blocked','No usable approved passage','Do not invent an answer or infer permission. Ask HR for the current relevant policy.');
      const groups=new Map();for(const p of current){const k=norm(p.topic)+'|'+norm(p.scope);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}for(const ps of groups.values())if(new Set(ps.map(p=>norm(p.text))).size>1)add('open','Potentially conflicting passages','Preserve all passages; HR must resolve their relationship. Do not select one silently.',ps.map(src));
      add('open','Applicability and question remain for HR',config.question+' — this app displays supplied passages; it does not search documents, interpret law or determine entitlement.');break;
    }
    case 'people-records-check':{
      const ids=new Set(config.employeeIds.split(',').map(clean).filter(Boolean)),fields=new Set(config.requiredFields.split(',').map(clean).filter(Boolean)),records=rows('records'),groups=new Map();
      for(const r of records){if(!ids.has(r.employeeId)){add('blocked','Employee outside approved list',r.id+': quarantined; no identity match inferred.',cite(r));continue;}
        if(!fields.has(r.field)){add('open','Field outside necessary checklist',r.id+': minimise data; excluded from completeness checks.',cite(r));continue;}
        const date=day(r.effectiveDate);if(date===null||date>asOf||!clean(r.version)){add('open','Record date or version unresolved',r.id+': not used as current evidence.',cite(r));continue;}
        const k=r.employeeId+'|'+r.field;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
      for(const id of ids)for(const field of fields){const rs=groups.get(id+'|'+field)||[],nonempty=rs.filter(r=>clean(r.value)&&clean(r.source)&&clean(r.locator));if(!nonempty.length)add('open','Required value missing',id+' · '+field+': obtain a dated cited value.',rs.map(src));
        else if(new Set(nonempty.map(r=>r.value)).size>1)add('open','Conflicting staff values',id+' · '+field+': '+nonempty.map(r=>r.value+' ('+r.effectiveDate+', '+r.version+')').join(' / ')+'. May reflect a change over time; steward resolves.',nonempty.map(src));
        else add('info','Supplied value recorded',id+' · '+field+': '+nonempty[0].value+'. Not authenticity or legal compliance.',nonempty.map(src));}break;
    }
    case 'payroll-change-pack':{
      if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(config.payrollPeriod)||day(config.cutoff)===null||!currency(config.currency)){add('blocked','Payroll period rules invalid','Supply YYYY-MM period, valid cutoff and supported currency.');break;}
      const changes=rows('changes'),refs=new Map();for(const r of changes){if(!refs.has(r.changeRef))refs.set(r.changeRef,[]);refs.get(r.changeRef).push(r);}
      if(!changes.length)add('open','No change requests','Obtain authorised request records and original approvals.');
      for(const r of changes){const reasons=[];
        if(!clean(r.employeeId)||!clean(r.changeRef))reasons.push('missing exact employee or change reference');
        if(refs.get(r.changeRef).length>1)reasons.push('duplicate change reference');
        if(r.period!==config.payrollPeriod)reasons.push('different payroll period');
        if(day(r.effectiveDate)===null||day(r.effectiveDate)>day(config.cutoff))reasons.push('effective date invalid or after cutoff; administrator must decide treatment');
        if(!/^-?\d{1,10}(?:\.\d{1,2})?$/.test(r.amount)||r.currency!==config.currency)reasons.push('amount precision or currency unresolved');
        if(!approval(r,r.approval,r.approvalSource,r.approver)||!clean(r.approver))reasons.push('current explicit approval/approver missing');
        if(!clean(r.currentVersion)||r.evidenceVersion!==r.currentVersion)reasons.push('approval evidence version is stale or missing');
        if(!clean(r.source)||!clean(r.locator))reasons.push('supporting source citation missing');
        add(reasons.length?'blocked':'info',reasons.length?'Payroll change blocked':'Candidate for payroll administrator review',r.id+': '+(reasons.join('; ')||r.amount+' '+r.currency+' · '+r.kind+'; verify original authority, effective-period treatment and supporting evidence. No payroll write or payment.'),cite(r),r.id);
      }break;
    }
    default:throw Error('Unsupported application.');
  }
  return {appId:model.id,appVersion:VERSION,inputFingerprint:fingerprint({config,data}),inputSignature:stable({config,data}),findings,open:findings.filter(f=>f.level!=='info').length,summary:model.outcome,boundary:model.boundary};
}
export function run(model,state,at=new Date().toISOString()){
  if(state.appId!==model.id)throw Error('Workspace belongs to another application.');
  const result=analyse(model,state.config,state.data),previous=state.lastResult?.inputFingerprint||state.history.at(-1)?.inputFingerprint,same=previous===result.inputFingerprint;
  const next=structuredClone(state);next.lastResult={...result,at};if(!same){next.revision++;next.decisions={};next.history=[...next.history,{at,revision:next.revision,inputFingerprint:result.inputFingerprint,open:result.open}].slice(-50);}return next;
}
export function review(model,state,reviewer,note,at=new Date().toISOString()){
  if(!clean(reviewer)||!clean(note))throw Error('Enter the human reviewer and a decision note.');
  const result=analyse(model,state.config,state.data);
  if(!state.lastResult||state.lastResult.inputSignature!==result.inputSignature)throw Error('Inputs changed: rerun the checks before recording review.');
  const next=structuredClone(state);next.decisions={reviewer:clean(reviewer),note:clean(note),at,inputFingerprint:result.inputFingerprint,inputSignature:result.inputSignature,kind:'review-recorded',open:result.open};return next;
}
export function restore(model,text){
  if(typeof text!=='string'||text.length>LIMITS.characters)throw Error('Snapshot exceeds the input limit.');
  const s=JSON.parse(text);if(!s||s.schema!=='tfi-people-hr-workspace'||s.schemaVersion!==1||s.appId!==model.id||!([VERSION,'0.1.0'].includes(s.appVersion))||!Number.isInteger(s.revision)||s.revision<0||!Array.isArray(s.history))throw Error('Invalid or incompatible workspace. Keep the existing safe snapshot.');
  validateData(model,s.config,s.data);const next=newState(model);next.revision=s.revision;next.config=structuredClone(s.config);next.data=structuredClone(s.data);next.history=s.history.slice(-50);next.decisions={};next.lastResult=null;return next; // Imported decisions are not authenticated; require fresh review.
}
export function handoff(model,state){
  const current=analyse(model,state.config,state.data),fresh=state.lastResult?.inputSignature===current.inputSignature,reviewed=fresh&&state.decisions?.inputSignature===current.inputSignature;
  const body=['# '+model.name,'Case / portfolio: '+state.config.caseId,'Scope: supplied structured records only.','Version: '+VERSION+' · revision '+state.revision,'Status: '+(!fresh?'CHECKS STALE — rerun required':reviewed?'HUMAN REVIEW RECORDED — unresolved work remains visible':'AWAITING HUMAN REVIEW'),model.boundary,'',...current.findings.map(f=>'['+f.level.toUpperCase()+'] '+f.title+' — '+f.detail+'\nSources: '+(f.sources.join(' | ')||'not supplied'))];
  if(reviewed)body.push('\nReviewer assertion: '+state.decisions.reviewer+' · '+state.decisions.at,'Decision note: '+state.decisions.note,'This record does not authenticate employment approval.');
  body.push('\nNext: retain the private snapshot, resolve open findings with the owner, and supply actual source documents for HR review. No external operation was performed.');return body.join('\n\n');
}
