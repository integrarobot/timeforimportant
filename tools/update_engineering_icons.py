"""Publish the engineering plugins' presentation-only PNG icon release.
Original software MIT. Never overwrite an existing versioned archive.
"""
from pathlib import Path
import hashlib,json,shutil,zipfile
R=Path(__file__).resolve().parents[1]
VERSION='0.2.2'
IDS=['planning-permission-applications','construction-site-records']
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def main():
 c=json.loads((R/'content/catalog.json').read_text());market=json.loads((R/'.claude-plugin/marketplace.json').read_text())
 for aid in IDS:
  a=next(a for a in c['agents']if a['id']==aid);root=R/'agents'/aid
  dest=R/'content/packages'/aid/(a['name'].replace(' ','-')+'-'+VERSION+'-time-for-important.zip')
  if dest.exists():raise SystemExit('Immutable release exists: '+str(dest))
  png=R/'src/assets/plugin-icons'/(aid+'.png')
  for folder in [root/'assets',root/'skills'/aid/'assets']:shutil.copyfile(png,folder/'icon.png')
  for name in ['plugin.json','.codex-plugin/plugin.json','.claude-plugin/plugin.json']:
   p=root/name;v=json.loads(p.read_text());v['version']=VERSION
   if name=='plugin.json':interface=v['extensions']['com.openai']['interface']
   elif name.startswith('.codex'):interface=v['interface']
   else:interface=None;v['icon']='./assets/icon.png'
   if interface:
    interface['logo']='./assets/icon.png';interface['composerIcon']='./assets/icon.png'
   dump(p,v)
  p=root/'skills'/aid/'agents/openai.yaml';p.write_text(p.read_text().replace('./assets/icon.svg','./assets/icon.png'))
  p=root/'START.md';p.write_text(p.read_text().replace('0.2.1',VERSION))
  p=root/'CHANGELOG.md';p.write_text(p.read_text().replace('# Changes\n','# Changes\n\n## '+VERSION+' — 2026-12-11\nRe-upload the complete package through the native web editor to register the approved PNG artwork for plugin and skill icons. Preserve procedure, application0.1.0, permissions and assurance stages. Host rendering is verified separately.\n',1))
  p=root/'validation.json';v=json.loads(p.read_text());v['package_version']=VERSION;dump(p,v)
  p=root/'tests/RESULTS.md';p.write_text(p.read_text()+'\nPresentation-only0.1.3:512px PNG assets rendered from the approved original catalogue SVGs and visually inspected. Plugin and skill manifests reference contained PNGs. Method/application/permissions and pending installation/use assurance are unchanged. Actual host rendering is recorded separately in the delivery status.\n')
  files=sorted(p.relative_to(root).as_posix()for p in root.rglob('*')if p.is_file()and '__pycache__'not in p.parts)
  with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED)as z:
   for name in files:z.write(root/name,name)
  with zipfile.ZipFile(dest)as z:
   assert z.testzip()is None
   for name in files:assert z.read(name)==(root/name).read_bytes()
  a['package'].update(file=str(dest.relative_to(R/'content')),version=VERSION,includedFiles=files)
  next(p for p in market['plugins']if p['name']=='tfi-'+aid)['version']=VERSION
  print(aid,hashlib.sha256(dest.read_bytes()).hexdigest())
 dump(R/'content/catalog.json',c);dump(R/'.claude-plugin/marketplace.json',market)
if __name__=='__main__':main()
