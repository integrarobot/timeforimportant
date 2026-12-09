/* Original code MIT, Time for Important. No network or subprocess operations. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import './core.js';
const C=globalThis.Intake;
export function execute(state,request){
  const {action,input={}}=request;
  const decision=()=>{
    const d=request.humanDecision;
    if(!d||d.confirmed!==true||!d.reviewer?.trim()||!d.decisionSource?.trim())throw Error('HUMAN_DECISION_REQUIRED');
    return d;
  };
  if(action==='init')return {state:C.blank(),result:{created:true}};
  if(!state)throw Error('STATE_REQUIRED');
  const s=C.validateState(state);let result;
  if(action==='inspect'){result=input.caseId?C.inspect(s,input.caseId):s.cases.map(c=>({id:c.id,ref:c.ref,ready:C.inspect(s,c.id).ready,prepared:C.approved(s,c.id)}));if(!result)throw Error('CASE');}
  else if(action==='create-case')result=C.addCase(s,input);
  else if(action==='requirements'){if(input.confirmed)decision();result=C.updatePolicy(s,input.caseId,input);}
  else if(action==='receive-text'){
    if(typeof input.text!=='string'||input.text.length>100000)throw Error('TEXT_LIMIT');
    const hash=createHash('sha256').update(input.text,'utf8').digest('hex');
    result=C.addDocument(s,{name:input.name,hash,size:Buffer.byteLength(input.text),text:input.text,pages:[{page:1,text:input.text}],readingNote:'Hash covers supplied UTF-8 text, not an original PDF or image. Page 1 means the supplied text extract; check original page provenance in the handoff.'});
  }
  else if(action==='review-document'){const d=decision();result=C.reviewDocument(s,input.id,{...input,reviewer:d.reviewer,note:(input.note||'')+' Decision source: '+d.decisionSource});}
  else if(action==='choose-version'){decision();C.chooseVersion(s,input.id);result={selected:input.id};}
  else if(action==='exclude-document'){const d=decision();if(!input.reason||input.reason.trim().length<5)throw Error('EXCLUSION_REASON');C.excludeDocument(s,input.id,(input.reason||'')+' Decision source: '+d.decisionSource);result={excluded:input.id};}
  else if(action==='prepare'){const d=decision();result=C.approve(s,input.caseId,d.reviewer);}
  else throw Error('UNSUPPORTED_ACTION');
  if(['requirements','review-document','choose-version','exclude-document','prepare'].includes(action)&&request.humanDecision){s.log.push({at:new Date().toISOString(),action:'human-decision-recorded',detail:JSON.stringify({action,...request.humanDecision})});}
  C.validateState(s);return {state:s,result};
}
export function run(statePath,requestPath){
  if(!path.isAbsolute(statePath)||!path.isAbsolute(requestPath))throw Error('ABSOLUTE_PRIVATE_PATH_REQUIRED');
  if(fs.statSync(requestPath).size>3000000)throw Error('REQUEST_LIMIT');
  const req=JSON.parse(fs.readFileSync(requestPath,'utf8'));
  if(!req||typeof req!=='object'||Array.isArray(req))throw Error('REQUEST');
  const lock=statePath+'.lock';let handle;let tmp;
  try{
    handle=fs.openSync(lock,'wx',0o600);
    const exists=fs.existsSync(statePath);
    if(req.action==='init'&&exists)throw Error('EXISTING_STATE');
    if(req.action!=='init'&&!exists)throw Error('STATE_REQUIRED');
    if(exists&&fs.statSync(statePath).size>3000000)throw Error('STATE_LIMIT');
    const old=exists?fs.readFileSync(statePath,'utf8'):null;
    const out=execute(old===null?null:JSON.parse(old),req);
    if(req.action!=='inspect'){
      const body=JSON.stringify(out.state,null,2);if(body.length>3000000)throw Error('STATE_LIMIT');
      tmp=statePath+'.'+process.pid+'.tmp';const fd=fs.openSync(tmp,'wx',0o600);
      try{fs.writeFileSync(fd,body);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
      C.validateState(JSON.parse(fs.readFileSync(tmp,'utf8')));
      if(old!==null)fs.writeFileSync(statePath+'.previous.json',old,{mode:0o600});
      fs.renameSync(tmp,statePath);tmp=null;
      C.validateState(JSON.parse(fs.readFileSync(statePath,'utf8')));
    }
    return {result:out.result,receipt:{statePath,action:req.action,readBack:true,documents:out.state.documents.length,openAssociations:out.state.documents.filter(d=>!d.archived&&!d.caseId).length}};
  }finally{if(tmp&&fs.existsSync(tmp))fs.unlinkSync(tmp);if(handle!==undefined){fs.closeSync(handle);fs.unlinkSync(lock);}}
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url))){
  try{const a=process.argv.slice(2);if(a.length!==4||a[0]!=='--state'||a[2]!=='--request')throw Error('USAGE: node intake.mjs --state /private/workspace.json --request /private/request.json');console.log(JSON.stringify(run(a[1],a[3]),null,2));}
  catch(e){console.error(JSON.stringify({error:e.message,committed:false}));process.exitCode=1;}
}
