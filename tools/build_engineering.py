import json,shutil,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'tools'));import engineering_suite as b
if any((R/'content/packages'/m['id']/(m['name'].replace(' ','-')+'-'+b.VERSION+'-time-for-important.zip')).exists() for m in b.MODELS):raise SystemExit('Version already released; preserve archives and source snapshots. Increase the version before rebuilding.')
# Build reproducibly, then apply the host-specific presentation and delivery references.
b.build()
c=json.load(open('content/catalog.json'));d=json.load(open('content/agent-details.json'))
for m in b.MODELS:
 aid=m['id'];p=R/'agents'/aid;s=p/'skills'/aid
 credit='Created by Time for Important — https://timeforimportant.com. '
 desc=credit+m['outcome']+' '+m['boundary']
 manifest=json.load(open(p/'plugin.json'));manifest['description']=desc
 i=manifest['extensions']['com.openai']['interface'];i.update(displayName=m['name']+' · Time for Important',shortDescription=('Prepare permit applications' if aid.startswith('planning') else 'Prepare site visit records'),longDescription=desc,logo='./assets/icon.svg',composerIcon='./assets/icon.svg')
 b.dump(p/'plugin.json',manifest)
 b.dump(p/'.claude-plugin/plugin.json',{**{k:v for k,v in manifest.items()if k not in('$schema','extensions')},'icon':'./assets/icon.svg'})
 b.dump(p/'.codex-plugin/plugin.json',{**{k:v for k,v in manifest.items()if k not in('$schema','extensions')},'interface':i})
 art=R/'dist/assets/art/agents'/f'{aid}.svg'
 for dest in [p/'assets/icon.svg',s/'assets/icon.svg']:shutil.copyfile(art,dest)
 png=R/'src/assets/plugin-icons'/f'{aid}.png'
 if png.exists():
  for dest in [p/'assets/icon.png',s/'assets/icon.png']:shutil.copyfile(png,dest)
  for manifest_path in [p/'plugin.json',p/'.codex-plugin/plugin.json',p/'.claude-plugin/plugin.json']:
   manifest_path.write_text(manifest_path.read_text().replace('./assets/icon.svg','./assets/icon.png'))
 yaml=s/'agents/openai.yaml';yaml.write_text(yaml.read_text().replace('./assets/icon.png','./assets/icon.png'))
 skill=s/'SKILL.md';skill.write_text(skill.read_text().replace('# '+m['name']+'\n','# '+m['name']+'\n\nOn first use in a conversation, show once outside findings and client correspondence: Created by [time for important ...](https://timeforimportant.com).\n',1))
 shutil.copyfile(p/'templates/feedback.json',s/'templates/feedback.json')
 skill.write_text(skill.read_text()+'\nRead [workflow obligations](references/workflow-improvements.md) and record proposed corrections in [feedback](templates/feedback.json). A proposal never closes a case or changes an instruction automatically.\n')
 for name in ['core.mjs','ui.js','style.css','workflow.svg']:
  dest=p/'application/workflow-record'/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(R/'shared/workflow-record'/name,dest)
 b.write(p/'application/workflow-record/README.md','Internal reusable work-record components. These are supporting source files, not a second application and not automatically connected to the case interface. Use the private templates for evaluation and correction review.\n')
 b.write(p/'ATTRIBUTION.md',f'# Attribution\nCreated by [Time for Important](https://timeforimportant.com).\nSource: https://github.com/integrarobot/timeforimportant/tree/main/agents/{aid}\nOriginal content and diagrams: CC BY 4.0. Original code: MIT. See LICENSES/. Average font: SIL OFL, see fonts/Average-OFL.txt. Icons use the activity illustration from the public catalogue; the companion app uses the corporate watch.\n')
 b.write(p/'CHANGELOG.md','# Changes\n\n## 0.1.2 — 2026-12-11\nClarify private internal work records versus the companion case interface; no expanded authority.\n\n## 0.1.1 — 2026-12-11\nInclude the standard correction template in the skill and reusable internal record components.\n\n## 0.1.0 — 2026-12-11\nInitial supervised procedure and separate structured-record application. Official source references, domain-specific checks, unsent drafts, human decisions, private save/reopen, standard 1.0 and procedure 1.1. Installation and firm use remain pending.\n')
 b.write(p/'sources.md','# Sources and scope\n\n- Municipal procedure example, Madrid: https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextchannel=da9bc085b88bd410VgnVCM100000171f5a0aRCRD&vgnextfmt=default&vgnextoid=3ad15ae992596410VgnVCM2000000c205a0aRCRD\n- CTE Part I Annex II, documentation of construction follow-up: https://www.codigotecnico.org/pdf/Documentos/Parte1/Parte_I_jun2022.pdf\n- Common procedure: '+b.PROCEDURE+'\n\nReviewed 11 December 2026 for terminology and process boundaries. Madrid is an example, not a universal checklist. Obtain current local requirements and official forms for every actual case. CTE references distinguish visit reports, the statutory orders and attendance book and the separate safety incident book. No complete legal or technical compliance assessment is supplied. External sources retain their original rights.\n')
 # A generic information register remains separate from the report draft.
 for t in m['tables']:
  import csv,io
  out=io.StringIO();w=csv.writer(out);w.writerow([f.split('|')[0] for f in t['fields']]);b.write(s/'templates'/(t['key']+'.csv'),out.getvalue())
 draft=('# Application completion sheet — DRAFT\n\nCase/property and municipality:\nProcedure URL/version/date read:\nApplicant and representative:\n\n| Official form/portal field | Exact draft value | Source and locator | Missing/conflicting evidence | Human review |\n| --- | --- | --- | --- | --- |\n\nAttachments: requirement, exact filename/version, scope and review.\nHuman action sheet: authentication, signature, fee calculation/payment, final submission, receipts to retrieve.\nNever record secrets. No signature, payment, submission or grant is implied.\n' if aid.startswith('planning') else '# Site-visit report — DRAFT FOR PROFESSIONAL REVIEW\n\nProject/property and drawing revision:\nVisit date, attendees/roles and actual coverage:\nUnvisited areas and reading limits:\n\n| Observation ID/location | Observed fact or attributed statement | Source/locator | Proposed measure | Actual professional instruction and issuer |\n| --- | --- | --- | --- | --- |\n\nActions: owner, supplied due date, open/reported-done/verified-closed and closure evidence.\nUnsent communications: recipient role, visit/action references, purpose, draft and attachments.\nThis draft is not an entry in a statutory book, a certificate or a sent message.\n')
 b.write(s/'templates/draft-report.md',draft)
 quality=(R/'standards/agent-v1/internal-quality-instructions.md').read_text();b.write(p/'internal-quality-instructions.md',quality);b.write(s/'references/internal-quality-instructions.md',quality)
 a=next(a for a in c['agents']if a['id']==aid);a.pop('listingOnly',None)
 d[aid]['interactivePrototype']['summary']=m['subtitle']+' Enter or import structured records, check open work, and save or reopen a private case. The agent drafts from authorised sources; this app does not read documents or connect to a model.'
 # Keep display guidance about the actual scope rather than release bookkeeping.
 d[aid]['workflowDiagram']['note']=m['boundary']
 # Update coverage without claiming actual operating use.
 import workflow_improvements as w
 meta=w.meta(a,d[aid]);ref=w.reference(meta).replace("Use the companion application's Guided first use, review queue & private work record.","Use templates/development-records.md, templates/evaluation-log.csv and templates/feedback.json as private internal records. The companion case application does not implement a separate guided evaluation interface.")
 b.write(R/'src/assets/workflow-improvements'/f'{aid}.md',ref);b.write(p/'workflow-improvements.md',ref);b.write(s/'references/workflow-improvements.md',ref)
 for path in ['content/workflow-improvements.json','src/assets/workflow-improvements/coverage.json']:
  v=json.load(open(path));r=next(r for r in v['agents']if r['id']==aid);r.update(listingOnly=False,finishLine=m['outcome'],review=[m['boundary']]);b.dump(R/path,v)
 b.write(s/'references/method.md',(s/'references/method.md').read_text()+'\n\nUse templates/draft-report.md for the source-linked draft and the process-specific CSV templates for registers. Read internal-quality-instructions.md for internal evaluation obligations.\n')
 b.write(p/'requirements.md',(p/'requirements.md').read_text()+'\n## Specific setup\n'+m['method'][0]+'\n\nDocuments and forms: '+m['method'][1]+'\n')
market=json.load(open('.claude-plugin/marketplace.json'))
for m in b.MODELS:
 if not any(x['name']=='tfi-'+m['id'] for x in market['plugins']):market['plugins'].append({'name':'tfi-'+m['id'],'source':'./agents/'+m['id'],'description':'Created by Time for Important — https://timeforimportant.com. '+m['outcome'],'version':b.VERSION})

for m in b.MODELS:
 next(x for x in market['plugins']if x['name']=='tfi-'+m['id'])['version']=b.VERSION
b.dump(R/'.claude-plugin/marketplace.json',market);b.dump(R/'content/catalog.json',c);b.dump(R/'content/agent-details.json',d)

if "--release" in sys.argv:b.package(c)
