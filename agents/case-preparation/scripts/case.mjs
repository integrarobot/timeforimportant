/* Read-only agent bridge; original software MIT. Never writes the private case. */
import fs from 'node:fs/promises';import {createHash} from 'node:crypto';
import * as C from '../application/source/core.mjs';
import * as O from '../application/source/operations.mjs';
const [command,file,...args]=process.argv.slice(2);
if(!['inspect','context'].includes(command)||!file)throw Error('Usage: node scripts/case.mjs inspect /absolute/private/case.json');
const bundle=JSON.parse(await fs.readFile(file,'utf8'));
if(bundle?.format!=='tfi-case-bundle'||bundle.bundleVersion!==1||!Array.isArray(bundle.originals))throw Error('Unsupported case bundle.');
const s=C.validateState(bundle.workspace);if(s.cases.length!==1)throw Error('Inspect one case per bundle.');
const originals=new Map();for(const o of bundle.originals){const bytes=Buffer.from(o.base64,'base64'),actual=createHash('sha256').update(bytes).digest('hex');if(actual!==o.hash||originals.has(o.hash))throw Error('Original hash mismatch or duplicate.');originals.set(o.hash,bytes);}
const c=s.cases[0];for(const d of c.documents)if(!originals.has(d.hash)||originals.get(d.hash).length!==d.size)throw Error('Original is missing or has the wrong size.');
if(command==='context'){console.log(JSON.stringify(C.taskPacket(c,args[0]||'document-review',args[1]||'',s.revision),null,2));process.exit(0);}
console.log('Supplied export only: earlier identities and approvals are assertions, not a live runtime authorisation. No case mutation or external action occurred.');
console.log('Original bytes verified for '+c.documents.length+' document records. Current schema '+s.schemaVersion+', app '+C.VERSION+', workspace revision '+s.revision+'.');
console.log(C.handoff(c));

for(const entry of Object.values(c.operations||{}))console.log(O.report(c,entry));
