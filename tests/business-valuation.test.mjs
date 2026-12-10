import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as C from '../src/assets/apps/business-valuation/core.mjs';
const benchmark=JSON.parse(readFileSync(new URL('../prototypes/business-valuation-scenarios/validation/zocodover-pharmacy-synthetic-fixture.json',import.meta.url)));
const analyst='Alex Analyst (fictional)';
function configured(){let s=C.createCase();for(const [k,v]of Object.entries(C.CONTEXT))s=C.setContext(s,k,v);return C.confirmSources(s,true);}
const baseline=()=>C.calculate(C.createCase().assumptions);
test('Independent supplied Decimal harness passes; JS final cents match its financial bridge and DCF',()=>{
 const child=spawnSync('python3',[fileURLToPath(new URL('../prototypes/business-valuation-scenarios/validation/check-fixture.py',import.meta.url))],{encoding:'utf8'});assert.equal(child.status,0,child.stderr);assert.ok(child.stdout.includes('PASS: independent decimal'));
 const r=baseline(),e=benchmark.expected;assert.deepEqual([r.bridge.reported,r.bridge.normalized,r.bridge.cashTax,r.bridge.fcff],[e.reported_ebitda,e.normalized_ebitda,e.hypothetical_operating_cash_taxes,e.year1_fcff]);assert.deepEqual([r.dcf.pvExplicit,r.dcf.pvTerminal,r.dcf.ev].map(C.cents),[17555200,26505568,44060769]);assert.ok(Math.abs(r.dcf.terminalShare-e.terminal_share)<1e-8);
});
test('Year-one FCFF is not grown twice; year-end terminal share and sensitivity match independent nine-case cents',()=>{
 const r=baseline();assert.equal(r.dcf.flows[0].fcff,47000);assert.equal(r.dcf.flows[1].fcff,47940);assert.equal(r.dcf.flows.length,5);assert.deepEqual(r.sensitivity.map(x=>C.cents(x.ev)),[50063040,53923911,58750000,41611409,44060769,47000000,33170507,34555629,36153846]);assert.ok(r.dcf.terminalShare>.6);assert.ok(r.dcf.terminalShare<.61);
});
test('r <= terminal g, non-finite, negative FCFF and unsupported timing fail without a value',()=>{
 for(const [r,g]of [[.01,.01],[.01,.02]])assert.throws(()=>C.discountedCashFlow(47000,5,.02,r,g));assert.throws(()=>C.discountedCashFlow(-1,5,.02,.12,.01));assert.throws(()=>C.discountedCashFlow(47000,5.5,.02,.12,.01));assert.throws(()=>C.discountedCashFlow(Infinity,5,.02,.12,.01));let s=configured();s=C.setAssumption(s,'discountRate',.01);assert.equal(C.evaluate(s).status,'blocked');assert.equal(C.evaluate(s).result,null);
});
test('Missing owner pay/operating inputs are not zero; unsupported loss/tax benefit profile stops',()=>{
 for(const key of ['ownerReplacementCost','annualRent','capex','deltaNwc']){const s=C.setAssumption(configured(),key,null);assert.equal(C.evaluate(s).result,null);assert.equal(C.evaluate(s).status,'blocked');}assert.throws(()=>C.calculate({...C.createCase().assumptions,ownerReplacementCost:500000}));assert.throws(()=>C.setAssumption(configured(),'propertyPremium',10000));assert.throws(()=>C.setAssumption(configured(),'debtPrincipal','200000'));
});
test('Debt service and DSCR match independent benchmark, using unrounded payment',()=>{
 const f=baseline().financing,e=benchmark.expected;assert.equal(C.cents(f.annualPayment),3582700);assert.ok(Math.abs(f.baseDscr-e.base_dscr)<1e-8);assert.ok(Math.abs(f.stressDscr-e.downside_dscr)<1e-8);assert.equal(f.normalizedEbitdaUnchanged,81000);assert.equal(f.stressCfads,25000);assert.equal(C.debtService(70000,0,7),10000);
});
test('Buyer debt and one-period financing NWC stress never overwrite unlevered FCFF or operating EV',()=>{
 const a=C.createCase().assumptions,b=baseline();for(const variant of [{debtPrincipal:400000},{debtRate:.2},{debtYears:3},{extraStressNwc:40000}]){const r=C.calculate({...a,...variant});assert.deepEqual(r.bridge,b.bridge);assert.deepEqual(r.dcf,b.dcf);}const r=C.calculate({...a,ownerReplacementCost:46000});assert.equal(r.financing.baseCfads,47000);assert.notEqual(r.bridge.fcff,47000);
});
test('Missing financing terms produce no debt metrics and preserve a supported operating calculation',()=>{
 for(const key of ['debtPrincipal','debtRate','debtYears','extraStressNwc']){const r=C.calculate({...C.createCase().assumptions,[key]:null});assert.equal(r.financing.status,'insufficient-evidence');assert.equal(r.financing.annualPayment,null);assert.equal(r.financing.baseDscr,null);assert.equal(C.cents(r.dcf.ev),44060769);}const f=C.calculate({...C.createCase().assumptions,debtPrincipal:0}).financing;assert.equal(f.baseDscr,null);
});
test('No average, VC result, fabricated market multiple, equity bridge, price or readiness is produced',()=>{
 const r=baseline();assert.equal(r.marketComparables,null);assert.equal(r.ventureCapital,null);assert.equal(r.marketPrice,null);assert.equal(r.equityValue,null);assert.equal(r.transactionReady,false);assert.equal('averageValue'in r,false);assert.equal('optional_arithmetic_unit_tests'in C.FIXTURE,false);
});
test('Operating-asset perimeter excludes premises and extra stock; seller debt cannot be injected into EV',()=>{
 const d=C.FIXTURE.deal_context;assert.equal(d.premises_included,false);assert.equal(d.rent_in_operating_costs,true);assert.ok(d.stock_scope.includes('included'));for(const key of ['sellerDebt','surplusCash','stockPremium','leaseValue','authorizationPremium'])assert.throws(()=>C.setAssumption(configured(),key,10000));assert.equal(C.cents(baseline().dcf.ev),44060769);
});
test('Positive scenario and arithmetic review cannot bypass either professional gate or a fund vehicle claim',()=>{
 let s=C.recordReview(configured(),analyst,'Checked synthetic arithmetic only');const o=C.evaluate(s);assert.ok(o.result.dcf.ev>0);assert.equal(o.transactionReady,false);assert.ok(o.eligibility.includes('unknown'));assert.ok(o.transferAuthorization.includes('unknown'));assert.throws(()=>C.claimReadiness(s,{fund:true,eligible:true,authorized:true}));const bad={...s,transactionReady:true};assert.throws(()=>C.restoreSnapshot(bad));
});
test('Explicit country/region/authority/version/date/currency/purpose/asset scope all required; no silent unit change',()=>{
 assert.equal(C.evaluate(C.createCase()).result,null);for(const key of Object.keys(C.CONTEXT)){const s=C.setContext(configured(),key,'Other / unsupported');assert.equal(C.evaluate(s).status,'blocked');assert.equal(C.evaluate(s).result,null);assert.throws(()=>C.recordReview(s,analyst,'Clear'));}assert.throws(()=>C.setContext(configured(),'scale','thousands'));
});
test('Prospective assumption preserves original financial records and reopens human arithmetic review',()=>{
 const before=JSON.stringify(C.FIXTURE);let s=C.recordReview(configured(),analyst,'Original arithmetic checked');s=C.setAssumption(s,'ownerReplacementCost',50000);assert.equal(s.review.status,'pending');assert.ok(s.audit.some(a=>a.type==='review-reopened'&&a.detail.prior.status==='reviewed'));assert.equal(JSON.stringify(C.FIXTURE),before);assert.equal(C.FIXTURE.pnl_fixture.owner_replacement_cost,45000);assert.deepEqual(C.setAssumption(s,'ownerReplacementCost',50000),s);
});
test('Known changed source changes prospective rent only; original accounts/unaffected assumptions survive',()=>{
 let s=C.recordReview(configured(),analyst,'Original reviewed');const a={...s.assumptions};s=C.applyRevision(s,{fixtureId:s.fixtureId,revision:2});assert.equal(s.review.status,'pending');assert.equal(s.sourcesConfirmed,false);assert.equal(s.assumptions.annualRent,27000);for(const key of Object.keys(a))if(key!=='annualRent')assert.equal(s.assumptions[key],a[key]);assert.equal(C.FIXTURE.pnl_fixture.reported_rent,18000);assert.equal(C.sourceFor(s,'annualRent'),'RENT-V2');assert.deepEqual(C.applyRevision(s,{fixtureId:s.fixtureId,revision:2}),s);
});
test('Stale and foreign source packets never overwrite current data or preserve stale approval',()=>{
 let s=C.applyRevision(configured(),{fixtureId:C.FIXTURE.fixture_id,revision:2});s=C.confirmSources(s,true);s=C.recordReview(s,analyst,'Revision2 checked');s=C.applyRevision(s,{fixtureId:s.fixtureId,revision:1});assert.equal(s.sourceRevision,2);assert.equal(s.review.status,'pending');assert.equal(C.evaluate(s).result,null);assert.deepEqual(C.restoreSnapshot(s),s);assert.deepEqual(C.applyRevision(s,{fixtureId:s.fixtureId,revision:1}),s);assert.throws(()=>C.applyRevision(s,{fixtureId:'REAL-PHARMACY',revision:2}));assert.throws(()=>C.resolveStale(s,analyst,''));s=C.resolveStale(s,analyst,'Keep current fixture; older assumption rejected');assert.equal(s.assumptions.annualRent,27000);assert.equal(s.sourcesConfirmed,false);
});
test('Saved sample readback, concurrent writer and unavailable store stop without silent replacement',()=>{
 const s=configured(),data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};const raw=C.saveCheckpoint(storage,s,null);assert.deepEqual(C.restoreSnapshot(raw),s);assert.throws(()=>C.saveCheckpoint(storage,s,null));assert.throws(()=>C.saveCheckpoint({...storage,setItem(){throw Error('quota')}},s,raw));assert.equal(storage.getItem(C.storageKey),raw);assert.throws(()=>C.saveCheckpoint({...storage,getItem(){throw Error('denied')}},s,raw));
});
test('Corrupt, cross-fixture, extra claims or mismatched reviewed fingerprints cannot recover as approved',()=>{
 const s=C.recordReview(configured(),analyst,'Checked');for(const edit of [x=>x.schema=9,x=>x.fixtureId='another',x=>x.currency='USD',x=>x.audit.pop(),x=>x.assumptions.units='thousands',x=>x.assumptions.ownerReplacementCost=0,x=>x.review.status='professional-approved',x=>x.context.currency='USD']){const b=structuredClone(s);edit(b);assert.throws(()=>C.restoreSnapshot(b));}assert.throws(()=>C.restoreSnapshot('{'));
});
test('Scenario and audit CSV preserve fictitious labels, sources, units/date/purpose, pending gates and neutralise formulas',()=>{
 const time='2026-12-10T12:00:00.000Z';for(const note of ['=SUM(1,1)','  +command','\t@command','-formula']){const s=C.recordReview(configured(),analyst,note),csv=C.exportScenario(s,time);assert.ok(csv.includes("'"+note));for(const word of ['FICTITIOUS EDUCATIONAL SAMPLE','valuation_date','currency','purpose','source_locator','source_version','exported_at_utc','false','unknown','440607.69','NOT ESTABLISHED','INSUFFICIENT EVIDENCE','NOT APPLICABLE'])assert.ok(csv.includes(word),word);assert.ok(C.exportAudit(s,time).includes(C.LABEL));}assert.throws(()=>C.exportScenario(configured(),''));
});
test('Blocked CSV exports unresolved output, never a cached earlier positive value',()=>{
 const s=C.setAssumption(configured(),'ownerReplacementCost',null),csv=C.exportScenario(s,'2026-12-10T12:00:00Z');assert.ok(csv.includes('UNRESOLVED'));assert.ok(!csv.includes('440607.69'));assert.ok(csv.includes('blocked'));
});
test('Fresh process recovers pending source review and independent professional gates',()=>{
 let s=C.applyRevision(configured(),{fixtureId:C.FIXTURE.fixture_id,revision:2});const url=new URL('../src/assets/apps/business-valuation/core.mjs',import.meta.url).href;const code=`import {readFileSync} from 'node:fs';import * as C from ${JSON.stringify(url)};const s=C.restoreSnapshot(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify({revision:s.sourceRevision,rent:s.assumptions.annualRent,review:s.review.status,ready:C.evaluate(s).transactionReady,status:C.evaluate(s).status}));`;const child=spawnSync(process.execPath,['--input-type=module','-e',code],{input:JSON.stringify(s),encoding:'utf8'});assert.equal(child.status,0,child.stderr);assert.deepEqual(JSON.parse(child.stdout),{revision:2,rent:27000,review:'pending',ready:false,status:'blocked'});
});
