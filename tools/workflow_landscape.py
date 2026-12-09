"""Landscape layouts for reviewed workflows; original labels and routes retained."""
import argparse
import copy
from pathlib import Path
import textwrap
import xml.etree.ElementTree as ET

NS='http://www.w3.org/2000/svg'
ET.register_namespace('',NS)

def _tag(name):return f'{{{NS}}}{name}'
def _label(element):return ' '.join(' '.join(element.itertext()).split())
def _n(value):return f'{value:g}'

def _text(element,value,x,y,size,width=180):
    for child in list(element):element.remove(child)
    element.text=None
    element.set('x',_n(x));element.set('y',_n(y));element.set('font-size',_n(size))
    lines=textwrap.wrap(value,width=width,break_long_words=False,break_on_hyphens=False) or ['']
    for i,line in enumerate(lines):
        ET.SubElement(element,_tag('tspan'),{'x':_n(x),'dy':_n(size*1.18 if i else 0)}).text=line

# Main stages follow the arrows. Exceptions remain next to their related phases.
TALEB={
 '1. Frame the decision':(0,0),'2. Examine the evidence':(1,0),
 '3. Map the exposure':(2,0),'Redesign or obtain evidence':(4,0),
 'Resolve material gaps':(0,1),'Evaluate the smaller test':(1,1),
 'Check responsibility':(2,1),'4. Compare and design options':(3,1),
 'Keep the authority boundary':(4,1),'Recover and reconsider':(0,2),
 '8. Review the outcome':(1,2),'7. Record and read back':(2,2),
 '6. The person decides':(3,2),'5. Prepare a recommendation':(4,2),
}
PERFORMANCE={
 '1. Recover the annual case':(0,0),'2. Read the selected sources':(1,0),
 '3. Organise the evidence':(2,0),'4. Prepare the draft':(3,0),
 '5. The manager reviews':(4,0),'Examine context and bias':(0,1),
 'Missing access or identity':(1,1),'Source correction':(2,1),
 'Draft needs correction':(3,1),'6. Hold the conversation':(4,1),
 'Next cycle or new evidence':(0,2),'Optional follow-up':(1,2),
 'Disagreement stays visible':(2,2),'8. Save and read back':(3,2),
 '7. Record explicit agreements':(4,2),
}

def _card(rect,title,body,column,row):
    x,y=45+430*column,120+250*row
    width,height=390,180
    rect=copy.deepcopy(rect);title=copy.deepcopy(title);body=copy.deepcopy(body)
    for key,value in [('x',x),('y',y),('width',width),('height',height)]:rect.set(key,str(value))
    title_value,body_value=_label(title),_label(body)
    title_size=26
    title_wrap=int((width-32)/(title_size*.5))
    title_lines=len(textwrap.wrap(title_value,width=title_wrap,break_long_words=False,break_on_hyphens=False))
    body_y=y+28+(title_lines-1)*title_size*1.18+31
    body_size=22
    while body_size>20:
        body_wrap=int((width-32)/(body_size*.5))
        lines=textwrap.wrap(body_value,width=body_wrap,break_long_words=False,break_on_hyphens=False)
        if body_y-y+(len(lines)-1)*body_size*1.18+7<=height-10:break
        body_size-=1
    _text(title,title_value,x+16,y+28,title_size,title_wrap)
    _text(body,body_value,x+16,body_y,body_size,int((width-32)/(body_size*.5)))
    group=ET.Element(_tag('g'),{'data-workflow-node':title_value})
    group.extend([rect,title,body]);return group

def _arrow(root,points,dashed=False):
    attrs={'points':' '.join(f'{x},{y}' for x,y in points),'fill':'none','stroke':'#77766d','stroke-width':'1.6','marker-end':'url(#arrow)'}
    if dashed:attrs['stroke-dasharray']='7 6'
    ET.SubElement(root,_tag('polyline'),attrs)

def landscape_svg(source):
    old=ET.fromstring(source)
    if old.get('data-layout')=='landscape-grid':return source
    viewbox=old.get('viewBox')
    if viewbox not in ('0 0 1600 1640','0 0 1600 2140'):
        raise ValueError('Expected the original reviewed portrait SVG')
    taleb=viewbox=='0 0 1600 1640'
    positions=TALEB if taleb else PERFORMANCE
    nodes={};consumed=set();children=list(old)
    for i,element in enumerate(children):
        if element.tag==_tag('rect') and 'x' in element.attrib:
            title,body=children[i+1:i+3]
            assert title.tag==_tag('text') and body.tag==_tag('text')
            nodes[_label(title)]=(element,title,body);consumed.update([id(title),id(body)])
    assert set(nodes)==set(positions)
    extras={_label(el):el for el in children if el.tag==_tag('text') and id(el) not in consumed}
    root=ET.Element(old.tag,dict(old.attrib))
    root.set('viewBox','0 0 2200 900');root.set('width','100%');root.set('height','100%')
    root.set('style','display:block;max-height:100vh');root.set('data-layout','landscape-grid')
    for el in children:
        if el.tag in (_tag('title'),_tag('desc'),_tag('defs'),_tag('metadata')):root.append(copy.deepcopy(el))
        elif el.tag==_tag('rect') and 'x' not in el.attrib:
            bg=copy.deepcopy(el);bg.set('width','2200');bg.set('height','900');root.append(bg)
    if taleb:
        routes=[
            ([(435,210),(475,210)],False), # 1 -> 2
            ([(865,210),(905,210)],False), # 2 -> 3
            ([(1295,210),(1335,210)],False), # 3 -> gate
            ([(1725,210),(1765,210)],False), # gate -> redesign
            ([(1960,120),(1960,105),(1100,105),(1100,120)],True),
            ([(1530,275),(1530,370)],False), # gate -> compare
            ([(1335,410),(1315,410),(1315,355),(700,355),(700,370)],True),
            ([(750,370),(750,308),(1100,308),(1100,300)],True),
            ([(1335,460),(1295,460)],False), # compare -> responsibility
            ([(1100,550),(1100,580),(1960,580),(1960,620)],False),
            ([(1765,710),(1725,710)],False), # recommendation -> person
            ([(1335,710),(1295,710)],False), # person -> record
            ([(905,710),(865,710)],False), # record -> review
            ([(475,710),(435,710)],True),
            ([(45,710),(20,710),(20,210),(45,210)],True),
            ([(670,300),(670,330),(240,330),(240,370)],True),
            ([(435,460),(455,460),(455,230),(475,230)],True),
        ]
        extra_layout={
            'How Taleb Decision Coach works':(45,42,40),
            'Clarify the decision. Contain irreversible harm. Keep room to learn.':(45,74,24),
            'On request · Supervised pilot · The person decides and authorises execution':(45,98,18),
            'Gaps':(460,322,17),'No':(1733,198,18),
            'Reassess the changed option':(1772,98,16),
            'Yes - with evidence and conditions':(1545,339,18),
            'Material terminal':(1530,204,24),'exposure contained?':(1530,235,24),
            'Solid arrows: main sequence. Dashed arrows: missing evidence, redesign or a later review.':(45,836,19),
            'No additive safety score. Learning and potential gains cannot compensate an unresolved terminal exposure.':(45,861,19),
            'Time for Important - Javier Martín · CC BY 4.0 · Average font: SIL OFL':(45,887,17),
        }
    else:
        routes=[
            ([(435,210),(475,210)],False), ([(865,210),(905,210)],False),
            ([(1295,210),(1335,210)],False), ([(1725,210),(1765,210)],False),
            ([(1960,300),(1960,370)],False), ([(1960,550),(1960,620)],False),
            ([(1765,710),(1725,710)],False), # 7 -> 8
            ([(670,300),(670,370)],True), # access
            ([(475,460),(455,460),(455,230),(475,230)],True), # resolve access, read again
            ([(1460,300),(1460,352),(240,352),(240,370)],True), # context
            ([(435,460),(455,460),(455,312),(1315,312),(1315,230),(1335,230)],True), # context informs the draft
            ([(1100,300),(1100,370)],True), # source correction
            ([(1295,460),(1315,460),(1315,322),(1530,322),(1530,300)],True),
            ([(1960,300),(1960,338),(1530,338),(1530,370)],True),
            ([(1570,370),(1570,308),(1570,300)],True),
            ([(1765,686),(1745,686),(1745,570),(1100,570),(1100,620)],True),
            ([(1910,620),(1910,598),(670,598),(670,620)],True),
            ([(1530,800),(1530,818),(240,818),(240,800)],True),
            ([(45,710),(20,710),(20,210),(45,210)],True),
        ]
        extra_layout={
            'How Performance Reviews works':(45,42,40),
            'Prepare the annual conversation. The manager makes every assessment.':(45,78,24),
            'Revise':(1750,330,17),
            'Solid arrows: main sequence. Dashed arrows: exceptions, corrections and a later authorised review.':(45,850,19),
            'time for important - Javier Martín. Original content CC BY 4.0. Average font: SIL OFL.':(45,885,17),
        }
    assert len(routes)==len(old.findall(_tag('polyline'))),'Do not drop reviewed routes'
    for points,dashed in routes:_arrow(root,points,dashed)
    for title,items in nodes.items():root.append(_card(*items,*positions[title]))
    if taleb:
        diamond=copy.deepcopy(old.find(_tag('polygon')))
        diamond.set('points','1530,145 1725,210 1530,275 1335,210')
        root.append(diamond)
    assert set(extras)==set(extra_layout),'Do not drop reviewed labels'
    for label,element in extras.items():
        el=copy.deepcopy(element);x,y,size=extra_layout[label]
        _text(el,label,x,y,size);root.append(el)
    return ET.tostring(root,encoding='unicode')+'\n'

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path);parser.add_argument('output',type=Path)
    args=parser.parse_args();args.output.write_text(landscape_svg(args.source.read_text()),encoding='utf-8')
