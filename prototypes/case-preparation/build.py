"""Build both editions from the same core and UI. No private records are included."""
from pathlib import Path
import base64, re
ROOT=Path(__file__).resolve().parent
REPO=ROOT.parents[1]
def build():
    brand=(REPO/'src/assets/brand/time-for-important.svg').read_bytes()
    font=(REPO/'src/assets/fonts/Average-Regular.woff').read_bytes()
    shell=(ROOT/'source/shell.html').read_text()
    css=(ROOT/'source/style.css').read_text()
    core=(ROOT/'source/core.mjs').read_text()
    ui=(ROOT/'source/ui.js').read_text()
    (ROOT/'brand.svg').write_bytes(brand)
    (ROOT/'font.woff').write_bytes(font)
    private=shell.replace('__MODE__','private').replace('__STYLE__','<link rel="stylesheet" href="/source/style.css">').replace('__BRAND__','/brand.svg').replace('__SCRIPT__','<script type="module" src="/source/ui.js"></script>')
    # Private CSS uses an origin-local font; source stays reusable for the embedded editions.
    (ROOT/'runtime.css').write_text(css.replace('__FONT__','/font.woff'))
    private=private.replace('/source/style.css','/runtime.css')
    (ROOT/'index.html').write_text(private)
    core=core.replace("import * as Ops from './operations.mjs';",'')
    models=(ROOT/'source/process-models.mjs').read_text().replace('export const MODELS','const MODELS')
    engine=(ROOT/'source/process-engine.mjs').read_text()
    engine_exports=re.findall(r'export (?:const|function) (\w+)',engine)
    engine=re.sub(r'^export ', '',engine,flags=re.M)
    ops=(ROOT/'source/operations.mjs').read_text()
    ops=re.sub(r'^import .*?;\n|^export \{MODELS\};\n','',ops,flags=re.M)
    ops_exports=re.findall(r'export (?:const|function) (\w+)',ops)
    ops=re.sub(r'^export ', '',ops,flags=re.M)
    shared="const Ops=(()=>{"+models+"\nconst Engine=(()=>{"+engine+"\nreturn {"+','.join(engine_exports)+"};})();\nconst {validateData,analyse}=Engine;\n"+ops+"\nreturn {MODELS,"+','.join(ops_exports)+"};})();\n"
    exports=re.findall(r'export (?:const|function) (\w+)',core)
    embedded_core=re.sub(r'\bexport (?=(?:const|function) )','',core)
    script=shared+embedded_core+'\nconst Core={'+','.join(exports)+'};\n'+ui.replace("import * as Core from './core.mjs';",'').replace("import * as Ops from './operations.mjs';",'')
    data_brand='data:image/svg+xml;base64,'+base64.b64encode(brand).decode()
    data_font='data:font/woff;base64,'+base64.b64encode(font).decode()
    font_notice='\n'.join(line.rstrip() for line in (REPO/'src/assets/fonts/Average-OFL.txt').read_text().splitlines())
    embedded_css='/* Bundled Average font: complete SIL OFL 1.1 notice.\n'+font_notice+'\n*/\n'+css.replace('__FONT__',data_font)
    demo=shell.replace('__MODE__','demo').replace('__BRAND__',data_brand).replace('__STYLE__','<style>'+embedded_css+'</style>').replace('__SCRIPT__','<script type="module">'+script.replace('</script','<\\/script')+'</script>')
    (ROOT/'demo.html').write_text(demo)
    # Claude's frame blocks normal downloads/dialogs. Keep the same engine,
    # embed the brand/font and provide explicit text transfer inside the page.
    original_download=next(line for line in script.splitlines() if line.startswith('function download('))
    text_download=r'''function download(name,body,type='application/json'){const binary=body instanceof Uint8Array,value=binary?bytes64(body):String(body);modal('<h2>'+esc(binary?'Copy retained original bytes':'Copy private output')+'</h2><p>'+esc(name)+'</p><p class="hint">'+(binary?'These are the exact retained original bytes in base64. The private/standalone edition supports ordinary file download.':'Copy the text and save it in an authorised private location. Case JSON includes original bytes and can be restored using Restore case text.')+'</p><label>Private output<textarea id="handoff-output" rows="16" readonly>'+esc(value)+'</textarea></label><button id="copy-handoff">Copy output</button>');}'''
    adapter=r'''
document.addEventListener('click',e=>{if(e.target.closest('#restore-paste'))modal('<h2>Restore case text</h2><p>Paste a complete exported case bundle. Original bytes are checked. Existing cases are preserved; imported approvals and version decisions require fresh review.</p><form id="artifact-restore"><label>Private case JSON<textarea name="bundle" rows="14" required></textarea></label><label class="check"><input type="checkbox" required>I confirm this restoration and understand that current reviews are reset.</label><button class="primary">Restore this case</button></form>');});
document.addEventListener('submit',async e=>{if(e.target.id!=='artifact-restore')return;e.preventDefault();try{const raw=new FormData(e.target).get('bundle');if(raw.length>43*1024*1024)throw Error('Case bundle exceeds the import limit.');await restoreBundle(JSON.parse(raw));$('#modal').close();notify('Case restored. Reconfirm the applicable requirements and documents.');}catch(error){fail(error);}});
'''
    claude_script=script.replace(original_download,text_download).replace('>Download original</button>','>Copy original bytes</button>')+adapter
    claude=shell.replace('__MODE__','demo').replace('__BRAND__',data_brand).replace('__STYLE__','<style>'+embedded_css+'</style>').replace('__SCRIPT__','<script type="module">'+claude_script.replace('</script','<\\/script')+'</script>')
    claude=claude.replace('<label class="button">Restore case bundle','<button id="restore-paste">Restore case text</button><label hidden class="button">Restore case bundle')
    (ROOT/'claude-artifact.html').write_text(claude)
    target=REPO/'src/assets/apps/case-preparation/index.html'
    target.parent.mkdir(parents=True,exist_ok=True);target.write_text(demo.replace(data_brand,'/assets/brand/time-for-important.svg'))
    return exports
if __name__=='__main__':
    print('Built private runtime HTML, browser demonstration and Claude artifact from one shared engine. Exports:',', '.join(build()))
