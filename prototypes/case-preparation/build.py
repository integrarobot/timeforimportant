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
    exports=re.findall(r'export (?:const|function) (\w+)',core)
    embedded_core=re.sub(r'\bexport (?=(?:const|function) )','',core)
    script=embedded_core+'\nconst Core={'+','.join(exports)+'};\n'+ui.replace("import * as Core from './core.mjs';",'')
    data_brand='data:image/svg+xml;base64,'+base64.b64encode(brand).decode()
    data_font='data:font/woff;base64,'+base64.b64encode(font).decode()
    demo=shell.replace('__MODE__','demo').replace('__BRAND__',data_brand).replace('__STYLE__','<style>'+css.replace('__FONT__',data_font)+'</style>').replace('__SCRIPT__','<script type="module">'+script.replace('</script','<\\/script')+'</script>')
    (ROOT/'demo.html').write_text(demo)
    claude=demo.replace(data_brand,'https://timeforimportant.com/assets/brand/time-for-important.svg').replace(data_font,'https://timeforimportant.com/assets/fonts/Average-Regular.woff')
    (ROOT/'claude-artifact.html').write_text(claude)
    target=REPO/'src/assets/apps/case-preparation/index.html'
    target.parent.mkdir(parents=True,exist_ok=True);target.write_text(demo.replace(data_brand,'/assets/brand/time-for-important.svg'))
    return exports
if __name__=='__main__':
    print('Built private runtime HTML, browser demonstration and Claude artifact from one shared engine. Exports:',', '.join(build()))
