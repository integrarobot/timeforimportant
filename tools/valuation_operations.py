"""Build Case Preparation 0.2.0 from reviewed current sources; original code MIT."""
from pathlib import Path
import hashlib,importlib.util,json,shutil,sys,zipfile
ROOT=Path(__file__).resolve().parents[1]
AGENT=ROOT/'agents/case-preparation'
APP=ROOT/'prototypes/case-preparation'
VERSION='0.2.0'
def build():
    if json.loads((AGENT/'plugin.json').read_text())['version']!=VERSION:raise SystemExit('Review the current package version before rebuilding.')
    spec=importlib.util.spec_from_file_location('case_app_build',APP/'build.py');module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);module.build()
    for name in ('server.mjs','index.html','runtime.css','brand.svg','font.woff','demo.html','README.md','THIRD-PARTY-NOTICES.md','Average-OFL.txt'):shutil.copyfile(APP/name,AGENT/'application'/name)
    shutil.copytree(APP/'source',AGENT/'application/source',dirs_exist_ok=True)
    models=json.loads((ROOT/'content/valuation-methods/methods.json').read_text())
    assert json.loads((AGENT/'references/process-methods.json').read_text())==[m for m in models if m['id']!='missing-document-review']
    assert len(json.loads((AGENT/'references/original-checklist.json').read_text()))==100
    print('Built the current private, standalone and Claude editions. Historical ZIPs unchanged.')
def release():
    dest=ROOT/f'content/packages/case-preparation/Case-Preparation-{VERSION}-time-for-important.zip'
    if dest.exists():raise SystemExit('Released filename exists. Never overwrite an issued ZIP.')
    files=sorted(p.relative_to(AGENT).as_posix() for p in AGENT.rglob('*') if p.is_file() and not p.name.startswith('held-out-') and '__pycache__' not in p.parts and p.suffix!='.pyc')
    assert not any('__pycache__' in n or n.endswith('.pyc') or 'held-out-' in n for n in files)
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
        for name in files:z.write(AGENT/name,name)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None and sorted(z.namelist())==files
        for name in files:assert z.read(name)==(AGENT/name).read_bytes()
    path=ROOT/'content/catalog.json';c=json.loads(path.read_text());a=next(a for a in c['agents'] if a['id']=='case-preparation');a['package'].update(file=str(dest.relative_to(ROOT/'content')),version=VERSION,includedFiles=files)
    a['package']['launchInstruction']='Read START.md. Recover one authorised case bundle. Use the intake, document-review and daily-operations skills on that same scope. Prepare source-linked observations or exact process CSV for explicit preview and saving. No approval, sending, appointment, valuation, invoice issue or scheduler is delegated. Report actual saving receipts or manual-transfer limits.'
    path.write_text(json.dumps(c,indent=2,ensure_ascii=False)+'\n')
    print(len(files),'ZIP members; SHA-256',hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':
    build()
    if '--release' in sys.argv:release()
