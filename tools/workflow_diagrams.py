"""Workflow artwork for every agent; original content CC BY 4.0, code MIT."""
import base64
from html import escape as e
from pathlib import Path
import textwrap
import xml.etree.ElementTree as ET

INK = '#191914'
PAPER = '#f3f1ec'
TINT = '#ebe8e0'
MUTED = '#6e6c63'
CONNECTOR = '#77766d'
# Warm, low-saturation fills complement the site's paper-and-ink typography.
# These roles are shared by generated concepts and reviewed downloadable SVGs.
PALETTE = {
    'context': ('#e7edf3', '#8295a5'),
    'input': ('#e5eeea', '#80988b'),
    'process': ('#ece7f1', '#9c89aa'),
    'output': ('#e8edde', '#87966e'),
    'human': ('#f4ead5', '#ae945e'),
    'state': ('#e6e5e0', '#929087'),
    'exception': ('#f2e3dc', '#b28b76'),
}

def role_rect(svg, x, y, w, h, role):
    fill, stroke = PALETTE[role]
    svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" data-workflow-role="{role}" fill="{fill}" stroke="{stroke}" stroke-width="1.3"/>')


def svg_start(width, height, title, description, font):
    face = base64.b64encode(font).decode('ascii')
    notice='\n'.join(line.rstrip() for line in (Path(__file__).resolve().parents[1]/'src/assets/fonts/Average-OFL.txt').read_text(encoding='utf-8').splitlines())
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block;max-height:100vh" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{e(title)}</title><desc id="desc">{e(description)}</desc><metadata>{e(notice)}</metadata>',
            '<defs><style>@font-face{font-family:Average;src:url(data:font/woff;base64,'+face+')}text{font-family:Average,serif}</style>',
            f'<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{CONNECTOR}"/></marker></defs>',
            f'<rect width="{width}" height="{height}" fill="{PAPER}"/>']

def text(svg, x, y, value, size=22, width=80, anchor='start', fill=INK):
    lines = textwrap.wrap(value, width=width, break_long_words=False, break_on_hyphens=False) or ['']
    spans = ''.join(f'<tspan x="{x}" dy="{0 if i==0 else size*1.3}">{e(line)}</tspan>' for i,line in enumerate(lines))
    svg.append(f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{fill}">{spans}</text>')
    return len(lines)*size*1.3

def box(svg,x,y,w,h,title,body,shade=False,size=22,role="process"):
    role_rect(svg,x,y,w,h,role)
    text(svg,x+22,y+42,title,28,width=max(20,int((w-44)/14)))
    text(svg,x+22,y+79,body,size,width=max(16,int((w-44)/(size*.55))))

def arrow(svg, points, dashed=False):
    svg.append('<polyline points="'+' '.join(f'{x},{y}' for x,y in points)+f'" fill="none" stroke="{CONNECTOR}" stroke-width="1.6"'+(' stroke-dasharray="7 6"' if dashed else '')+' marker-end="url(#arrow)"/>')

def asset_path(url, root):
    if not isinstance(url,str) or not url.startswith('/assets/') or '..' in Path(url).parts:
        raise ValueError('workflow asset must be a local /assets/ URL')
    path=Path(root)/'src'/url.lstrip('/')
    if not path.is_file():raise ValueError('workflow asset not found: '+url)
    # macOS can resolve differently cased names that fail on the Linux publisher.
    current=Path(root)/'src'
    for part in url.lstrip('/').split('/'):
        if part not in {child.name for child in current.iterdir()}:
            raise ValueError('workflow asset filename case mismatch: '+url)
        current=current/part
    return path

def validate_workflow(agent,details,root):
    if details.get('listingOnly'):
        if agent.get('package') or agent['status'] != 'in-development':
            return ['listing-only agent '+agent['id']+' must remain in development without a package']
        return []
    errors=[]
    steps=details.get('workflow')
    if not isinstance(steps,list) or not steps or any(not isinstance(s,str) or not s.strip() for s in steps):
        errors.append('agent '+agent['id']+' needs actual workflow steps for its diagram')
    diagram=details.get('workflowDiagram')
    if agent['status']=='available' and not diagram:
        errors.append('available agent '+agent['id']+' needs a reviewed workflowDiagram')
    if diagram:
        try:
            if not isinstance(diagram,dict):raise ValueError('workflowDiagram must be an object')
            path=asset_path(diagram.get('src'),root)
            element=ET.parse(path).getroot()
            if not element.tag.endswith('svg'):raise ValueError('workflow artwork must be SVG')
            if not diagram.get('alt') or not diagram.get('summary'):raise ValueError('workflow needs descriptive alt text and summary')
            for item in diagram.get('downloads',[]):asset_path(item['href'],root)
        except (ValueError,TypeError,KeyError,ET.ParseError) as exc:
            errors.append('agent '+agent['id']+': '+str(exc))
    return errors

def concept_diagram(agent,details,font):
    from workflow_visual import concept_diagram as semantic_concept
    return semantic_concept(agent,details,font)


def prepare_workflows(out,agents,details,root):
    font=(Path(root)/'src/assets/fonts/Average-Regular.woff').read_bytes()
    for agent in agents.values():
        entry=details[agent['id']]
        if entry.get('listingOnly'):
            continue
        diagram=entry.get('workflowDiagram')
        if diagram:
            diagram=dict(diagram)
            element=ET.parse(asset_path(diagram['src'],root)).getroot()
            _,_,w,h=map(float,element.attrib['viewBox'].split())
            diagram.update(width=int(w),height=int(h))
        else:
            svg,w,h,alt=concept_diagram(agent,entry,font)
            url='/assets/workflows/'+agent['id']+'.svg'
            path=Path(out)/url.lstrip('/');path.parent.mkdir(parents=True,exist_ok=True);path.write_text(svg,encoding='utf-8')
            diagram={'src':url,'width':w,'height':h,'alt':alt,'summary':'Illustrated intended workflow. This agent is still in development.','downloads':[]}
        diagram.setdefault('textSteps',entry['workflow'])
        entry['_workflowDiagram']=diagram

def taleb_diagram(font):
    from workflow_visual import reviewed_diagram
    return reviewed_diagram('taleb-decision-coach',font)
