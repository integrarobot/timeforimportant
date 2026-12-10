/* Original software MIT, Time for Important. No network or external actions. */
import {MODELS} from './process-models.mjs';
import {validateData,analyse} from './process-engine.mjs';
export {MODELS};
export const PROPERTY_MODULES=['inspection-preparation','comparable-evidence-pack','property-record-cross-check','valuation-report-consistency','valuation-revision-log'];
export function model(id){const m=MODELS.find(m=>m.id===id);if(!m)throw Error('Unknown process.');return m;}
export const key=(id,assetId='')=>id+':'+assetId;
export function marker(c){return c.id+':'+(c.evidenceRevision||0);}
export function validateScope(c,id,assetId,config,data){
  const m=model(id);if(PROPERTY_MODULES.includes(id)?!c.assets.some(a=>a.id===assetId):assetId!=='')throw Error('Choose the exact property scope for this process.');
  validateData(m,config,data);if(config.caseId!==c.ref||config.client!==c.client)throw Error('Case/client scope differs. Use the current case.');
  for(const rows of Object.values(data))for(const r of rows)if('caseId' in r&&r.caseId!==c.ref)throw Error('Foreign case row rejected.');
  if(id==='valuation-billing-pack'&&data.assignments.some(r=>r.id!==c.ref)||id==='valuation-delivery-tracker'&&data.cases.some(r=>r.id!==c.ref))throw Error('This desk only accepts the current case; use a separate case for other work.');
  return m;
}
export function seed(c,id,assetId=''){
  const m=model(id),config=Object.fromEntries(Object.keys(m.config).map(k=>[k,k==='caseId'?c.ref:k==='client'?c.client:'']));
  const data=Object.fromEntries(m.tables.map(t=>[t.key,[]]));
  if(id==='property-record-cross-check')data.observations=c.facts.filter(f=>f.assetId===assetId&&f.review&&f.disposition!=='rejected').flatMap(f=>{const d=c.documents.find(d=>d.id===f.documentId&&d.status==='active'&&d.review&&d.versionResolved);return d?[{id:f.id,caseId:c.ref,field:f.field,value:f.value,unit:f.unit,basis:f.basis,effectiveDate:'',source:d.name+' [SHA-256 '+d.hash+']',locator:'page '+f.page+'; '+f.excerpt}]:[];});
  return {appId:id,assetId,config,data,sourceMarker:marker(c),findings:null,review:null};
}
export function checkEntry(c,e){
  if(!e||Object.keys(e).some(k=>!['appId','assetId','config','data','sourceMarker','findings','review'].includes(k)))throw Error('Invalid process record.');
  validateScope(c,e.appId,e.assetId,e.config,e.data);
  if(typeof e.sourceMarker!=='string'||e.findings!==null&&!Array.isArray(e.findings)||e.review!==null&&(!e.review.actor||!e.review.at||typeof e.review.note!=='string'))throw Error('Invalid process evidence.');
}
export function run(c,id,assetId,config,data){
  const m=validateScope(c,id,assetId,config,data);
  return {appId:id,assetId,config:structuredClone(config),data:structuredClone(data),sourceMarker:marker(c),findings:analyse(m,config,data).findings,review:null};
}
export function stale(c,e){return e.sourceMarker!==marker(c);}
export function report(c,e){
  const m=model(e.appId),a=c.assets.find(a=>a.id===e.assetId),outdated=stale(c,e);
  // Recompute results from the data; never trust supplied/imported findings.
  const findings=analyse(m,e.config,e.data).findings;
  return ['# '+m.name+' — '+c.ref,'Scope: '+(a?a.label+' / '+a.identifier:'Whole case'),outdated?'SOURCE CHANGE: refresh and recheck before relying on this output.':'Based on the saved structured records; original review remains necessary.',m.boundary,...findings.map(f=>'## '+f.level.toUpperCase()+': '+f.title+'\n'+f.detail+'\nSources: '+f.sources.join(' / ')), '## Human review',!outdated&&e.review?e.review.actor+' · '+e.review.at+' · '+e.review.note:'Pending. This is not professional sign-off, delivery, appointment or an issued invoice.'].join('\n\n');
}
export function blankRow(table,c){return Object.fromEntries(table.fields.map(f=>{const [k,v]=f.split('|');return [k,k==='caseId'?c.ref:v?v.split(',').find(x=>['unknown','uncertain','pending','unverified','no','missing','draft'].includes(x))||v.split(',')[0]:''];}));}
export function parseCSV(raw,separator=','){
  if(typeof raw!=='string'||raw.length>1500000||![',',';','\t'].includes(separator))throw Error('Invalid CSV size or delimiter.');
  const text=raw.replace(/^\uFEFF/,''),rows=[];let row=[],cell='',quoted=false,closed=false;
  const push=()=>{if(cell.length>2000)throw Error('CSV cell exceeds 2,000 characters.');row.push(cell);cell='';closed=false;};
  for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=ch;}
    else if(ch==='"'){if(cell||closed)throw Error('Malformed CSV quote.');quoted=true;}
    else if(ch===separator)push();else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;push();rows.push(row);row=[];if(rows.length>251)throw Error('At most 250 CSV rows.');}
    else{if(closed)throw Error('Unexpected text after a quoted CSV cell.');cell+=ch;}}
  if(quoted)throw Error('Unclosed CSV quote.');if(cell||row.length||closed){push();rows.push(row);}
  if(rows.length<1)throw Error('CSV is empty.');const headers=rows.shift().map(x=>x.trim());if(headers.some(x=>!x)||new Set(headers).size!==headers.length)throw Error('CSV headers must be nonempty and unique.');
  if(rows.some(r=>r.length!==headers.length))throw Error('CSV row width differs from its header.');return {headers,rows};
}
export function mapCSV(parsed,table,mapping){
  const fields=table.fields.map(f=>f.split('|')[0]);if(fields.some(k=>!parsed.headers.includes(mapping[k]))||new Set(fields.map(k=>mapping[k])).size!==fields.length)throw Error('Map every field to a distinct CSV column.');
  return parsed.rows.map(row=>Object.fromEntries(fields.map(k=>[k,row[parsed.headers.indexOf(mapping[k])]])));
}
export function csv(table,rows){
  const fields=table.fields.map(f=>f.split('|')[0]);
  // Quote every cell and prefix dangerous spreadsheet formulas. Source state stays exact.
  const cell=v=>'"'+String(v??'').replace(/^(?=[\s\u0000-\u0020]*[=+@-])/u,"'").replace(/"/g,'""')+'"';
  return '\uFEFF'+[fields,...rows.map(r=>fields.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\r\n');
}

export function workPack(c,id,assetId,entry,revision){
  const m=validateScope(c,id,assetId,entry.config,entry.data);
  return {format:'tfi-process-work-pack',version:'0.3.0',caseId:c.id,caseRef:c.ref,workspaceRevision:revision,asset:c.assets.find(a=>a.id===assetId)||null,process:m.id,outcome:m.outcome,method:m.method,boundary:m.boundary,config:entry.config,tables:m.tables.map(t=>({...t,csvHeaders:t.fields.map(f=>f.split('|')[0]),allowedValues:Object.fromEntries(t.fields.filter(f=>f.includes('|')).map(f=>{const [k,v]=f.split('|');return [k,v.split(',')];}))})),currentRecords:entry.data,recordIdPolicy:'Every row must have a nonempty unique text id. Preserve existing source/record IDs. For new proposed work items without a source ID, allocate a local proposal ID such as PROP-ITEM-001 and label it as locally allocated, not source evidence. Reuse IDs for the same item on replay; do not collide with currentRecords. Delivery cases and billing assignments use caseRef as id. Each row caseId must equal caseRef. The application rejects empty IDs; it never allocates IDs during CSV import.',instructions:'Use actual authorised sources. Produce one CSV per table using csvHeaders exactly, never pipe descriptors from fields. Use bare allowedValues for enum cells. Quote cells; preserve source values/locators, dates, units and contradictions. Leave missing source facts empty; local proposal IDs are administrative labels, not invented source facts. No review, approval or external action. A person previews mapping and explicitly saves. Case bundle/originals transfer separately.'};
}
