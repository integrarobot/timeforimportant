"""Semantic workflow artwork: shape, scale and position encode the process.
Original artwork CC BY 4.0; original software MIT.
"""
import textwrap
from workflow_diagrams import svg_start, text, arrow, PALETTE, INK, MUTED

W, H = 1800, 1160

def label(s,x,y,value,size=24,width=32,**kw):
    return text(s,x,y,value,size,width=width,**kw)

def path(s,d,**attrs):
    a={'fill':'none','stroke':INK,'stroke-width':'2.3','stroke-linecap':'round','stroke-linejoin':'round',**attrs}
    s.append('<path d="'+d+'" '+ ' '.join(f'{k}="{v}"' for k,v in a.items())+'/>')

def icon(s,kind,x,y,role):
    fill,stroke=PALETTE[role]
    s.append(f'<g data-workflow-shape="{kind}" data-workflow-role="{role}">')
    if kind=='decision':
        s.append(f'<path d="M{x} {y-94} L{x+122} {y} L{x} {y+94} L{x-122} {y} Z" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        label(s,x,y+14,'?',54,anchor='middle')
    elif kind=='human':
        s.append(f'<rect x="{x-126}" y="{y-75}" width="252" height="150" rx="75" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        s.append(f'<circle cx="{x}" cy="{y-20}" r="19" fill="none" stroke="{INK}" stroke-width="2.5"/>')
        path(s,f'M{x-39} {y+37} Q{x-39} {y+5} {x} {y+5} Q{x+39} {y+5} {x+39} {y+37}')
    elif kind in ('documents','output'):
        s.append(f'<rect x="{x-64}" y="{y-78}" width="130" height="150" rx="7" fill="{fill}" stroke="{stroke}" stroke-width="1.5" transform="rotate(-8 {x} {y})"/>')
        s.append(f'<path d="M{x-61} {y-74} H{x+32} L{x+66} {y-40} V{y+78} H{x-61} Z" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        path(s,f'M{x+32} {y-74} V{y-40} H{x+66}')
        for dy in (-13,10,33):path(s,f'M{x-37} {y+dy} H{x+37}',stroke=stroke)
        if kind=='output':path(s,f'M{x-16} {y+51} l14 13 l29 -30',stroke=INK)
    else:
        s.append(f'<circle cx="{x}" cy="{y}" r="76" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        if kind=='start':
            path(s,f'M{x-27} {y+32} V{y-36} M{x-27} {y-32} Q{x-6} {y-49} {x+27} {y-30} V{y+3} Q{x+4} {y-13} {x-27} {y+2}')
        elif kind=='analysis':
            s.append(f'<circle cx="{x-7}" cy="{y-7}" r="29" fill="none" stroke="{INK}" stroke-width="3"/>')
            path(s,f'M{x+15} {y+15} L{x+42} {y+42}',**{'stroke-width':'4'})
        else:
            path(s,f'M{x-34} {y+22} l22 -22 l20 14 l29 -41 M{x+12} {y-27} H{x+37} V{y-2}')
    s.append('</g>')

def stage(s,i,x,title,body,kind,role,kicker=None):
    label(s,x,161,f'0{i}',24,anchor='middle',fill=MUTED)
    icon(s,kind,x,274,role)
    if kicker:label(s,x,401,kicker.upper(),16,width=32,anchor='middle',fill=MUTED)
    title_h=label(s,x,443,title,31,width=22,anchor='middle')
    label(s,x-139,443+title_h+23,body,23,width=27)

def base(title,subtitle,font,description=''):
    s=svg_start(W,H,title,description or subtitle,font)
    s[0]=s[0].replace('role="img"','data-layout="semantic-process" role="img"')
    label(s,48,54,title,40,width=80)
    label(s,48,95,subtitle,23,width=130,fill=MUTED)
    # The spine is secondary to the nodes. Every run reads left to right.
    for x in (180,540,900,1260):arrow(s,[(x+128,274),(x+232,274)])
    return s

def exception_lane(s,items):
    s.append('<path d="M48 705 H1752 V876 H48 Z" fill="#f2e3dc" opacity=".55"/>')
    label(s,68,740,'EXCEPTIONS & ALTERNATIVE PATHS',17,width=50,fill=MUTED)
    for i,(title,body) in enumerate(items):
        x=68+566*i
        path(s,f'M{x} 765 V850',stroke=PALETTE['exception'][1],**{'stroke-width':'4'})
        label(s,x+18,783,title,25,width=35)
        label(s,x+18,819,body,21,width=43)

def continuity(s,items):
    # This return line leads from the result back to the next authorised run.
    arrow(s,[(1620,650),(1770,650),(1770,912),(72,912),(72,943)],True)
    arrow(s,[(48,1001),(30,1001),(30,274),(101,274)],True)
    s.append('<rect x="48" y="943" width="1704" height="155" rx="24" fill="#e6e5e0"/>')
    for i,(title,body) in enumerate(items):
        x=72+i*566
        label(s,x,978,title,25,width=35)
        label(s,x,1013,body,21,width=45)
    label(s,48,1135,'Left to right · Diamond: decision · Person: human authority · Dashed return: save, then recover',18,width=130,fill=MUTED)
    label(s,1752,1135,'time for important ... · CC BY 4.0',18,width=55,anchor='end',fill=MUTED)
    s.append('</svg>')
    return '\n'.join(s)+'\n'

SPECS={
 'public-property-dossier':dict(
  title='From public sources to a reviewable property dossier',
  subtitle='Public Property Dossier · Spain and England · Evidence checks and professional acceptance remain separate',
  stages=[
   ('Confirm the asset','Recover the checkpoint. Choose Spain or England; confirm available property identity.','start','context','Scope and continuity'),
   ('Collect official records','England: supported APIs. Spain: bounded public adverts and postcode statistics.','documents','input','Public evidence'),
   ('Prepare the context','Keep three evidence classes separate. Preserve filters, errors, dates and rejections.','analysis','process','Agent preparation'),
   ('Context reviewed?','A person checks individual completion evidence and context. Comparable acceptance stays separate.','decision','human','Human decision'),
   ('Deliver the dossier','YES: hand off context, coverage and open questions. No valuation or legal clearance.','output','output','Reviewed context'),
  ],
  exceptions=[('Unclear asset or invalid state','Stop dependent work. No Spain point check. Blocked sources keep prior evidence and dates.'),('No → keep review pending','Keep a draft. Aggregates and adverts cannot create verified individual sales.'),('Source or evidence changes','Reset review. Changed individual evidence leaves the verified count until checked again.')],
  continuity=[('Save → read back','Keep the prior safe version. Use atomic local save or explicit browser JSON export.'),('Recover → retain open work','A fresh execution restores sources, review status and unresolved questions.'),('Correct → compare','Owner reviews corrections. Version and retest. Measure full human work; no scheduler or paid service.')]),

 'valuation-file-intake':dict(
  title='From incoming documents to a prepared case',
  subtitle='Valuation File Intake · Supervised administrative work · The valuer retains professional authority',
  stages=[
   ('Agree the scope','Confirm owner, property, purpose and checklist version. Recover the private checkpoint.','start','context','Start with context'),
   ('Read the documents','Read selected originals. Propose case/type; a person resolves uncertain associations. Record versions and coverage.','documents','input','Evidence'),
   ('Check what is missing','Apply the approved requirements. Show gaps, conflicts and changed versions. Draft a follow-up.','analysis','process','Agent preparation'),
   ('Ready to prepare?','Requirements confirmed, all reviews accepted and inbox resolved? A person checks originals and decides.','decision','human','Human decision'),
   ('Hand off the dossier','YES → prepare the administrative dossier. The valuer decides substance, signature and delivery.','output','output','Reviewed result'),
  ],
  exceptions=[('Unreadable or uncertain','Keep pending; obtain evidence and resolve identity before association.'),('No → return for evidence','Do not prepare. A person decides and sends any document request.'),('A source has changed','Invalidate earlier acceptance; review the new version. Same bytes: replay.')],
  continuity=[('Save → read back','Single writer + lock. Atomic save or manual export. Failure: keep the old state.'),('Recover → avoid duplicates','Next run restores open actions. Missing or corrupt state stops mutations.'),('Correct → measure','Owner approves corrections; version, retest, keep rollback. Measure review, correction, upkeep and setup. Host controls; no triggers.')]),
 'performance-reviews':dict(
  title='From annual evidence to a human conversation',
  subtitle='Performance Reviews · The manager makes every assessment · Proposals become agreements only by explicit decision',
  stages=[
   ('Recover the annual case','Confirm employee, role periods, dates and criteria versions. Use the authorised private destination.','start','context','Context'),
   ('Build the evidence','Read selected sources. Keep facts, accounts, metrics, gaps and disputes distinct. Do not assign ratings.','documents','input','Evidence'),
   ('Prepare the conversation','Draft the evidence matrix, questions and development options. Examine context, resources and bias.','analysis','process','Agent preparation'),
   ('The manager reviews','Check originals, correct facts and supply the assessment. Revisions return for review. Then hear the employee.','human','human','Human authority'),
   ('Record what is agreed','Record explicit outcomes, owner, employer support and due date. Keep disagreement separate from agreement.','output','output','Reviewed result'),
  ],
  exceptions=[('Access or identity is missing','Keep coverage partial. Resolve identity before attaching evidence.'),('Evidence or draft changes','Supersede old sources; invalidate affected review. Revise and review again.'),('There is disagreement','Keep both accounts visible. Unconfirmed actions remain proposals; no automatic employment decision.')],
  continuity=[('Save → read back','Versioned private records. If saving fails, keep the last valid state or export.'),('Recover → next cycle','Recover open actions. A new annual case preserves earlier assessments in their cycle.'),('Follow up only if installed','A scheduler needs its own task ID and recovery test. No implied automatic follow-up.')]),
 'taleb-decision-coach':dict(
  title='From a decision to a bounded next step',
  subtitle='Taleb Decision Coach · Contain irreversible harm before comparing potential gains · The person authorises execution',
  stages=[
   ('Frame the decision','Define the question, owner, deadline and objectives. Specify what must survive and for how long.','start','context','Boundary'),
   ('Examine the exposure','Separate facts and unknowns. Map irreversible loss, guarantees, repeated costs, reserves and third parties.','analysis','input','Evidence'),
   ('Exposure contained?','Material terminal exposure must be contained with evidence and conditions before proceeding.','decision','human','Blocking decision'),
   ('Compare bounded options','YES → compare costs, reversibility and feedback. Check who gains, who loses and who controls the risk.','analysis','process','Options'),
   ('The person decides','Prepare a sourced recommendation and strongest objection. Avoid, redesign, test, execute, wait or investigate.','human','human','Human authority'),
  ],
  exceptions=[('Material facts are missing','Ask only what changes the decision. Resolve gaps; preserve conflicts.'),('No or unknown → redesign','Withhold execution. Limit commitment or remove a dependency; obtain evidence and reassess.'),('A smaller test is proposed','Give it its own loss limit, duration, stop condition and expansion trigger; reassess exposure.')],
  continuity=[('Record → read back','Separate analysis, human decision and execution evidence. Verify saved records or export.'),('Review → reconsider','Compare outcome with the original rationale; distinguish process and luck. Append revisions.'),('Keep authority explicit','New evidence can start another review. No automatic external commitment or recurring task.')]),
 'inbox-zero':dict(
  title='From incoming email to the right next action',
  subtitle='Inbox 0 · Reviewed replies, visible commitments and recoverable open work · The person decides and sends',
  stages=[
   ('Start with open work','Use the authorised account and scope. Recover response rules, priorities, permissions and safe cursor.','start','context','Manual or verified schedule'),
   ('Read the whole thread','Read current incoming and sent mail, including read and archived threads within scope. Declare inaccessible sources.','documents','input','Evidence'),
   ('Choose the next action','Reply · Plan · Delegate · Wait · Reference · Discard proposal. Split requests; keep owner and next step.','analysis','process','Prioritise'),
   ('Person approves?','Prepare sourced priorities and drafts. Check recipients, dates and attachments. A person reviews each reply.','decision','human','Human decision'),
   ('The person replies','YES → the person decides and sends. Verify the outcome. A promised delivery or meeting can remain open.','output','output','Verified outcome'),
  ],
  exceptions=[('No / not ready → revise','Correct the draft or ask for missing facts. Keep pending; reread the thread before reuse.'),('Access or saving fails','Declare partial coverage; keep the safe cursor. Stop changes if state cannot be saved.'),('An opportunity appears','Record evidence and a next step alongside the email action. An enquiry is not a sale.')],
  continuity=[('Save → verify','Persist owners, next actions, review dates and receipts. Advance only through persisted coverage.'),('Recover → review open work','Reread changed threads and items due for review. A draft, read flag or archive never proves closure.'),('Preserve the boundary','No automatic sending, deletion, archiving or unsubscribe. Delegation requires a tracked owner.')]),
}

def reviewed_diagram(agent_id,font,original_text=''):
    d=SPECS[agent_id]
    s=base(d['title'],d['subtitle'],font,original_text)
    for i,stage_data in enumerate(d['stages'],1):stage(s,i,180+(i-1)*360,*stage_data)
    # Label conditional exits; no downward arrow implies an unconditional step.
    for j,item in enumerate(d['stages']):
        x=180+j*360
        if item[2]=='decision':
            label(s,x+180,253,'Yes',19,width=10,anchor='middle',fill=MUTED)
            label(s,x,676,'No / unclear',18,width=20,anchor='middle',fill=MUTED)
            arrow(s,[(x,682),(x,699)],True)

    exceptions=list(d['exceptions'])
    if agent_id=='valuation-file-intake':exceptions=[exceptions[0],exceptions[2],exceptions[1]]
    if agent_id=='inbox-zero':exceptions=[exceptions[1],exceptions[2],exceptions[0]]
    exception_lane(s,exceptions)
    return continuity(s,d['continuity'])


def concept_diagram(agent,details,font):
    """An honest planned process: inputs, numbered work, human review, output.

    No branches or capabilities are inferred from a proposal. Long source text
    grows the artwork rather than being clipped or silently abbreviated.
    """
    title=agent['name']
    steps=details['workflow']
    desc='Intended workflow for '+title+'. This agent is in development; the diagram describes its planned process.'
    cards=[('Selected inputs','; '.join(details.get('inputs',[])),'documents','input')]
    cards += [(f'{i:02} · Planned work',body,'analysis','process') for i,body in enumerate(steps,1)]
    cards += [('Human review',' '.join(details.get('review',[])),'human','human'),('Proposed output','; '.join(details.get('outputs',[])),'output','output')]
    # One vertical reading direction. A compact input/review rail makes the
    # numbered process dominant without a snake of equally weighted boxes.
    process=cards[1:1+len(steps)]
    row_heights=[max(128,70+len(textwrap.wrap(body,67))*28) for _,body,_,_ in process]
    left_h=max(450,240+len(textwrap.wrap(cards[0][1],28))*28)
    right_h=max(450,240+len(textwrap.wrap(cards[-2][1],28))*28)
    main_h=max(sum(row_heights)+40,left_h,right_h)
    output_h=max(112,60+len(textwrap.wrap(cards[-1][1],103))*31)
    height=int(240+main_h+output_h+75)
    s=svg_start(1800,height,'How '+title+' is intended to work',desc,font)
    s[0]=s[0].replace('role="img"','data-layout="semantic-concept" role="img"')
    label(s,48,58,title,40,width=75)
    label(s,48,103,'INTENDED WORKFLOW · IN DEVELOPMENT',21,width=100,fill=MUTED)
    label(s,48,143,'A proposed process. Installation, compatibility and usefulness remain unverified.',23,width=130,fill=MUTED)
    icon(s,'documents',190,292,'input')
    label(s,48,417,'Selected inputs',29,width=25)
    label(s,48,461,cards[0][1],22,width=29)
    arrow(s,[(322,292),(405,292),(405,250),(434,250)])
    y=205
    for i,(_,body,_,_) in enumerate(process):
        s.append(f'<circle cx="465" cy="{y+45}" r="30" data-workflow-role="process" fill="{PALETTE["process"][0]}" stroke="{PALETTE["process"][1]}"/>')
        label(s,465,y+54,str(i+1),26,anchor='middle')
        label(s,524,y+38,body,25,width=66)
        if i<len(process)-1:arrow(s,[(465,y+78),(465,y+row_heights[i]+10)])
        y+=row_heights[i]
    icon(s,'human',1590,292,'human')
    arrow(s,[(465,y-row_heights[-1]+78),(465,y+20),(1360,y+20),(1360,292),(1453,292)])
    label(s,1448,417,'Human review',29,width=25)
    label(s,1448,461,cards[-2][1],22,width=28)
    oy=240+main_h
    arrow(s,[(1590,oy-28),(1590,oy)],False)
    s.append(f'<path d="M48 {oy} H1752 V{oy+output_h} H48 Z" data-workflow-role="output" fill="{PALETTE["output"][0]}"/>')
    label(s,72,oy+43,'Proposed output',29,width=25)
    label(s,420,oy+43,cards[-1][1],24,width=103)
    label(s,48,height-30,'Time for Important · Planned work is not a working agent · Original content CC BY 4.0 · Average font SIL OFL',19,width=155,fill=MUTED)
    s.append('</svg>')
    return '\n'.join(s)+'\n',1800,height,desc


def load_valuation_specs():
    """Keep the nine procedural companion diagrams in the shared visual system."""
    import json
    from pathlib import Path
    file=Path(__file__).resolve().parents[1]/'content/valuation-methods/methods.json'
    if not file.exists():return
    limits={
        'missing-document-review':'Wrong case, unreadable record or unclear applicability stays pending.',
        'inspection-preparation':'No scale, access or timezone: no confirmed visit or measurements.',
        'valuation-assignment-coordinator':'Unknown conflict or stale availability blocks eligibility.',
        'comparable-evidence-pack':'Keep different price types, currencies and area definitions separate.',
        'property-record-cross-check':'Conflicting identifiers, areas or definitions need professional review.',
        'valuation-report-consistency':'Mismatches and unread sections remain issues, never sign-off.',
        'valuation-delivery-tracker':'A delivery label without its receipt and sign-off stays open.',
        'valuation-revision-log':'A located edit without current validator acceptance stays open.',
        'valuation-billing-pack':'Duplicate lines, missing acceptance or mixed currencies block billing.',
    }
    for m in json.loads(file.read_text()):
        SPECS[m['id']]=dict(title=m['name'],subtitle='Supervised procedure · Source-linked findings · Professional decisions remain human',
            stages=[
                (m['graph'][0],'Recover private state. Confirm owner, case scope and current rules.','start','context','Scope and continuity'),
                (m['graph'][1],'Read authorised records. Retain versions, dates, locators and coverage.','documents','input','Supplied evidence'),
                (m['graph'][2],'Apply this process method. Separate findings, uncertainty and pending work.','analysis','process','Administrative preparation'),
                ('Human review recorded?',m['owner']+' checks findings. Record the actual decision and its source.','decision','human','Human authority'),
                ('Prepare the handoff','Show findings and open work. No sending, appointment, signing or billing.','output','output','Reviewable result')],
            exceptions=[('Unresolved process evidence',limits[m['id']]),('No / unclear → ask the owner','Retain the finding. Do not invent a decision or silently close work.'),('Missing state or access','Stop dependent changes. Recover a safe checkpoint or state the limit.')],
            continuity=[('Save → read back','Keep private state, source versions, decisions and open work. Export if no store exists.'),('New execution → recover','Recover unresolved work without relying on the old chat. Replayed input stays one case.'),('Changed source → review again','Invalidate affected review. Corrections need owner decision, regression and rollback.')])


def write_reviewed(root):
    """Regenerate the public artwork, retaining the complete original description."""
    import json
    import xml.etree.ElementTree as ET
    from pathlib import Path
    root=Path(root)
    load_valuation_specs()
    details=json.loads((root/'content/agent-details.json').read_text())
    font=(root/'src/assets/fonts/Average-Regular.woff').read_bytes()
    for agent_id in SPECS:
        f=root/'src'/details[agent_id]['workflowDiagram']['src'].lstrip('/')
        old=ET.fromstring(f.read_text())
        description=old.find('{http://www.w3.org/2000/svg}desc')
        f.write_text(reviewed_diagram(agent_id,font,description.text if description is not None else ''))

if __name__=='__main__':
    from pathlib import Path
    write_reviewed(Path(__file__).resolve().parents[1])
