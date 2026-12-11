"""Prepare a draft audit planning register from verified structured records, not original files."""
import argparse, copy, hashlib, json, os, re
from datetime import date
from decimal import Decimal
from pathlib import Path
import roll_forward as roll
SCHEMA=roll.SCHEMA
MODULE='audit-planning'
LIMIT=roll.LIMIT
fields=roll.fields
string=roll.string
digest=roll.digest

def bounded(value):
    roll.bounded(value)
    # Reject non-finite numbers also for direct Python callers.
    json.dumps(value,allow_nan=False)

def array(value,maxlen=250):
    if not isinstance(value,list) or len(value)>maxlen:raise ValueError('Invalid or oversized list')

def refs(values,sources):
    array(values)
    if len(set(values))!=len(values) or any(not isinstance(x,str) or x not in sources for x in values):raise ValueError('Unknown or repeated source reference')

def money(v):
    if v is None:return None
    if not isinstance(v,str) or not re.fullmatch(r'\d{1,15}(?:\.\d{1,6})?',v):raise ValueError('Use nonnegative plain decimal strings or null')
    return Decimal(v)

def validate_input(data):
    bounded(data)
    fields(data,{'engagement','jurisdiction','framework','firm_rules_ref','scope','preliminary','sources','context','risks','procedures','materiality','resources','milestones'})
    roll.engagement(data['engagement'])
    for key in ['jurisdiction','framework','scope']:
        if data[key] is not None:string(data[key])
    array(data['sources']);sources={}
    for s in data['sources']:
        fields(s,{'id','client_id','engagement_id','period','location','version','locator','coverage','evidence_class'})
        for k in ['id','client_id','engagement_id','period','location','version','locator']:string(s[k])
        if s['id'] in sources:raise ValueError('Duplicate source ID')
        if any(s[k]!=data['engagement'][k] for k in ['client_id','engagement_id']):raise ValueError('Source identity mismatch')
        if s['period'] not in [data['engagement']['prior_period'],data['engagement']['current_period']]:raise ValueError('Source reporting period mismatch')
        if s['coverage'] not in ['read','partial','unread'] or s['evidence_class'] not in ['current','historical','supplied-summary']:raise ValueError('Invalid source classification')
        if s['evidence_class']=='current' and s['period']!=data['engagement']['current_period']:raise ValueError('Prior-year source cannot be labelled current')
        sources[s['id']]=s
    if data['firm_rules_ref'] is not None:refs([data['firm_rules_ref']],sources)
    fields(data['preliminary'],{'acceptance','independence','terms'})
    for value in data['preliminary'].values():
        fields(value,{'status','source_id'})
        if value['status'] not in ['unknown','confirmed-by-user','not-met']:raise ValueError('Invalid preliminary status')
        if value['source_id'] is not None:refs([value['source_id']],sources)
    all_ids={}
    for section,required in [('context',{'id','topic','summary','source_ids'}),('risks',{'id','area','assertions','description','source_ids','prior_document_ids'}),('procedures',{'id','risk_ids','purpose','nature','timing','extent','owner','source_ids'}),('resources',{'id','role','person','availability','source_ids'}),('milestones',{'id','deliverable','due_date','owner','depends_on'})]:
        array(data[section]);seen=set()
        for row in data[section]:
            fields(row,required);string(row['id'])
            if row['id'] in seen:raise ValueError('Duplicate '+section+' ID')
            seen.add(row['id'])
            for k,v in row.items():
                if k in ['source_ids','assertions','prior_document_ids','risk_ids','depends_on']:
                    array(v)
                    if len(set(v))!=len(v):raise ValueError('Duplicate list reference')
                    for x in v:string(x)
                elif k=='due_date':
                    if v is not None:
                        if not isinstance(v,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',v):raise ValueError('Invalid ISO date')
                        date.fromisoformat(v)
                elif v is not None:string(v)
            if 'source_ids' in row:refs(row['source_ids'],sources)
        all_ids[section]=seen
    for p in data['procedures']:
        if p['purpose'] not in ['risk-assessment','control-test','substantive','other']:raise ValueError('Invalid procedure purpose')
        if set(p['risk_ids'])-all_ids['risks']:raise ValueError('Procedure refers to unknown risk')
    by_id={m['id']:m for m in data['milestones']}
    for m in data['milestones']:
        if set(m['depends_on'])-all_ids['milestones']:raise ValueError('Unknown milestone dependency')
    def visit(ident,active,done):
        if ident in active:raise ValueError('Cyclic milestone dependency')
        if ident in done:return
        for dep in by_id[ident]['depends_on']:visit(dep,active|{ident},done)
        done.add(ident)
    done=set()
    for ident in by_id:visit(ident,set(),done)
    mat=data['materiality'];fields(mat,{'currency','overall','performance','benchmark','percentage','rationale','source_ids'})
    if mat['currency'] is not None:string(mat['currency'])
    if mat['rationale'] is not None:string(mat['rationale'])
    for k in ['overall','performance','benchmark','percentage']:money(mat[k])
    refs(mat['source_ids'],sources)
    if mat['percentage'] is not None and money(mat['percentage'])>100:raise ValueError('Percentage exceeds100')
    return data

def validate_upstream(snapshot,e):
    if snapshot is None:return
    roll.validate_state({'schema':SCHEMA,'engagement':e,'revision':1,'modules':{roll.MODULE:snapshot}})

def analyse(data,upstream=None):
    validate_input(data);validate_upstream(upstream,data['engagement']);findings=[]
    sources={s['id']:s for s in data['sources']}
    def add(ident,reason,source_ids=(),severity='review'):
        findings.append({'id':ident,'reason':reason,'source_ids':list(source_ids),'severity':severity,'status':'open'})
    for key in ['jurisdiction','framework','scope']:
        if not data[key]:add('missing-'+key,'Confirm '+key+' with the responsible auditor.',severity='blocker')
    rules=data['firm_rules_ref']
    if rules is None:add('firm-rules','Current firm methodology and file-rule source missing.',severity='blocker')
    elif sources[rules]['coverage']!='read' or sources[rules]['evidence_class']!='current':add('firm-rules-current','Confirm current applicable firm rules; supplied source is not fully read current evidence.',[rules],severity='blocker')
    for name,p in data['preliminary'].items():
        sid=p['source_id'];current=sid is not None and sources[sid]['coverage']=='read' and sources[sid]['evidence_class']=='current'
        if p['status']!='confirmed-by-user' or not current:add('preliminary-'+name,'Confirm '+name+' and its current supporting record. User fields do not authenticate approval.',[sid] if sid else [],severity='blocker')
    for s in data['sources']:
        if s['coverage']!='read':add('coverage-'+s['id'],'Incomplete source coverage; do not treat unread material as inspected.',[s['id']])
        if s['evidence_class']!='current':add('historical-or-summary-'+s['id'],'Historical or supplied-summary source: current relevance and originals need auditor review.',[s['id']])
    if not data['context']:add('context-missing','Business changes and current entity context are unknown, not no change.')
    for row in data['context']:
        if not row['source_ids']:add('context-source-'+row['id'],'Context statement has no supporting source; label as a question.')
    if not data['risks']:add('risks-missing','Risk identification and assessment remain with the auditor; an empty register proves no absence of risk.',severity='blocker')
    if not any(p['purpose']=='risk-assessment' for p in data['procedures']):add('risk-assessment-procedures','Risk-assessment procedures are missing; a final audit programme cannot be inferred.',severity='blocker')
    known_prior={r['document_id'] for r in upstream['rows']} if upstream else set()
    matrix=[]
    for risk in data['risks']:
        if set(risk['prior_document_ids'])-known_prior:raise ValueError('Unknown prior roll-forward document reference')
        ps=[p['id'] for p in data['procedures'] if risk['id'] in p['risk_ids']]
        if not ps:add('risk-no-procedure-'+risk['id'],'Risk has no linked proposed response.',risk['source_ids'])
        if not risk['source_ids'] and not risk['prior_document_ids']:add('risk-source-'+risk['id'],'Risk is an unsupported question, not an assessed fact.')
        if not risk['assertions']:add('risk-assertions-'+risk['id'],'Relevant financial statement assertions need auditor assessment.',risk['source_ids'])
        matrix.append({'risk_id':risk['id'],'procedure_ids':ps,'assessment':'proposed-question-for-auditor','review_status':'proposed'})
    for p in data['procedures']:
        missing=[k for k in ['nature','timing','extent','owner'] if not p[k]]
        if missing:add('procedure-gaps-'+p['id'],'Complete proposed procedure '+', '.join(missing)+'.',p['source_ids'])
        if not p['risk_ids']:add('procedure-link-'+p['id'],'Explain how the proposed procedure supports the engagement objective; no risk link is supplied.',p['source_ids'])
    mat=data['materiality'];overall=money(mat['overall']);performance=money(mat['performance'])
    if any(mat[k] is None for k in ['currency','overall','performance','rationale']) or not mat['source_ids']:add('materiality-pending','Auditor must determine and document materiality, rationale and supporting sources. No default threshold is supplied.',mat['source_ids'],severity='blocker')
    if overall is not None and overall<=0:add('materiality-zero','Review nonpositive overall materiality.',mat['source_ids'])
    if performance is not None and (performance<=0 or (overall is not None and performance>=overall)):add('performance-materiality','Auditor must review performance materiality relative to overall materiality.',mat['source_ids'])
    derived=None
    if mat['benchmark'] is not None and mat['percentage'] is not None:
        derived=format(money(mat['benchmark'])*money(mat['percentage'])/Decimal('100'),'f')
        if overall is not None and Decimal(derived)!=overall:add('materiality-arithmetic','Supplied overall amount differs from benchmark times supplied percentage. Ask for the auditor’s explanation; do not replace their decision.',mat['source_ids'])
    if not data['resources']:add('resources-pending','Team, specialist needs, availability and supervision/review arrangements need confirmation.')
    for r in data['resources']:
        if not r['person'] or not r['availability']:add('resource-gaps-'+r['id'],'Confirm named resource and availability.',r['source_ids'])
    by_id={m['id']:m for m in data['milestones']}
    if not by_id:add('milestones-pending','Reporting, fieldwork and review timetable missing.')
    for m in by_id.values():
        if m['due_date'] is None or m['owner'] is None:add('milestone-gaps-'+m['id'],'Confirm deliverable owner and date.')
        for dep in m['depends_on']:
            if m['due_date'] and by_id[dep]['due_date'] and by_id[dep]['due_date']>m['due_date']:add('milestone-order-'+m['id']+'-'+dep,'Dependency is dated after its dependent deliverable.')
    upstream_open=[]
    if upstream is None:add('roll-forward-absent','No prior roll-forward supplied. Confirm initial audit versus missing prior file; planning can proceed as a draft without inventing prior evidence.')
    else:
        upstream_open=copy.deepcopy(upstream['open_queue'])
        for row in upstream['rows']:
            if row['open_issue']:add('prior-open-'+row['document_id'],'Prior unresolved issue remains for current assessment: '+row['source']+' '+row['locator']+'.')
    return {'input':copy.deepcopy(data),'input_hash':digest(data),'upstream_snapshot':copy.deepcopy(upstream),'upstream_hash':digest(upstream),'risk_matrix':matrix,'findings':findings,'upstream_open_items':upstream_open,'supplied_materiality_arithmetic':derived,'status':'draft','ready_for_use':False,'review_status':'proposed','human_notes':[]}

def validate_state(state,allow_stale=False):
    bounded(state);fields(state,{'schema','engagement','revision','modules'})
    if state['schema']!=SCHEMA or type(state['revision']) is not int or state['revision']<1 or not isinstance(state['modules'],dict):raise ValueError('Invalid workspace')
    roll.engagement(state['engagement']);upstream=state['modules'].get(roll.MODULE)
    validate_upstream(upstream,state['engagement'])
    mod=state['modules'].get(MODULE)
    if mod is not None:
        expected_keys={'input','input_hash','upstream_snapshot','upstream_hash','risk_matrix','findings','upstream_open_items','supplied_materiality_arithmetic','status','ready_for_use','review_status','human_notes'}
        fields(mod,expected_keys)
        if mod['input']['engagement']!=state['engagement']:raise ValueError('Planning identity mismatch')
        expected=analyse(mod['input'],mod['upstream_snapshot'])
        for k in expected_keys-{'human_notes'}:
            if mod[k]!=expected[k]:raise ValueError('Corrupt planning state: '+k)
        array(mod['human_notes'])
        for note in mod['human_notes']:
            fields(note,{'note','evidence','status'})
            for v in note.values():string(v)
            if note['status'] not in ['unverified','needs-review']:raise ValueError('No authenticated approval is implemented')
        if not allow_stale and mod['upstream_hash']!=digest(upstream):raise ValueError('Prior roll-forward changed: rebuild planning and review before resume')
    elif upstream is None:raise ValueError('No supported audit module in saved state')
    return state

def prepare(data,previous=None):
    validate_input(data)
    if previous is None:state={'schema':SCHEMA,'engagement':copy.deepcopy(data['engagement']),'revision':1,'modules':{}}
    else:
        validate_state(previous,allow_stale=True)
        if previous['engagement']!=data['engagement']:raise ValueError('Do not mix engagements or periods')
        state=copy.deepcopy(previous)
    module=analyse(data,state['modules'].get(roll.MODULE));old=state['modules'].get(MODULE)
    if old:
        if old['input_hash']==module['input_hash'] and old['upstream_hash']==module['upstream_hash']:return state
        for group in ['sources','context','risks','procedures','resources','milestones']:
            if {r['id'] for r in old['input'][group]}-{r['id'] for r in data[group]}:raise ValueError('Updated planning omits prior '+group+'; retain records and explain changes in human notes')
        module['human_notes']=[{**n,'status':'needs-review'} for n in old['human_notes']]
    if previous is not None:state['revision']+=1
    state['modules'][MODULE]=module;validate_state(state);bounded(state);return state

def save_new(path,state):
    validate_state(state);payload=(json.dumps(state,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode()
    if len(payload)>LIMIT:raise ValueError('Output too large; narrow the authorised batch')
    with open(path,'xb') as f:f.write(payload);f.flush();os.fsync(f.fileno())
    if Path(path).read_bytes()!=payload:raise OSError('Read-back failed; retain safe preceding file')
    return hashlib.sha256(payload).hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('input');p.add_argument('--previous');p.add_argument('--out');p.add_argument('--resume',action='store_true');args=p.parse_args()
    if args.resume:
        if args.previous or args.out:p.error('--resume only validates and displays saved state')
        print(json.dumps(validate_state(roll.load(args.input)),indent=2));return
    if not args.out:p.error('--out requires a new private destination')
    state=prepare(roll.load(args.input),roll.load(args.previous) if args.previous else None);receipt=save_new(args.out,state)
    print(json.dumps({'saved':args.out,'sha256':receipt,'revision':state['revision'],'planning_status':'draft','findings':len(state['modules'][MODULE]['findings']),'ready_for_use':False}))
if __name__=='__main__':main()
