import * as C from './core.mjs';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=x=>x==null?'UNRESOLVED':new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(x),ratio=x=>x==null?'UNRESOLVED':x.toFixed(2)+'×';
let state=C.createCase(),lastSaved=null;
$('context-fields').innerHTML=Object.entries(C.CONTEXT).map(([k,v])=>`<label>${esc(k)}<select data-context="${k}" id="context-${k}"><option value="">Select explicitly</option><option value="${esc(v)}">${esc(v)}</option><option>Other / unsupported</option></select></label>`).join('');
$('assumptions').innerHTML=Object.entries(C.PARAMETERS).map(([k,p])=>`<label>${esc(p.label)} · ${esc(p.unit)}<input data-assumption="${k}" id="input-${k}" type="number" step="${p.unit==='years'?1:p.unit.startsWith('EUR')?.01:.001}" min="${p.min}" max="${p.max}"><a href="sources.html#${p.source}">Source: ${p.source}</a></label>`).join('');
function act(fn,message){try{state=fn(state);render();$('message').textContent=message||'Synthetic case updated. No professional decision.';}catch(e){$('message').textContent=e.message;}}
const source=id=>`<a href="sources.html#${id}">${id} · embedded fixture, page/section ledger</a>`;
function render(){
 for(const [k,v]of Object.entries(state.context))$('context-'+k).value=v;
 for(const [k,v]of Object.entries(state.assumptions))$('input-'+k).value=v??'';
 $('sources-confirmed').checked=state.sourcesConfirmed;
 const out=C.evaluate(state),r=out.result;
 $('outcome').dataset.status=out.status;$('outcome').innerHTML=`<strong>${out.status==='blocked'?'Scenario blocked / unverified':'Synthetic arithmetic only — never acquisition readiness'}</strong>${out.error?'<p>'+esc(out.error)+'</p>':''}<ul>${out.issues.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><p>Pharmacist eligibility and transmission authorization remain independently UNKNOWN, even with positive EV.</p>`;
 $('results').hidden=!r;
 if(r){
  const b=r.bridge,rows=[['Reported EBITDA',b.reported,'PNL'],['Remove synthetic documented one-off once',b.oneOff,'PNL'],['Add back included owner pay (fixture: zero)',b.includedOwnerPay,'PNL'],['Deduct economic owner replacement',-b.ownerReplacement,'PNL'],['Deduct normalized rent adjustment',-b.rentAdjustment,C.sourceFor(state,'annualRent')],['Normalized EBITDA',b.normalized,'PNL'],['D&A (to EBIT; noncash)',-b.da,'CASH'],['EBIT',b.ebit,'CASH'],['Hypothetical economic operating cash tax (not owner tax)',-b.cashTax,'CASH'],['Add back noncash D&A',b.da,'CASH'],['Deduct capex',-b.capex,'CASH'],['Deduct incremental NWC',-b.deltaNwc,'CASH'],['Unlevered FCFF before financing',b.fcff,'CASH']];
  $('bridge').querySelector('tbody').innerHTML=rows.map(([name,value,id])=>`<tr><td>${esc(name)}</td><td>${eur(value)}</td><td>${source(id)}</td></tr>`).join('');
  $('ev').textContent=eur(r.dcf.ev);$('pv-explicit').textContent=eur(r.dcf.pvExplicit);$('pv-terminal').textContent=eur(r.dcf.pvTerminal);
  const explicit=640*(1-r.dcf.terminalShare);$('explicit-bar').setAttribute('width',explicit);$('terminal-bar').setAttribute('x',explicit);$('terminal-bar').setAttribute('width',640-explicit);
  $('terminal-share').textContent=`FICTITIOUS EDUCATIONAL SAMPLE · terminal share ${(r.dcf.terminalShare*100).toFixed(2)}%. ${r.dcf.terminalShare>.5?'More than half the fixture value relies on terminal assumptions.':'Inspect the remaining terminal dependence and sensitivity.'} This is not a market estimate.`;$('chart-desc').textContent=$('terminal-share').textContent;
  $('flows').querySelector('tbody').innerHTML=r.dcf.flows.map(f=>`<tr><td>${f.year}</td><td>${eur(f.fcff)}</td><td>${eur(f.pv)}</td></tr>`).join('');
  $('sensitivity').querySelector('tbody').innerHTML=C.FIXTURE.sensitivity_inputs.discount_rates.map(rate=>`<tr><th>${(rate*100).toFixed(0)}%</th>${r.sensitivity.filter(x=>x.rate===rate).map(x=>'<td>'+eur(x.ev)+'</td>').join('')}</tr>`).join('');
  $('financing').innerHTML=`<p>FICTITIOUS EDUCATIONAL SAMPLE · ${source('FINANCE')}</p><dl><dt>Equal annual debt service</dt><dd id="debt-payment">${eur(r.financing.annualPayment)}</dd><dt>Stipulated base CFADS / DSCR</dt><dd id="base-dscr">${eur(r.financing.baseCfads)} / ${ratio(r.financing.baseDscr)}</dd><dt>One-period NWC stress CFADS / DSCR</dt><dd id="stress-dscr">${eur(r.financing.stressCfads)} / ${ratio(r.financing.stressDscr)}</dd></dl><p>${esc(r.financing.note)}</p>`;
 }else $('financing').textContent='UNRESOLVED — confirm supported scope and operating inputs. No debt metrics or loan recommendation.';
 $('review-status').textContent=`Arithmetic review: ${state.review.status} · ${state.review.reviewer||'unassigned'} · ${state.review.note||'No review recorded'}. Not professional acceptance.`;
 $('revision').textContent=`Source revision ${state.sourceRevision}. Original fictional accounts stay fixed; variants are labelled prospective assumptions.`;$('conflict').hidden=!state.conflict;
 $('audit').innerHTML=state.audit.map(a=>`<li><strong>${a.sequence} · ${esc(a.type)}</strong><pre>${esc(JSON.stringify(a.detail,null,2))}</pre></li>`).join('');
}
document.querySelectorAll('[data-context]').forEach(e=>e.onchange=()=>act(s=>C.setContext(s,e.dataset.context,e.value)));
$('sources-confirmed').onchange=()=>act(s=>C.confirmSources(s,$('sources-confirmed').checked));
$('apply-inputs').onclick=()=>act(s=>{for(const key of Object.keys(C.PARAMETERS)){const v=$('input-'+key).value;s=C.setAssumption(s,key,v.trim()===''?null:Number(v));}return s;},'Illustrative variant recorded; original fixture and source records preserved.');
$('record-review').onclick=()=>act(s=>C.recordReview(s,$('reviewer').value,$('review-note').value));
$('try-readiness').onclick=()=>act(s=>C.claimReadiness(s));
$('apply-revision').onclick=()=>act(s=>C.applyRevision(s,{fixtureId:C.FIXTURE.fixture_id,revision:2}));
$('replay').onclick=()=>act(s=>C.applyRevision(s,{fixtureId:C.FIXTURE.fixture_id,revision:s.sourceRevision}));
$('stale').onclick=()=>act(s=>C.applyRevision(s,{fixtureId:C.FIXTURE.fixture_id,revision:1}));
$('resolve-stale').onclick=()=>act(s=>C.resolveStale(s,$('reviewer').value,$('resolution-note').value));
$('save').onclick=()=>{try{lastSaved=C.saveCheckpoint(localStorage,state,lastSaved);$('save-status').textContent='Saved and read back sequence '+state.sequence+'.';}catch(e){$('save-status').textContent='Not saved: '+e.message;}};
$('reopen').onclick=()=>{try{const raw=localStorage.getItem(C.storageKey);if(!raw)throw Error('No saved synthetic case');state=C.restoreSnapshot(raw);lastSaved=raw;render();$('save-status').textContent='Recovered sequence '+state.sequence+'; both professional gates and unresolved inputs remain open.';}catch(e){$('save-status').textContent='Not recovered: '+e.message;}};
function download(name,data){const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='fictional-zocodover-'+name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>download('scenario',C.exportScenario(state,new Date().toISOString()));$('export-audit').onclick=()=>download('audit',C.exportAudit(state,new Date().toISOString()));
$('reset').onclick=()=>{state=C.createCase();render();$('message').textContent='Embedded fixture reset; saved checkpoint not overwritten.';};
try{if(localStorage.getItem(C.storageKey))$('save-status').textContent='Saved case detected. Reopen before editing or saving.';}catch{$('save-status').textContent='Browser storage unavailable. Export instead.';}
render();
