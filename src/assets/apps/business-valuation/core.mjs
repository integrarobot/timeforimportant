// Original software: MIT. Embedded synthetic scenarios only; no legal or investment decision.
import {VERSION,LABEL,FIXTURE,CONTEXT,PARAMETERS,SOURCES} from './fixtures.mjs';
export {VERSION,LABEL,FIXTURE,CONTEXT,PARAMETERS,SOURCES};
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=message=>{throw new Error(message)};
export const cents=x=>Math.round(x*100);
function amount(x,name){
 if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>1e9||Math.abs(x*100-Math.round(x*100))>1e-5)fail('Missing/invalid EUR amount: '+name);
 return cents(x);
}
function checkAssumptions(a){
 if(!a||Object.keys(a).sort().join()!==Object.keys(PARAMETERS).sort().join())fail('Unknown assumption keys or units');
 for(const [key,p]of Object.entries(PARAMETERS)){
  if(['debtPrincipal','debtRate','debtYears','extraStressNwc'].includes(key))continue;
  const v=a[key];if(typeof v!=='number'||!Number.isFinite(v)||v<p.min||v>p.max)fail('Missing or unsupported assumption: '+key);
  if(p.unit.startsWith('EUR'))amount(v,key);
  if(p.unit==='years'&&!Number.isInteger(v))fail('Whole payment years required');
 }
}
export function earningsBridge(a){
 const p=FIXTURE.pnl_fixture,c=FIXTURE.cashflow_fixture;
 // Integer cents for operating input bridge. Unknown owner pay is never zero-filled.
 const reported=amount(p.revenue_net_of_indirect_tax,'sales')-['cost_of_goods','paid_payroll','reported_rent','other_ordinary_operating_expenses','documented_synthetic_nonrecurring_expense'].reduce((sum,k)=>sum+amount(p[k],k),0);
 const owner=amount(a.ownerReplacementCost,'ownerReplacementCost');
 const rentAdjustment=amount(a.annualRent,'annualRent')-amount(p.reported_rent,'reportedRent');
 const normalized=reported+amount(p.documented_synthetic_nonrecurring_expense,'oneOff')+amount(p.included_owner_compensation,'includedOwnerPay')-owner-rentAdjustment;
 const ebit=normalized-amount(c.depreciation_amortisation,'D&A');
 if(ebit<0)fail('Negative EBIT needs a separately reviewed tax/loss profile; no automatic tax benefit');
 const cashTax=Math.round(ebit*c.economic_cash_tax_rate);
 const fcff=normalized-cashTax-amount(a.capex,'capex')-amount(a.deltaNwc,'deltaNwc');
 if(fcff<=0)fail('Nonpositive FCFF needs a separately reviewed operating/terminal case');
 return {reported:reported/100,oneOff:p.documented_synthetic_nonrecurring_expense,includedOwnerPay:p.included_owner_compensation,ownerReplacement:owner/100,rentAdjustment:rentAdjustment/100,normalized:normalized/100,da:c.depreciation_amortisation,ebit:ebit/100,cashTax:cashTax/100,capex:a.capex,deltaNwc:a.deltaNwc,fcff:fcff/100};
}
export function discountedCashFlow(fcff,years,growth,rate,terminalGrowth){
 if(![fcff,growth,rate,terminalGrowth].every(x=>typeof x==='number'&&Number.isFinite(x))||fcff<=0||!Number.isInteger(years)||years<1||years>30||rate<=0||growth<=-1||terminalGrowth<=-1)fail('Unsupported DCF inputs');
 if(rate<=terminalGrowth)fail('Terminal growth must be below the enterprise discount rate (r > g)');
 const flows=Array.from({length:years},(_,i)=>{const year=i+1,cash=fcff*(1+growth)**i;return {year,fcff:cash,pv:cash/(1+rate)**year}});
 const pvExplicit=flows.reduce((s,f)=>s+f.pv,0);
 const terminal=flows.at(-1).fcff*(1+terminalGrowth)/(rate-terminalGrowth);
 const pvTerminal=terminal/(1+rate)**years,ev=pvExplicit+pvTerminal;
 if(![pvExplicit,pvTerminal,ev].every(Number.isFinite))fail('Non-finite DCF result');
 return {flows,pvExplicit,pvTerminal,ev,terminalShare:pvTerminal/ev,rate,terminalGrowth,growth,convention:'year-end; unrounded PV totals; EUR'};
}
export function debtService(principal,rate,years){
 amount(principal,'debtPrincipal');if(!Number.isFinite(rate)||rate<0||rate>.5||!Number.isInteger(years)||years<1||years>30)fail('Unsupported fictional debt terms');
 return rate===0?principal/years:principal*rate/(1-(1+rate)**(-years));
}
export function calculate(a){
 checkAssumptions(a);const bridge=earningsBridge(a),c=FIXTURE.cashflow_fixture;
 const dcf=discountedCashFlow(bridge.fcff,c.forecast_years,a.fcffGrowth,a.discountRate,a.terminalGrowth);
 const baseCfads=FIXTURE.financing_test_only.base_cfads;
 let financing;
 try{
  for(const key of ['debtPrincipal','debtRate','debtYears','extraStressNwc']){const v=a[key],p=PARAMETERS[key];if(typeof v!=='number'||!Number.isFinite(v)||v<p.min||v>p.max)fail('Missing/unsupported financing term: '+key);}
  amount(a.extraStressNwc,'extraStressNwc');const annualPayment=debtService(a.debtPrincipal,a.debtRate,a.debtYears),stressCfads=baseCfads-a.extraStressNwc;
  financing={status:'hypothetical-only',annualPayment,baseCfads,stressCfads,baseDscr:annualPayment?baseCfads/annualPayment:null,stressDscr:annualPayment?stressCfads/annualPayment:null,normalizedEbitdaUnchanged:FIXTURE.financing_test_only.stress_normalized_ebitda_unchanged,note:'Separate stipulated CFADS stress. Variant operating inputs do not rewrite financing CFADS; debt service is never subtracted in FCFF. No affordability or lender conclusion.'};
 }catch(e){financing={status:'insufficient-evidence',annualPayment:null,baseCfads,stressCfads:null,baseDscr:null,stressDscr:null,note:e.message+' — no financing metrics; operating DCF remains separate.'};}
 const sensitivity=FIXTURE.sensitivity_inputs.discount_rates.flatMap(rate=>FIXTURE.sensitivity_inputs.terminal_growth_rates.map(g=>({rate,g,ev:discountedCashFlow(bridge.fcff,c.forecast_years,a.fcffGrowth,rate,g).ev})));
 return {bridge,dcf,financing,sensitivity,marketComparables:null,ventureCapital:null,equityValue:null,marketPrice:null,transactionReady:false};
}
function event(s,type,detail){s.sequence++;s.audit.push({sequence:s.sequence,type,detail});}
function invalidateReview(s,reason){if(s.review.status==='reviewed')event(s,'review-reopened',{prior:clone(s.review),reason});s.review={status:'pending',reviewer:null,note:'',fingerprint:null};}
export function createCase(){
 const s={schema:1,version:VERSION,fixtureId:FIXTURE.fixture_id,sourceRevision:1,context:Object.fromEntries(Object.keys(CONTEXT).map(k=>[k,''])),sourcesConfirmed:false,assumptions:Object.fromEntries(Object.entries(PARAMETERS).map(([k,p])=>[k,p.value])),review:{status:'pending',reviewer:null,note:'',fingerprint:null},sequence:0,audit:[],conflict:null};
 event(s,'created',{label:LABEL,fixtureId:FIXTURE.fixture_id,asOf:FIXTURE.as_of,currency:'EUR',purpose:FIXTURE.basis});return s;
}
export function scopeIssues(s){
 const out=Object.entries(CONTEXT).filter(([k,v])=>s.context[k]!==v).map(([k])=>'Confirm exact supported '+k+'; no other profile is implemented.');
 if(!s.sourcesConfirmed)out.push('Inspect and confirm the active fictional source revision.');
 if(s.conflict)out.push('Stale source blocked; retain current revision with a source-review note.');return out;
}
export function setContext(state,key,value){
 if(!(key in CONTEXT)||typeof value!=='string'||value.length>240)fail('Unknown context/units');const s=clone(state);if(s.context[key]===value)return s;
 s.context[key]=value;s.sourcesConfirmed=false;invalidateReview(s,'Scope/currency/date/purpose changed');event(s,'context-changed',{key,value});return s;
}
export function confirmSources(state,value){if(typeof value!=='boolean')fail('Explicit source inspection required');const s=clone(state);s.sourcesConfirmed=value;invalidateReview(s,'Source inspection changed');event(s,'sources-inspected',{revision:s.sourceRevision,value});return s;}
export function setAssumption(state,key,value){
 if(!(key in PARAMETERS)||!(value===null||typeof value==='number'&&Number.isFinite(value)))fail('Unsupported assumption key/value');
 const s=clone(state);if(s.assumptions[key]===value)return s;const prior=s.assumptions[key];s.assumptions[key]=value;invalidateReview(s,'Illustrative assumption changed');
 event(s,'scenario-assumption-proposed',{key,prior,value,unit:PARAMETERS[key].unit,sourceRevision:s.sourceRevision,basis:'illustrative variant; original fixture and reported sources preserved'});return s;
}
export function evaluate(s){
 const issues=scopeIssues(s);let result=null,error=null;try{result=calculate(s.assumptions);}catch(e){error=e.message;}
 return {status:issues.length||error?'blocked':'synthetic-scenario-only',issues,error,result:issues.length?null:result,transactionReady:false,eligibility:'unknown — professional evidence pending',transferAuthorization:'unknown — professional evidence pending',price:'not supplied; no margin-of-safety or purchase ceiling',equity:'unresolved asset/share scope and bridge; seller debt not automatically deducted',comps:'insufficient evidence — no verified transactions',vc:'not applicable to this fictional mature pharmacy; no scalable-venture/rights/exit evidence'};
}
function fingerprint(s){return JSON.stringify([s.fixtureId,s.sourceRevision,s.context,s.assumptions]);}
export function recordReview(state,reviewer,note){
 const out=evaluate(state);if(out.status!=='synthetic-scenario-only'||reviewer!=='Alex Analyst (fictional)'||typeof note!=='string'||!note.trim()||note.length>1000)fail('Supported source scope, valid calculation and fictional analyst note required');
 const s=clone(state);s.review={status:'reviewed',reviewer,note,fingerprint:fingerprint(s)};event(s,'human-arithmetic-review',{record:clone(s.review),limits:'Not professional acceptance, eligibility, authorization or an investment decision'});return s;
}
export function claimReadiness(){fail('No acquisition readiness established: pharmacist eligibility and prior transmission authorization require separate professional evidence. A fund or positive scenario cannot bypass either gate.');}
export function applyRevision(state,packet){
 if(!packet||Object.keys(packet).sort().join()!=='fixtureId,revision'||packet.fixtureId!==FIXTURE.fixture_id||![1,2].includes(packet.revision))fail('Only known revisions of this synthetic fixture are supported');
 const s=clone(state);if(packet.revision===s.sourceRevision||packet.revision===s.conflict?.revision)return s;
 if(packet.revision<s.sourceRevision){invalidateReview(s,'Stale source requires review');s.conflict=clone(packet);event(s,'stale-source-blocked',packet);return s;}
 invalidateReview(s,'Synthetic rent source revision');s.sourceRevision=2;s.sourcesConfirmed=false;const prior=s.assumptions.annualRent;s.assumptions.annualRent=27000;
 event(s,'source-revision-applied',{revision:2,source:'RENT-V2',priorRent:prior,scenarioRent:27000,originalReportedRent:FIXTURE.pnl_fixture.reported_rent});return s;
}
export function resolveStale(state,reviewer,note){if(!state.conflict||reviewer!=='Alex Analyst (fictional)'||!note?.trim())fail('Named fictional source reviewer and reason required');const s=clone(state);event(s,'stale-source-resolved',{prior:s.conflict,retained:s.sourceRevision,reviewer,note});s.conflict=null;s.sourcesConfirmed=false;invalidateReview(s,'Source resolution');return s;}
export const storageKey='tfi-business-valuation-0.1.0-synthetic';
export function restoreSnapshot(value){
 if(typeof value==='string'&&value.length>2e6)fail('Checkpoint too large');const s=typeof value==='string'?JSON.parse(value):clone(value);
 const expected=['schema','version','fixtureId','sourceRevision','context','sourcesConfirmed','assumptions','review','sequence','audit','conflict'];
 if(!s||Object.keys(s).sort().join()!==expected.sort().join()||s.schema!==1||s.version!==VERSION||s.fixtureId!==FIXTURE.fixture_id||![1,2].includes(s.sourceRevision)||typeof s.sourcesConfirmed!=='boolean'||Object.keys(s.context||{}).sort().join()!==Object.keys(CONTEXT).sort().join()||Object.values(s.context).some(v=>typeof v!=='string'||v.length>240)||Object.keys(s.assumptions||{}).sort().join()!==Object.keys(PARAMETERS).sort().join()||Object.values(s.assumptions).some(v=>v!==null&&(typeof v!=='number'||!Number.isFinite(v)))||!Number.isInteger(s.sequence)||s.sequence<1||!Array.isArray(s.audit)||s.audit.length!==s.sequence||s.audit.some((a,i)=>a.sequence!==i+1||typeof a.type!=='string'))fail('Wrong fixture, schema, currency context or corrupt checkpoint');
 if(!s.review||Object.keys(s.review).sort().join()!=='fingerprint,note,reviewer,status'||!['pending','reviewed'].includes(s.review.status)||typeof s.review.note!=='string'||s.review.note.length>1000)fail('Invalid review record');
 if(s.review.status==='reviewed'&&(s.review.reviewer!=='Alex Analyst (fictional)'||!s.review.note.trim()||s.review.fingerprint!==fingerprint(s)||evaluate(s).status!=='synthetic-scenario-only'))fail('Stale/unsupported review cannot recover as reviewed');
 if(s.conflict&&(Object.keys(s.conflict).sort().join()!=='fixtureId,revision'||s.conflict.fixtureId!==s.fixtureId||s.conflict.revision!==1||s.sourceRevision!==2))fail('Invalid source conflict');return s;
}
export function saveCheckpoint(storage,s,expected){const prior=storage.getItem(storageKey);if(prior!==expected)fail('Changed saved checkpoint: reopen before saving');restoreSnapshot(s);const raw=JSON.stringify(s);storage.setItem(storageKey,raw);if(storage.getItem(storageKey)!==raw)fail('Save readback failed');return raw;}
const cell=value=>{let s=String(value??'');if(/^[\s\u0000-\u0020]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
const csv=lines=>'\ufeff'+lines.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
export function exportScenario(s,exportedAt){
 if(typeof exportedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T.*Z$/.test(exportedAt))fail('Explicit export timestamp required');const out=evaluate(s),r=out.result;
 const common=[LABEL,s.fixtureId,VERSION,s.sourceRevision,FIXTURE.as_of,'EUR',CONTEXT.purpose,JSON.stringify(s.context),exportedAt,out.status,'false','unknown','unknown',s.review.status,s.review.reviewer,s.review.note];
 const records=[['normalized_ebitda',r?.bridge.normalized,'PNL','illustrative calculated'],['year1_unlevered_fcff',r?.bridge.fcff,'CASH','illustrative calculated'],['conditional_operating_ev',r?.dcf.ev,'CASH','illustrative scenario; not market price'],['pv_explicit',r?.dcf.pvExplicit,'CASH','unrounded PV; final cents only'],['pv_terminal',r?.dcf.pvTerminal,'CASH','unrounded PV; final cents only'],['terminal_share',r?.dcf.terminalShare,'CASH','ratio; not EUR'],['annual_debt_service',r?.financing.annualPayment,'FINANCE','hypothetical financing only'],['base_dscr',r?.financing.baseDscr,'FINANCE','ratio; separate stipulated CFADS'],['stress_dscr',r?.financing.stressDscr,'FINANCE','ratio; one-period NWC stress'],['market_price','NOT ESTABLISHED','SCOPE','no actual offer or transaction'],['equity_value','NOT ESTABLISHED','SCOPE','asset deal: no automatic EV minus seller debt'],['market_comparables','INSUFFICIENT EVIDENCE','SCOPE','no market multiple'],['venture_capital','NOT APPLICABLE','FUND','no VC exit/value output']];
 for(const [key,v]of Object.entries(s.assumptions))records.push(['assumption:'+key,v,sourceFor(s,key),'illustrative variant; unit '+PARAMETERS[key].unit]);
 return csv([['synthetic_label','fixture_id','sample_version','source_revision','valuation_date','currency','purpose','selected_scope','exported_at_utc','scenario_status','transaction_ready','eligibility','transfer_authorization','factual_review','reviewer','review_note','metric','value','basis','source_title','source_locator','source_version','source_date','checked_at','source_link'],...records.map(([metric,value,id,basis])=>{const src=SOURCES.find(x=>x.id===id);return [...common,metric,typeof value==='number'?(['terminal_share','base_dscr','stress_dscr'].includes(metric)?value.toFixed(8):metric.startsWith('assumption:')?value:value.toFixed(2)):value??'UNRESOLVED',basis,src.title,src.locator,src.version,src.date,src.checkedAt,'https://timeforimportant.com/assets/apps/business-valuation/sources.html#'+id]})]);
}
export function sourceFor(s,key){return key==='annualRent'&&s.sourceRevision===2?'RENT-V2':PARAMETERS[key].source;}
export function exportAudit(s,exportedAt){return csv([['synthetic_label','fixture_id','as_of','currency','purpose','exported_at_utc','sequence','event','details'],...s.audit.map(a=>[LABEL,s.fixtureId,FIXTURE.as_of,'EUR',CONTEXT.purpose,exportedAt,a.sequence,a.type,JSON.stringify(a.detail)])]);}
