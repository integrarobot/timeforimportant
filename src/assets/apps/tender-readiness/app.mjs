import * as C from './core.mjs';
let state=C.createCase(),lastSaved=null;
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tell(text){$('message').textContent=text;}
function act(fn,message){try{state=fn(state);render();tell(message||'Sample updated. Review state and change log below.');}catch(e){tell(e.message);}}
function render(){
 for(const key of ['country','territory','regime','portal','bidderCountry'])$(key).value=state.context[key];
 for(const key of ['sourcesConfirmed','equivalenceReviewed'])$(key).checked=state.context[key];
 $('timezoneVerified').checked=state.timezoneVerified;$('evidenceMode').value=state.evidenceMode;
 for(const id of ['L1','L2'])$('lot-'+id).checked=state.lots.includes(id);
 $('lot-scope').textContent=`Selected: ${state.lots.join(', ')||'none'} · Excluded: ${['L1','L2'].filter(l=>!state.lots.includes(l)).join(', ')||'none'}. Excluded-lot requirements are not included in the matrix or exports.`;
 const result=C.outcome(state);$('outcome').dataset.status=result.status;$('outcome').innerHTML=`<strong>${esc(result.message)}</strong><p>Gaps / unknown: ${esc(result.gaps.join(', ')||'none')}. Pending human checks: ${esc(result.pending.join(', ')||'none')}.</p>${result.issues.length?'<ul>'+result.issues.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}`;
 $('source-version').innerHTML=`Current source revision: ${esc(state.packet)} · <a target="_blank" rel="noopener" href="${esc(C.SOURCES[C.PACKETS[state.packet].source].location)}">Inspect current deadline source</a>. Raw deadline: ${esc(C.PACKETS[state.packet].deadline)}. Timezone: ${state.timezoneVerified?'explicitly verified from the fictional source':'Unknown / unverified'}.`;
 $('conflict-box').hidden=!state.conflict;
 $('matrix').innerHTML=C.rows(state).map(r=>`<article class="row" data-id="${esc(r.id)}" data-comparison="${r.comparison}" data-review="${r.review.status}"><h3>${esc(r.id)} · ${esc(r.text)}</h3><span class="tag">Lot: ${esc(r.lot)}</span><span class="tag">Automatic: ${r.comparison}</span><span class="tag">Human review: ${r.review.status}</span><dl><dt>Source / revision</dt><dd><a target="_blank" rel="noopener" href="${esc(r.sourceLocation)}">${esc(C.SOURCES[r.source].title)}</a> · ${esc(r.sourceKind)} v${r.sourceVersion} · page ${esc(r.page)}, ${esc(r.section)}</dd><dt>Dates / stage</dt><dd>${esc(r.sourceIssued)} · ${esc(r.checkedAt)} · ${esc(r.stage)}</dd><dt>Buyer deadline</dt><dd>${esc(r.deadline)} · ${esc(r.timezone)} · ${esc(r.offset)}</dd><dt>Evidence</dt><dd>${r.evidence?`<a target="_blank" rel="noopener" href="${esc(r.evidence.location)}">${esc(r.evidence.id)} ${esc(r.evidence.section)}</a> · ${esc(r.evidence.status)} · ${esc(r.evidence.text)}`:'Deadline and explicit timezone source review'}</dd><dt>Comparison</dt><dd>${esc(r.explanation)}</dd><dt>Reviewer record</dt><dd>${esc(r.review.reviewer||'Unassigned')} · ${esc(r.review.note||'No decision recorded')}</dd></dl><label>Review note for ${esc(r.id)}<input data-note="${esc(r.id)}" maxlength="400" value="${esc(r.review.note)}" placeholder="Explain the fictional evidence check"></label><div class="buttons"><button data-approve="${esc(r.id)}" ${r.comparison!=='matched'||result.issues.length?'disabled':''}>Record human review approved</button><button data-pending="${esc(r.id)}">Return to pending</button></div></article>`).join('')||'<p>No selected lot. No requirements exported.</p>';
 $('matrix').querySelectorAll('[data-approve],[data-pending]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.approve||button.dataset.pending;const note=$('matrix').querySelector(`[data-note="${id}"]`).value;act(s=>C.reviewRow(s,id,button.dataset.approve?'approved':'pending',$('reviewer').value,note),'Human review recorded separately from automatic comparison.');}));
 $('disposition').textContent=`Recorded human disposition: ${state.disposition.status} · ${state.disposition.reviewer||'no reviewer'} · ${state.disposition.note||'no note'}`;
 $('complete-review').disabled=result.status!=='matrix-reviewed';
 $('audit').innerHTML=state.audit.map(a=>`<li><strong>${a.sequence} · ${esc(a.type)}</strong><pre>${esc(JSON.stringify(a.detail,null,2))}</pre></li>`).join('');
}
for(const key of ['country','territory','regime','portal','bidderCountry'])$(key).addEventListener('change',()=>act(s=>C.setContext(s,{[key]:$(key).value})));
for(const key of ['sourcesConfirmed','equivalenceReviewed'])$(key).addEventListener('change',()=>act(s=>C.setContext(s,{[key]:$(key).checked})));
for(const id of ['L1','L2'])$('lot-'+id).addEventListener('change',()=>act(s=>C.selectLots(s,['L1','L2'].filter(x=>$('lot-'+x).checked))));
$('timezoneVerified').addEventListener('change',()=>act(s=>C.verifyTimezone(s,$('timezoneVerified').checked)));
$('evidenceMode').addEventListener('change',()=>act(s=>C.setEvidenceMode(s,$('evidenceMode').value)));
$('amendment').onclick=()=>act(s=>C.applyRevision(s,C.PACKETS.amendment),'Amendment inspected: deadline review reopened; unaffected checks and IDs retained. Verify timezone again.');
$('replay').onclick=()=>act(s=>C.applyRevision(s,C.PACKETS[s.packet]),'Same revision replay: no changes or duplicated audit rows.');
$('stale').onclick=()=>act(s=>C.applyRevision(s,C.PACKETS.baseline));$('conflict').onclick=()=>act(s=>C.applyRevision(s,C.PACKETS.conflict));
for(const choice of ['retain-current','use-incoming'])$(choice).onclick=()=>act(s=>C.resolveConflict(s,choice,$('reviewer').value,$('conflict-note').value));
$('hold').onclick=()=>act(s=>C.recordDisposition(s,'hold',$('reviewer').value,$('disposition-note').value));
$('complete-review').onclick=()=>act(s=>C.recordDisposition(s,'matrix-reviewed',$('reviewer').value,$('disposition-note').value));
$('save').onclick=()=>{try{lastSaved=C.saveCheckpoint(localStorage,state,lastSaved);$('save-status').textContent=`Saved and read back sample sequence ${state.sequence}. Reopen to check continuity.`;}catch(e){$('save-status').textContent='Not saved: '+e.message;}};
$('reopen').onclick=()=>{try{const raw=localStorage.getItem(C.STORAGE_KEY);if(!raw)throw new Error('No saved sample exists.');const recovered=C.restoreSnapshot(raw);state=recovered;lastSaved=raw;render();$('save-status').textContent=`Recovered sample sequence ${state.sequence}, ${C.outcome(state).pending.length} pending human checks. Reviewer names are unauthenticated sample records.`;}catch(e){$('save-status').textContent='Not recovered: '+e.message;}};
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export-matrix').onclick=()=>download('sample-tender-matrix.csv',C.exportCSV(state),'text/csv;charset=utf-8');
$('export-audit').onclick=()=>download('sample-tender-change-log.csv',C.auditCSV(state),'text/csv;charset=utf-8');
$('export-snapshot').onclick=()=>download('sample-tender-checkpoint.json',JSON.stringify(state,null,2),'application/json');
$('reset').onclick=()=>{state=C.createCase();render();tell('Fresh synthetic case; the existing saved checkpoint has not been overwritten.');};
// Never automatically trust or overwrite an existing checkpoint.
try{if(localStorage.getItem(C.STORAGE_KEY))$('save-status').textContent='Saved sample detected. Use Reopen saved sample before editing/saving it.';}catch{$('save-status').textContent='Browser storage is unavailable; export this sample instead.';}
render();
