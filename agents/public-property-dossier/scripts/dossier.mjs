#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './market.js';
import './spain.js';
import './core.js';
const C=globalThis.PublicPropertyDossier;
export async function allowedFetch(url){const u=new URL(url);if(u.protocol!=='https:'||!['www.planning.data.gov.uk','environment.data.gov.uk','landregistry.data.gov.uk'].includes(u.hostname))throw Error('Source host is not allowed.');const r=await fetch(url,{signal:AbortSignal.timeout(18000),redirect:'error'});const text=await r.text();if(text.length>2e6)throw Error('Source response exceeds 2 MB.');return {ok:r.ok,status:r.status,json:async()=>JSON.parse(text)};}
export function saveAtomic(file,d){if(fs.existsSync(file))C.parseSnapshot(fs.readFileSync(file,'utf8'));const text=JSON.stringify(d,null,2),temp=file+'.tmp';fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(temp,text,{flag:'w',mode:0o600});C.parseSnapshot(fs.readFileSync(temp,'utf8'));if(fs.existsSync(file))fs.copyFileSync(file,file+'.previous.json');fs.renameSync(temp,file);if(fs.readFileSync(file,'utf8')!==text)throw Error('Checkpoint read-back failed.');}
async function main(){const args=process.argv.slice(2),cmd=args.shift(),opts={};for(let i=0;i<args.length;i+=2){if(!args[i]?.startsWith('--')||args[i+1]===undefined)throw Error('Use --key value arguments.');opts[args[i].slice(2)]=args[i+1];}if(!opts.out)throw Error('Provide --out /authorised/path/dossier.json or .md');
 if(cmd==='collect'){if(opts['confirm-point']!=='yes')throw Error('Confirm the England point with --confirm-point yes.');if(fs.existsSync(opts.out))C.parseSnapshot(fs.readFileSync(opts.out,'utf8'));const p={label:opts.label,latitude:opts.lat,longitude:opts.lon,listedReference:opts.reference||'',locationConfirmed:true,pointBasis:opts['point-basis']||'User-confirmed England point; not a parcel boundary'};const prior=fs.existsSync(opts.out)?C.parseSnapshot(fs.readFileSync(opts.out,'utf8')):null;const d=C.carryOpenWork(prior,await C.collect(p,allowedFetch));saveAtomic(opts.out,d);console.log(JSON.stringify({output:opts.out,createdAt:d.createdAt,findings:C.findings(d).length,coverage:d.sourceChecks.map(c=>({id:c.id,status:c.status,count:c.count,error:c.error}))},null,2));}
 else if(cmd==='market'){if(!opts.input)throw Error('Provide --input market-dossier.json');const d=C.parseSnapshot(fs.readFileSync(opts.input,'utf8'));if(d.property.country!=='England'||!d.marketEvidence)throw Error('Registry refresh is England-only. Spain entries require an actual manual source check.');const prior=JSON.parse(JSON.stringify(d));d.marketEvidence=await globalThis.PropertyMarketEvidence.refresh(d.marketEvidence,allowedFetch);d.review={status:'pending',reviewer:'',note:'',at:null};d.appVersion=C.VERSION;C.carryOpenWork(prior,d);saveAtomic(opts.out,d);console.log(JSON.stringify(globalThis.PropertyMarketEvidence.analysis(d.marketEvidence).summary,null,2));}
 else if(cmd==='report'){if(!opts.input)throw Error('Provide --input snapshot.json');const d=C.parseSnapshot(fs.readFileSync(opts.input,'utf8'));fs.writeFileSync(opts.out,C.markdown(d));console.log('Wrote report: '+opts.out);}
 else throw Error('Use collect, market or report.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url)))main().catch(e=>{console.error(e.message);process.exitCode=1;});
