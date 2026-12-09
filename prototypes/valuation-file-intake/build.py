from pathlib import Path
import base64
root=Path(__file__).resolve().parent
repo=root.parent.parent
font=base64.b64encode((repo/'src/assets/fonts/Average-Regular.woff').read_bytes()).decode()
art=base64.b64encode((root/'illustration.svg').read_bytes()).decode()
style=(root/'source/style.css').read_text()
core=(root/'source/core.js').read_text().replace('</script','<\\/script')
ui=(root/'source/ui.js').read_text().replace('</script','<\\/script')
html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Valuation File Intake — time for important ...</title><meta name="description" content="A review-assisted workspace for valuation case documents. Organise files, check requirements and prepare a clear handoff."><meta name="theme-color" content="#f3f1ec"><style>@font-face{font-family:Average;src:url(data:font/woff;base64,@@FONT@@) format('woff');font-weight:400;font-display:swap;}@@STYLE@@</style></head>
<body><header class="topbar"><a class="brand" href="https://timeforimportant.com" target="_blank" rel="noopener noreferrer">time for important ...</a><div class="top-actions"><span class="prototype" id="prototype">Interactive prototype · 0.1.0</span><div class="lang" aria-label="Language"><button id="en" data-action="language" data-lang="en" aria-pressed="true">EN</button><button id="es" data-action="language" data-lang="es" aria-pressed="false">ES</button></div></div></header>
<main class="container"><section class="intro"><div id="intro-copy"></div><img class="intro-art" src="data:image/svg+xml;base64,@@ART@@" alt="" width="128" height="128"></section><div id="workspace" class="workspace"></div><footer class="foot"><span class="storage" id="storage-status"></span><span id="footer-copy"></span><a href="https://timeforimportant.com" target="_blank" rel="noopener noreferrer">timeforimportant.com</a></footer></main>
<dialog id="dialog" aria-labelledby="dialog-title"><div class="dialog-head"><h2 id="dialog-title"></h2><button data-action="close" aria-label="Close / Cerrar">×</button></div><div class="dialog-body" id="dialog-body"></div></dialog><div class="toast hidden" id="toast" role="status" aria-live="polite"></div>
<script>@@CORE@@</script><script>@@UI@@</script></body></html>'''
html=html.replace('@@FONT@@',font).replace('@@STYLE@@',style).replace('@@ART@@',art).replace('@@CORE@@',core).replace('@@UI@@',ui)
(root/'index.html').write_text(html)
print(f'Built self-contained artifact: {len(html.encode()):,} bytes')
# Retain the embedded font's licence with the standalone distribution.
licence=(repo/'src/assets/fonts/Average-OFL.txt').read_text()
notice='<!-- Original code MIT; original content and illustration CC BY 4.0, Time for Important — Javier Martín.\nEmbedded font licence:\n'+licence.replace('-->','-- >')+'\n-->\n'
(root/'index.html').write_text(html.replace('<body>',notice+'<body>',1))
# Claude accepts Google Fonts; the readable publication avoids binary blobs in model context.
svg=(root/'illustration.svg').read_text()
native=html.replace('Valuation File Intake — time for important ...','Valuation File Intake — Time for Important',1)
native=native.replace('@font-face{font-family:Average;src:url(data:font/woff;base64,'+font+") format('woff');font-weight:400;font-display:swap;}","@import url('https://fonts.googleapis.com/css2?family=Average&display=swap');")
old='<img class="intro-art" src="data:image/svg+xml;base64,'+art+'" alt="" width="128" height="128">'
native=native.replace(old,'<div class="intro-art" aria-hidden="true">'+svg+'</div>')
# All adjacent markup tags in this application are in HTML or JS template literals.
native=native.replace('><','>\n<')
native=native.replace(style,style.replace('}', '}\n'))
native=native.replace('<body>',notice+'<body>',1)
import re
native=re.sub(r'(<path\b[^>]*\bd=")([^"]+)(")',lambda m:m[1]+m[2].replace('M','\nM')+m[3],native)
native=native.replace('}else if','}\nelse if')
(root/'claude-artifact.html').write_text(native)
print('Claude publication:',len(native.encode()),'bytes;',len(native.splitlines()),'lines; longest line',max(map(len,native.splitlines())))
