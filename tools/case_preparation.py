"""Build the curated Case Preparation sources and immutable versioned release. MIT."""
from pathlib import Path
import json, shutil, sys, zipfile, hashlib
ROOT=Path(__file__).resolve().parents[1]
AGENT=ROOT/'agents/case-preparation'
APP=ROOT/'prototypes/case-preparation'
VERSION='0.5.1'
APP_VERSION='0.5.0'
def put(name,text):
    p=AGENT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text.strip()+'\n')
def build():
    # The reviewed agent files are authoritative. Never regenerate them from an
    # old bootstrap template or reset the current artwork/creator attribution.
    manifest=json.loads((AGENT/'plugin.json').read_text())
    if manifest['version']!=VERSION:raise SystemExit('Review plugin version before building.')
    sys.path.insert(0,str(APP));import build as app_build;app_build.build()
    app=AGENT/'application';app.mkdir(exist_ok=True)
    for name in ('server.mjs','preflight.mjs','index.html','runtime.css','brand.svg','font.woff','demo.html','README.md','THIRD-PARTY-NOTICES.md','Average-OFL.txt'):shutil.copyfile(APP/name,app/name)
    shutil.copytree(APP/'source',app/'source',dirs_exist_ok=True)
    diagram()
    details=json.loads((ROOT/'content/agent-details.json').read_text())
    item=details['case-preparation'];item['interactivePrototype']['version']=APP_VERSION
    item['interactivePrototype']['summary']='Guided setup and one native case record with selected task context, frozen comparisons, linked work and reviewer-reported hashed handoff. The same engine powers the private local runtime. Agent exchange remains manual.'
    item['workflowDiagram']['textSteps']=['Recover one common case; follow the guided route and confirm applicable requirements.','Retain/read originals. The decision queue links each uncertainty to its source and affected observations.','People resolve current versions and review or reject observations. Superseded evidence cannot keep a case ready.','Record environment checks and correction outcomes. Administrative acceptance and daily-process output review remain separate decisions.','Prepare task context and a hashed handoff; record observed work and receipts in the same case backup. Recover open work; imports require fresh review.']
    item['workflowDiagram']['alt']='Guided case preparation: current-source review, pending decisions, environment/correction checks, human acceptance, handoff and recovery.'
    item['workflowDiagram']['summary']='One common case, explicit source/impact decisions, reviewed corrections and recoverable handoff.'
    (ROOT/'content/agent-details.json').write_text(json.dumps(details,indent=2,ensure_ascii=False)+'\n')
def diagram():
    import workflow_visual as w
    spec={'title':'From incoming documents to one prepared case','subtitle':'Case Preparation · Shared intake and gap review · Professional valuation and delivery remain separate','stages':[('Follow the guided route','Recover one case, confirm its scope and checklist source/version.','start','context','Context'),('Retain the originals','Keep bytes, hashes and reading coverage. People resolve association and current versions.','documents','input','Evidence'),('Review case work','Resolve evidence/impact decisions. Run the eight existing daily processes separately in this case.','analysis','process','Shared case work'),('Ready for handoff?','Current evidence, correction outcomes and declared environment checked? A reviewer decides.','decision','human','Human authority'),('Export and continue','YES: hashed handoff and original-containing backup, including complete work, trials and receipt reports.','output','output','Recoverable result')],'exceptions':[('Identity or reading is uncertain','Keep pending. Manual reading needs an original check and an explicit resolution.'),('No → obtain evidence','Unknown conditions, missing reviews or conflicting versions prevent acceptance.'),('Evidence or environment changes','Reopen dependent acceptance. Superseded-source observations need rejection or replacement.')],'continuity':[('Commit → read back','Local SQLite or demo IndexedDB. Conflicting revision? Reload; never overwrite silently.'),('Recover → preserve open work','A fresh execution restores originals and pending work. Corrupt state blocks mutation.'),('Export → review imports','Verify original bytes. Reset imported trust. Manual agents; no sending, valuation or triggers.')]}
    w.SPECS['case-preparation']=spec
    svg=w.reviewed_diagram('case-preparation',(ROOT/'src/assets/fonts/Average-Regular.woff').read_bytes())
    put('Case-Preparation-workflow.svg',svg)
    target=ROOT/'src/assets/packages/case-preparation';target.mkdir(parents=True,exist_ok=True);(target/'Case-Preparation-workflow.svg').write_text(svg)
def release():
    names=sorted(str(p.relative_to(AGENT)) for p in AGENT.rglob('*') if p.is_file() and not p.name.startswith('held-out-') and '__pycache__' not in p.parts and p.suffix!='.pyc');destination=ROOT/f'content/packages/case-preparation/Case-Preparation-{VERSION}-time-for-important.zip';destination.parent.mkdir(parents=True,exist_ok=True)
    if destination.exists():raise SystemExit('Versioned ZIP already exists. Review before changing an unreleased file; never overwrite a published archive.')
    with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED) as z:
        for name in names:z.write(AGENT/name,name)
    with zipfile.ZipFile(destination) as z:
        assert sorted(z.namelist())==names
        for name in names:assert z.read(name)==(AGENT/name).read_bytes()
    catalogue=json.loads((ROOT/'content/catalog.json').read_text());a=next(a for a in catalogue['agents'] if a['id']=='case-preparation');a['status']='available';a['package']={**(a.get('package') or {}),'file':str(destination.relative_to(ROOT/'content')),'version':VERSION,'startFile':'START.md','includedFiles':names,'requiredTools':['Authorised originals and an approved source-backed requirements profile','Node.js 24+ and a protected local directory for the private application; browser demo uses personal storage','Actual Claude/ChatGPT host file tools for the supervised skills; manual case/proposal exchange'],'launchInstruction':'Read START.md. Use the intake, document-review and daily-operations skills on the same authorised case bundle. Show source coverage, missing evidence, versions and pending human decisions. Prepare only unsent drafts and unreviewed proposals; do not approve, send, sign, value property or schedule work. Save and read back through the actual authorised private runtime, or state the manual transfer limit.','standardVersion':'1.0','assuranceFile':'validation.json'};(ROOT/'content/catalog.json').write_text(json.dumps(catalogue,indent=2,ensure_ascii=False)+'\n');print('Package',len(names),'members; SHA-256',hashlib.sha256(destination.read_bytes()).hexdigest())
if __name__=='__main__':
    build()
    if '--release' in sys.argv:release()
