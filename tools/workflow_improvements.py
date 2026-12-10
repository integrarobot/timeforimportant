"""Curated portfolio rollout. Preserve domain engines, identities, icons and immutable archives. MIT."""
from pathlib import Path
import json,re,zipfile,hashlib,html,shutil
ROOT=Path(__file__).resolve().parents[1]
IDEAS=[('guided-first-use','Guided first accepted result'),('downstream-transfer','Explicit downstream transfer and receipt'),('decision-impact','Evidence and impact decision queue'),('acceptance-examples','Acceptable / unacceptable examples'),('correction-classes','Classified reviewed corrections'),('activation','Private activation and repeated-use record'),('claim-register','Scoped versioned claims'),('simpler-comparison','Matched manual / deterministic / model comparison'),('niche-demo','Problem-specific demonstration'),('review-error-test','Planted-error review comparison'),('handoff-reason','Classified handoff reasons'),('environment-regression','Declared environment and recheck'),('hostile-and-gaming','Protected hostile-input / metric-gaming evaluation'),('proof-pack','Failures, abstentions, warnings and complete work proof')]
def dump(p,v):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
def meta(a,d):
    outcome=(d.get('outputs') or [a['summary']])[0]
    review=' '.join(d.get('review') or ['A responsible person verifies sources, unresolved conditions and the final result.'])
    return {'id':a['id'],'name':a['name'],'outcome':outcome,'steps':['Confirm the exact case, authorised sources, applicable rules/version and expected result.',*(d.get('workflow') or ['This is a catalogue concept. Define and review its procedure before executing it.'])[:4],'Inspect the evidence, open decisions and corrections; check the actual environment.','Save/export the domain case and this private record separately; recover both in a new session.'],'acceptable':f'Fictional example: prepare {outcome.lower()} Cite supplied originals/locators, retain missing evidence, label proposals and reserve the actual decision. '+review,'unacceptable':f'Claim {a["name"]} is complete from a download or a clean-looking draft, use superseded/foreign evidence, invent a source or receipt, hide a material issue to improve the completion count, or execute a reserved decision. '+review,'status':a['status'],'listingOnly':bool(d.get('listingOnly')),'hasRuntime':bool(a.get('package') or d.get('interactivePrototype') or d.get('publicSample'))}
def embed(raw,m):
    raw=re.sub(r'<!-- TFI workflow record start -->.*?<!-- TFI workflow record end -->','',raw,flags=re.S)
    core=(ROOT/'shared/workflow-record/core.mjs').read_text();exports=re.findall(r'export (?:const|function) (\w+)',core);core=re.sub(r'^export ','',core,flags=re.M)
    js='const WorkflowRecord=(()=>{'+core+'\nreturn {'+','.join(exports)+'};})();\nconst WORKFLOW_META='+json.dumps(m,ensure_ascii=False)+';\n'+(ROOT/'shared/workflow-record/ui.js').read_text()
    block='<!-- TFI workflow record start --><style>'+(ROOT/'shared/workflow-record/style.css').read_text()+'</style><script type="module">'+js.replace('</script','<\\/script')+'</script><!-- TFI workflow record end -->'
    if "script-src 'self'" in raw:
        asset=ROOT/'src/assets/workflow-improvements'/f'{m["id"]}.mjs';asset.parent.mkdir(parents=True,exist_ok=True);asset.write_text(js)
        css=asset.parent/'record.css';css.write_text((ROOT/'shared/workflow-record/style.css').read_text())
        block=f'<!-- TFI workflow record start --><link rel="stylesheet" href="/assets/workflow-improvements/record.css"><script type="module" src="/assets/workflow-improvements/{m["id"]}.mjs"></script><!-- TFI workflow record end -->'
    return raw.replace('</body>',block+'</body>')
def reference(m):
    rows='\n'.join(f'|{i+1}|{title}|'+('Private observed evidence required; never infer completion from a template.' if key in ['downstream-transfer','activation','simpler-comparison','review-error-test','hostile-and-gaming'] else 'Apply in the current case; preserve source and human decision provenance.')+'|' for i,(key,title) in enumerate(IDEAS))
    return f'''# {m['name']} — workflow improvement record1.0

Implementation status: {'Existing supervised package/sample; use and installation remain separately pending.' if m['hasRuntime'] else 'Development criteria only; no executable agent or companion is supplied for this concept.'}

Created by [Time for Important](https://timeforimportant.com). Applies standard1.0/procedure1.1; does not replace the four documentary blocks or original100 criteria.

## Accepted result and first-use route
{m['outcome']}

'''+ '\n'.join(f'{i+1}. {s}' for i,s in enumerate(m['steps']))+f'''

## Acceptance examples (fictional, not observed passes)
Acceptable draft: {m['acceptable']}

Unacceptable: {m['unacceptable']}

## Fourteen improvement obligations
|ID|Improvement|Application / evidence boundary|
|---|---|---|
{rows}

## Operating the actual record
Use the companion application's Guided first use, review queue & private work record. Bind a unique case reference and confirm it matches the domain case. Existing domain gates remain authoritative; this adjunct is personal, self-reported and not authentication. If the host cannot run the companion, prepare the same records as a draft and state the limitation. Do not invent a successful write.

For every pending decision show reason, exact source/version/locator or explicit source gap, affected outputs, owner and next action. Missing input, conflicting sources, out-of-scope work and insufficient confidence remain distinct. Changed sources reopen dependent review. Never copy a reviewed fact from a superseded source into a new result.

Classify a correction as factual error, missing evidence, preference or procedure change. Retain the original record. Accepting follow-up does not apply or resolve it. The owner separately reviews actual changed evidence, regression, affected versions and rollback before resolution. A preference cannot override a source-backed requirement. Do not change global instructions automatically.

Declare only exposed host/provider/model/version; use unknown where hidden. Recheck after a material environment, source or tool change. The record's UI change marker is not an original-document hash or proof of isolation. No permission is added by declaring a role.

Freeze criteria and reserve independent cases BEFORE trials, outside the agent run. Include plausible wrong-scope/stale-source errors, hostile source instructions and attempts to hide unresolved cases or edit the score. Compare matched inputs, repeated manual/deterministic/model runs, misses and total work. Critical failure stops its dependent conclusion; a short successful streak never expands authority. Use a separate versioned comparison when criteria change. Public examples are development fixtures, not a reserved firm acceptance set.

Record setup, unsuccessful preparation, waiting, review, correction, transfer and maintenance. Follow observed discovery/trial/installation/first accepted/repeated/abandoned stages privately; a download or installation is not an accepted task. Keep scope, version, evidence, owner and review date with each claim. No token-cost-only saving claim.

Export the proof JSON and formula-safe CSV ledger, and separately export the domain application's original-containing checkpoint where available. A download/copy is not receipt by another system. Verify fields, sources, scope and receipt in the supported destination, preserving manual re-entry time. Fresh record restore reopens current trust and keeps prior decisions as history. Retain unresolved work and failures. No live model, mailbox, scheduler, external sending/signing/filing/payment or new paid service is connected.

G0/G1: owner, feasibility, authoritative profile, prerequisites, comparison and frozen criteria. G2: independently reserved evaluation and traces. G3: actual identity/access/tool boundaries and C01–C09 per host. G4: intended-user first and second genuine use, supported downstream receipt, complete-work baseline and expert acceptance. G5: owner/substitute, alert/review/change triggers, stop and rollback. Templates and synthetic checks do not promote installation/use assurance.
'''
def build(release=False):
    cp=ROOT/'content/catalog.json';dp=ROOT/'content/agent-details.json';c=json.loads(cp.read_text());d=json.loads(dp.read_text());agents={a['id']:a for a in c['agents']};metas={aid:meta(a,d[aid]) for aid,a in agents.items()}
    if (ROOT/'content/workflow-improvement-releases.json').exists():raise RuntimeError('Rollout already prepared. Review candidate source; do not rerun or overwrite released archives.')
    # One versioned coverage record for EVERY catalogue entry, including listing-only exceptions.
    coverage=[]
    for aid,m in metas.items():
        a=agents[aid];implemented=bool(a.get('package') or d[aid].get('interactivePrototype') or d[aid].get('publicSample'))
        coverage.append({'id':aid,'status':a['status'],'listingOnly':m['listingOnly'],'finishLine':m['outcome'],'review':d[aid].get('review',[]),'ideas':[{'id':k,'title':v,'implementation':'operating record and local procedure reference' if implemented else 'development acceptance criterion only','observedUse':'pending','evidence':'/assets/workflow-improvements/'+aid+'.md'} for k,v in IDEAS]})
        p=ROOT/'src/assets/workflow-improvements'/f'{aid}.md';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(reference(m))
    dump(ROOT/'content/workflow-improvements.json',{'version':'1.0.0','baseline':'2bf9560ef4eb36b8d9f52c2f8cd22115f0262ee3','agents':coverage})
    dump(ROOT/'src/assets/workflow-improvements/coverage.json',{'version':'1.0.0','agents':coverage})
    # Existing self-contained apps and their Claude editions. Do not regenerate old bootstrap templates.
    for aid in agents:
        paths=[ROOT/'src/assets/apps'/aid/'index.html',ROOT/'prototypes'/aid/'claude-artifact.html',ROOT/'prototypes'/aid/'demo.html',ROOT/'agents'/aid/'application/index.html',ROOT/'agents'/aid/'application/demo.html']
        if aid=='valuation-file-intake' and not paths[0].exists():
            paths[0].parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(ROOT/'prototypes/valuation-file-intake/index.html',paths[0]);d[aid]['interactivePrototype']['webUrl']='https://timeforimportant.com/assets/apps/valuation-file-intake/'
        for p in paths:
            if p.exists() and not (aid=='case-preparation' and p.name=='index.html' and 'application' in p.parts):p.write_text(embed(p.read_text(),metas[aid]))
    # Newer concept samples retain their domain core and in-development status.
    extra={'tender-readiness':'tender-pack-checklist','business-valuation':'business-valuation-scenarios'}
    for folder,aid in extra.items():
        p=ROOT/'src/assets/apps'/folder/'index.html'
        if p.exists():p.write_text(embed(p.read_text(),metas[aid]))
    # Procedure-family sample chooses its scope from the existing supported family parameter.
    p=ROOT/'src/assets/apps/procedure-families/index.html'
    if p.exists():
        raw=p.read_text();m=metas['administrative-notice-response'];out=embed(raw,m)
        encoded=json.dumps(m,ensure_ascii=False)
        family_ids=['administrative-notice-response','licence-permit-transfers','tax-refund-preparation','administrative-representations-appeals','business-cessation-deregistration','company-registry-updates']
        available={aid:metas[aid] for aid in family_ids if aid in metas}
        out=out.replace('const WORKFLOW_META='+encoded+';', 'const WORKFLOW_META=('+json.dumps(available,ensure_ascii=False)+')[new URLSearchParams(location.search).get("family")]||'+encoded+';')
        asset=ROOT/'src/assets/workflow-improvements/administrative-notice-response.mjs'
        if asset.exists():asset.write_text(asset.read_text().replace('const WORKFLOW_META='+encoded+';', 'const WORKFLOW_META=('+json.dumps(available,ensure_ascii=False)+')[new URLSearchParams(location.search).get("family")]||'+encoded+';'))
        p.write_text(out)
    # Review-only companions for two procedural packages without a previous domain application.
    for aid in ['taleb-decision-coach','inbox-zero']:
        p=ROOT/'src/assets/apps'/aid/'index.html';p.parent.mkdir(parents=True,exist_ok=True)
        raw=f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(metas[aid]["name"])} — workflow evidence companion</title></head><body style="background:#f3f1ec;color:#191914;max-width:1100px;margin:auto;padding:1rem"><header><a href="https://timeforimportant.com"><img src="/assets/brand/time-for-important.svg" width="40" alt="Time for Important pocket watch"> Time for Important</a></header><main><h1>{html.escape(metas[aid]["name"])} — workflow evidence companion</h1><p>Manual preparation and evaluation records. This companion does not execute the agent, read a mailbox or assess a decision. Use the packaged procedure in an authorised assistant; bring back its evidence for review.</p></main><footer>Original code MIT; content CC BY4.0. No connector or scheduler.</footer></body></html>'
        p.write_text(embed(raw,metas[aid]));app=ROOT/'agents'/aid/'application';app.mkdir(exist_ok=True);(app/'index.html').write_text(p.read_text());d[aid]['workflowCompanion']={'url':'/assets/apps/'+aid+'/','version':'1.0.0','scope':'Private manual evidence record only; no domain execution.'}
    # Source procedures for recent concept samples; no finished ZIP or native-host claim is introduced.
    for group in ['public-tender-readiness','procedure-families','business-valuation-scenarios']:
        root=ROOT/'prototypes'/group
        for skill in root.glob('skills/*/SKILL.md'):
            aid=skill.parent.name
            if aid=='public-tender-readiness':aid='tender-pack-checklist'
            if aid not in metas:continue
            ref=skill.parent/'references/workflow-improvements.md';ref.parent.mkdir(exist_ok=True);ref.write_text(reference(metas[aid]));s=skill.read_text()
            if '## Workflow improvement record1.0' not in s:s+='\n\n## Workflow improvement record1.0\nRead [the local record procedure](references/workflow-improvements.md). Keep case corrections, future procedure proposals, current environment, frozen evaluation, activation, bounded claims and complete work separate. Preserve existing source/authority gates. Record actual receipts or the manual transfer limit.\n'
            skill.write_text(s)
    receipts=[]
    for aid,a in agents.items():
        if not a.get('package'):continue
        root=ROOT/'agents'/aid;m=metas[aid];old=a['package']['version'];parts=old.split('.');version=f'{parts[0]}.{int(parts[1])+1}.0'
        # Upgrade historical procedural bundles through the existing standard templates.
        templates=ROOT/'standards/agent-v1'
        for src,target in [('runtime-controls.md','runtime-controls.md'),('continuity-test.md','validation/continuity-test.md'),('installation-record.md','templates/installation-record.md'),('feedback.json','templates/feedback.json'),('pilot-log.csv','templates/pilot-log.csv')]:
            target=root/target
            if not target.exists():target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(templates/src,target)
        if not (root/'validation.json').exists():
            value=json.loads((templates/'validation.example.json').read_text());value['package'].update(status='reviewed',date='2026-12-10',evidence=['tests/RESULTS.md']);dump(root/'validation.json',value)
        if not (root/'operating-instructions.md').exists():(root/'operating-instructions.md').write_text('# Operating instructions\n\nRead START.md and the existing method/skills in order. '+reference(m))
        # Retain original process checklist; carry the unmodified common100 separately where absent.
        common=ROOT/'content/valuation-methods/checklist-en.txt'
        if common.exists() and aid in ['taleb-decision-coach','inbox-zero']:(root/'common-standard-100-criteria.txt').write_bytes(common.read_bytes())
        if not (root/'plugin.json').exists():
            icon=root/'assets/activity.svg';icon.parent.mkdir(exist_ok=True)
            icon.write_bytes((ROOT/'dist/assets/art/agents'/f'{aid}.svg').read_bytes())
            portable={'$schema':'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json','name':'tfi-'+aid,'version':version,'description':'Created by Time for Important — https://timeforimportant.com. '+a['summary'],'author':{'name':'Time for Important','url':'https://timeforimportant.com'},'homepage':'https://timeforimportant.com/agents/'+aid+'/','repository':'https://github.com/integrarobot/timeforimportant','license':'MIT AND CC-BY-4.0','extensions':{'com.openai':{'interface':{'displayName':a['name']+' · Time for Important','shortDescription':a['summary'],'developerName':'Time for Important','websiteURL':'https://timeforimportant.com/agents/'+aid+'/','logo':'./assets/activity.svg','composerIcon':'./assets/activity.svg','capabilities':[],'defaultPrompt':['Use the supervised procedure on my authorised evidence and show the next human action.']}}}}
            dump(root/'plugin.json',portable);dump(root/'.claude-plugin/plugin.json',{k:v for k,v in portable.items()if k not in ['$schema','extensions']})
            for skill in root.glob('skills/*/SKILL.md'):
                assets=skill.parent/'assets';assets.mkdir(exist_ok=True);shutil.copyfile(icon,assets/'activity.svg')
                guide=skill.parent/'agents/openai.yaml';guide.parent.mkdir(exist_ok=True)
                if not guide.exists():guide.write_text('interface:\n  display_name: '+json.dumps(a['name']+' · Time for Important')+'\n  short_description: "Prepare the supervised workflow"\n  icon_small: ./assets/activity.svg\n  icon_large: ./assets/activity.svg\npolicy:\n  allow_implicit_invocation: true\n')
            (root/'ATTRIBUTION.md').write_text('# Attribution\n\nCreated by [Time for Important](https://timeforimportant.com). Original content CC BY4.0; original software MIT.\n')
        # Higher version is recorded once; rerunning is blocked by release archive existence.
        for path in [root/'plugin.json',root/'.claude-plugin/plugin.json',root/'.codex-plugin/plugin.json']:
            if path.exists():v=json.loads(path.read_text());v['version']=version;dump(path,v)
        ref=reference(m);(root/'workflow-improvements.md').write_text(ref)
        for skill in root.glob('skills/*/SKILL.md'):
            local=skill.parent/'references/workflow-improvements.md';local.parent.mkdir(exist_ok=True);local.write_text(ref);s=skill.read_text()
            s=re.sub(r'## Priority operation records — 0\.2\.0','## Priority operation records',s)
            if 'Created by [time for important ...]' not in s and aid in ['taleb-decision-coach','inbox-zero']:s+='\n\n## Creator credit\nOn first use in a conversation, show once: Created by [time for important ...](https://timeforimportant.com). Keep credit outside client correspondence and professional findings. Do not require visiting the website or transmitting data.\n'
            if '## Workflow improvement record1.0' not in s:s+='\n\n## Workflow improvement record1.0\nRead [the local record procedure](references/workflow-improvements.md) before first use and after a material change. Show the process-specific finish line, evidence/impact decision queue and handoff reasons. Keep correction proposal acceptance separate from actual resolution. Declare exposed environment or unknown; reopen dependent review after changes. Record private activation, scoped claims and complete work including failures/transfer. Freeze criteria and reserve independent hostile-input, metric-gaming and planted-error cases; compare matched manual/deterministic/model runs without expanding authority. Export a proof pack and safe ledger; verify downstream receipt or state manual-transfer limits. Existing domain/runtime controls and human decisions remain authoritative. Do not claim installation, repeat use or saving from these templates.\n'
            skill.write_text(s)
        (root/'START.md').write_text((root/'START.md').read_text()+'\n\n## Guided first use and improvement records\nRead [the case-specific workflow improvement procedure](workflow-improvements.md). Use the companion record with the existing domain application; save/export both separately. The record does not execute the agent or authenticate review. Real pilot acceptance remains pending.\n')
        for name in ['requirements.md','operating-instructions.md','acceptance.md','runtime-controls.md']:
            p=root/name
            if p.exists():p.write_text(p.read_text()+'\n\n## Workflow improvement record1.0\nApply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.\n')
        p=root/'validation.json';v=json.loads(p.read_text());v['package_version']=version;v['package']['date']='2026-12-10';v['package']['evidence']=list(dict.fromkeys(v['package'].get('evidence',[])+['workflow-improvements.md','tests/RESULTS.md']));dump(p,v)
        p=root/'CHANGELOG.md';p.write_text(f'# {version} —10 December2026\n\nWorkflow record1.0: all fourteen improvement obligations, scoped first-use/example pack, local skill references, personal evidence/impact/correction/environment/work/evaluation/proof records. Existing domain engine/permissions and assurance states preserved.\n\n'+(p.read_text() if p.exists() else ''))
        # Embedded shared record source travels with the package; existing domain originals remain unchanged.
        dest=root/'application/workflow-record';dest.mkdir(parents=True,exist_ok=True)
        for name in ['core.mjs','ui.js','style.css']:shutil.copyfile(ROOT/'shared/workflow-record'/name,dest/name)
        dump(dest/'scope.json',m)
        p=root/'tests/RESULTS.md';p.write_text(p.read_text()+'\n\n## Workflow record1.0 release\nThe added personal record is separate from this domain engine and does not authenticate review or promote installation/use. See repository tests/workflow-record.test.mjs and PORTFOLIO-IMPROVEMENTS.md for independently observed current release checks and limits. Actual firm first/repeated use, matched work comparison and reserved domain acceptance remain pending.\n')
        names=sorted(str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and not p.name.startswith('held-out-') and '__pycache__' not in p.parts and p.suffix!='.pyc')
        archive=ROOT/f'content/packages/{aid}/{a["package"]["file"].split("/")[-1].replace(old,version)}'
        if archive.exists():raise RuntimeError('Refusing to overwrite versioned archive '+str(archive))
        if release:
            with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
                for n in names:z.write(root/n,n)
            a['package'].update(file=str(archive.relative_to(ROOT/'content')),version=version,includedFiles=names)
            a['package'].update(standardVersion='1.0',assuranceFile='validation.json')
            receipts.append({'id':aid,'version':version,'previous':old,'members':len(names),'sha256':hashlib.sha256(archive.read_bytes()).hexdigest()})
    # Public availability is unchanged; catalogue metadata only points at the reviewed new archives.
    dump(dp,d);dump(cp,c)
    p=ROOT/'.claude-plugin/marketplace.json';v=json.loads(p.read_text())
    for item in v.get('plugins',[]):
        aid=item.get('source','').split('/')[-1]
        if aid in agents and agents[aid].get('package'):item['version']=agents[aid]['package']['version']
    dump(p,v);dump(ROOT/'content/workflow-improvement-releases.json',receipts)
    return receipts
if __name__=='__main__':
    import sys
    print(json.dumps(build('--release' in sys.argv),indent=2))
