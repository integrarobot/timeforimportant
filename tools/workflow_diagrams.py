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
    """A compact, left-to-right snake; retain every recorded process label."""
    width,height=1600,900
    blocks=[('Inputs','; '.join(item.rstrip('. ') for item in details.get('inputs',[])),'input')]
    blocks += [(f'Step {i}',step,'process') for i,step in enumerate(details['workflow'],1)]
    blocks += [('Outputs','; '.join(item.rstrip('. ') for item in details.get('outputs',[])),'output'),('Human review',' '.join(details.get('review',[])),'human')]
    # The current concepts have three steps. Additional steps get further rows
    # rather than silently dropping content or routing an arrow through a card.
    cols=3
    rows=(len(blocks)+cols-1)//cols
    card_height=225
    if rows>2:height=180+rows*(card_height+65)+100
    desc='Intended workflow for '+agent['name']+'. This agent is in development; the diagram describes its planned process.'
    svg=svg_start(width,height,'How '+agent['name']+' is intended to work',desc,font)
    text(svg,48,59,agent['name'],36,width=72)
    text(svg,48,103,'Intended workflow · In development',22,width=95,fill=MUTED)
    text(svg,48,140,'A process description; no operational compatibility or autonomous execution is implied.',19,width=130,fill=MUTED)
    positions=[]
    for i,(title,body,role) in enumerate(blocks):
        row,col=divmod(i,cols)
        if row%2:col=cols-1-col
        x,y=48+col*524,180+row*290
        positions.append((x,y))
        lines=textwrap.wrap(body,width=37,break_long_words=False,break_on_hyphens=False)
        h=max(card_height,84+len(lines)*28)
        role_rect(svg,x,y,456,h,role)
        text(svg,x+22,y+42,title,27,width=30)
        text(svg,x+22,y+84,body,22,width=37)
    for i,((x,y),(nx,ny)) in enumerate(zip(positions,positions[1:])):
        if y!=ny:points=[(x+228,y+card_height),(nx+228,ny)]
        elif nx>x:points=[(x+456,y+112),(nx,y+112)]
        else:points=[(x,y+112),(nx+456,ny+112)]
        arrow(svg,points)
    # Labelled swatches explain the role; colour is never the sole cue.
    for i,(role,label) in enumerate([('context','Context'),('input','Inputs'),('process','Analysis'),('output','Outputs'),('human','Human decision'),('state','Continuity')]):
        x=48+i*255
        role_rect(svg,x,height-98,18,18,role)
        text(svg,x+28,height-82,label,18,width=22,fill=MUTED)
    text(svg,48,height-35,'Time for Important - Javier Martín · CC BY 4.0 · Average font: SIL OFL',17,width=135,fill=MUTED)
    svg.append('</svg>')
    return '\n'.join(svg),width,height,desc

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
    svg=svg_start(1600,1640,'How Taleb Decision Coach works','Decision framing, evidence gaps, terminal exposure gate, bounded redesign, human decision, immutable record and outcome review.',font)
    text(svg,48,65,'How Taleb Decision Coach works',44,width=60)
    text(svg,48,110,'Clarify the decision. Contain irreversible harm. Keep room to learn.',25,width=100)
    text(svg,48,153,'On request · Supervised pilot · The person decides and authorises execution',20,width=115,fill=MUTED)

    box(svg,48,205,440,175,'1. Frame the decision','Question, owner, deadline and objectives. Define what must survive and for how long.',role="context")
    box(svg,570,205,460,175,'2. Examine the evidence','Recover authorised context and sources. Separate facts, hypotheses and unknowns.',role="input")
    box(svg,1110,205,442,175,'Resolve material gaps','Ask only what changes the decision. Keep conflicts visible; do not invent facts.',shade=True,role="exception")
    arrow(svg,[(488,292),(570,292)])
    arrow(svg,[(1030,270),(1110,270)],True)
    arrow(svg,[(1331,380),(1331,410),(800,410),(800,380)],True)
    text(svg,1050,249,'Gaps',17,width=15,fill=MUTED)

    box(svg,48,465,470,205,'3. Map the exposure','Irreversible loss, guarantees, repeated costs, shared reserves, forced exit and third parties. Cite the loss boundary.')
    arrow(svg,[(800,380),(800,433),(283,433),(283,465)])
    svg.append(f'<polygon points="810,480 1010,570 810,660 610,570" data-workflow-role="human" fill="{PALETTE["human"][0]}" stroke="{PALETTE["human"][1]}" stroke-width="1.3"/>')
    text(svg,810,548,'Material terminal',27,width=25,anchor='middle')
    text(svg,810,584,'exposure contained?',27,width=25,anchor='middle')
    arrow(svg,[(518,570),(610,570)])
    box(svg,1110,465,442,205,'Redesign or obtain evidence','Unknown or uncontained: withhold execution. Limit the commitment, remove a dependency or investigate.',shade=True,role="exception")
    arrow(svg,[(1010,570),(1110,570)])
    text(svg,1035,551,'No',18,width=10,fill=MUTED)
    arrow(svg,[(1331,465),(1331,433),(380,433),(380,465)],True)
    text(svg,1120,451,'Reassess the changed option',16,width=35,fill=MUTED)

    box(svg,570,745,480,200,'4. Compare and design options','Price, cumulative cost, reversibility, feedback and resources to expand. Compare adding, subtracting and waiting.')
    arrow(svg,[(810,660),(810,745)])
    text(svg,826,711,'Yes - with evidence and conditions',18,width=45,fill=MUTED)
    box(svg,48,745,440,200,'Evaluate the smaller test','Define its own loss limit, duration, stop condition and expansion trigger. Calling it a pilot does not make it safe.',shade=True)
    arrow(svg,[(570,845),(488,845)],True)
    arrow(svg,[(265,745),(265,700),(155,700),(155,670)],True)
    box(svg,1110,745,442,200,'Check responsibility','Who gains, who loses and when? Match consequences to control. Include non-consenting third parties.',role="human")
    arrow(svg,[(1050,845),(1110,845)])

    box(svg,48,1030,440,190,'5. Prepare a recommendation','Reason, strongest objection, assumptions, loss limits and next review trigger. Keep the sources.',role="output")
    arrow(svg,[(1331,945),(1331,992),(268,992),(268,1030)])
    box(svg,570,1030,480,190,'6. The person decides','Avoid, redesign, test, execute, wait or seek information. A recommendation is not an approval.',shade=True,role="human")
    arrow(svg,[(488,1125),(570,1125)])
    box(svg,1110,1030,442,190,'7. Record and read back','Keep analysis, the human decision and execution evidence separate. Read back saved records or use manual export.',role="state")
    arrow(svg,[(1050,1125),(1110,1125)])

    box(svg,570,1310,480,190,'8. Review the outcome','Compare new evidence with the original analysis. Separate process, outcome and luck. Append a revision; retain the original.')
    arrow(svg,[(1331,1220),(1331,1405),(1050,1405)])
    box(svg,48,1310,440,190,'Recover and reconsider','A review date or new evidence starts the next analysis. No recurring task exists unless separately configured.',shade=True,role="state")
    arrow(svg,[(570,1405),(488,1405)],True)
    arrow(svg,[(48,1405),(22,1405),(22,292),(48,292)],True)
    box(svg,1110,1310,442,190,'Keep the authority boundary','The person authorises external actions separately. No purchase, message or agreement follows from this analysis alone.',shade=True,role="human")

    text(svg,48,1555,'Solid arrows: main sequence. Dashed arrows: missing evidence, redesign or a later review.',20,width=130,fill=MUTED)
    text(svg,48,1592,'No additive safety score. Learning and potential gains cannot compensate an unresolved terminal exposure.',20,width=135)
    text(svg,48,1626,'Time for Important - Javier Martín · CC BY 4.0 · Average font: SIL OFL',17,width=130,fill=MUTED)
    svg.append('</svg>')
    from workflow_landscape import landscape_svg
    return landscape_svg('\n'.join(svg)+'\n')
