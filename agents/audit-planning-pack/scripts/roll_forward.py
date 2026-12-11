"""Structured-inventory preparation only. No original-document reading or audit approval."""
import argparse, copy, hashlib, json, os
from pathlib import Path
SCHEMA='tfi.audit-workspace/1'
MODULE='roll-forward'
LIMIT=2*1024*1024
KINDS={'permanent','annual-template','annual-evidence','prior-issue','unknown'}

def digest(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()

def bounded(value):
    if len(json.dumps(value,ensure_ascii=False).encode())>LIMIT: raise ValueError('JSON exceeds 2 MiB')
    def walk(v,depth=0):
        if depth>20: raise ValueError('Nested data exceeds limit')
        if isinstance(v,str) and len(v)>4000: raise ValueError('String exceeds limit')
        if isinstance(v,dict):
            for k,x in v.items():walk(k,depth+1);walk(x,depth+1)
        elif isinstance(v,list):
            if len(v)>1000:raise ValueError('List exceeds limit')
            for x in v:walk(x,depth+1)
        elif v is not None and not isinstance(v,(str,bool,int,float)):raise ValueError('Unsupported value')
    walk(value)

def fields(obj,required,optional=()):
    if not isinstance(obj,dict) or set(obj)-set(required)-set(optional) or set(required)-set(obj):raise ValueError('Missing or unknown fields')

def string(v):
    if not isinstance(v,str) or not v.strip():raise ValueError('Nonblank string required')

def engagement(e):
    fields(e,{'engagement_id','client_id','prior_period','current_period'})
    for v in e.values():string(v)
    if e['prior_period']==e['current_period']:raise ValueError('Periods must differ')

def validate_inventory(data):
    bounded(data);fields(data,{'engagement','acceptance_status','changes','documents'})
    engagement(data['engagement'])
    if data['acceptance_status'] not in ['confirmed-by-user','unknown','not-accepted']:raise ValueError('Invalid acceptance status')
    if not isinstance(data['changes'],list) or not isinstance(data['documents'],list) or not data['documents'] or len(data['documents'])>250:raise ValueError('Invalid record lists or too many documents')
    for change in data['changes']:
        fields(change,{'description','source','locator'})
        for v in change.values():string(v)
    seen=set()
    for d in data['documents']:
        fields(d,{'id','client_id','engagement_id','period','source','version','locator','kind','coverage','open_issue'})
        for k in ['id','client_id','engagement_id','period','source','version','locator']:string(d[k])
        if d['id'] in seen:raise ValueError('Duplicate document ID')
        seen.add(d['id'])
        e=data['engagement']
        if d['client_id']!=e['client_id'] or d['engagement_id']!=e['engagement_id'] or d['period']!=e['prior_period']:raise ValueError('Document identity or prior period mismatch')
        if d['kind'] not in KINDS or d['coverage'] not in ['read','partial','unread'] or not isinstance(d['open_issue'],bool):raise ValueError('Invalid document classification')
    return data

def analyse(data):
    validate_inventory(data);rows=[]
    for d in data['documents']:
        if d['coverage']!='read':action='hold-for-clarification';reason='Original source coverage incomplete; no reuse recommendation.'
        elif d['kind']=='permanent':action='refresh-before-reuse';reason='Auditor must check current relevance; document age alone proves neither validity nor expiry.'
        elif d['kind']=='annual-template':action='blank-current-year-template';reason='Only structure may be reused after review; remove prior values, results, approvals and conclusions in a separate draft.'
        elif d['kind']=='annual-evidence':action='historical-context-only';reason='Prior-year evidence, results and sign-offs do not establish current-year evidence.'
        elif d['kind']=='prior-issue':action='follow-up-required';reason='Prior issue remains for current review; do not infer resolution.'
        else:action='hold-for-clarification';reason='Auditor classification is needed.'
        rows.append({'document_id':d['id'],'source':d['source'],'version':d['version'],'locator':d['locator'],'coverage':d['coverage'],'proposed_action':action,'reason':reason,'review_status':'proposed','open_issue':d['open_issue'] or d['kind']=='prior-issue','current_evidence_required':True})
    return {'input':copy.deepcopy(data),'input_hash':digest(data),'rows':rows,'changes_status':'supplied-not-independently-verified' if data['changes'] else 'unknown','ready_for_use':False,'acceptance_status':data['acceptance_status'],'open_queue':[r['document_id'] for r in rows],'human_notes':[]}

def validate_state(state):
    bounded(state);fields(state,{'schema','engagement','revision','modules'})
    if state['schema']!=SCHEMA or type(state['revision']) is not int or state['revision']<1 or not isinstance(state['modules'],dict):raise ValueError('Invalid workspace')
    engagement(state['engagement']);module=state['modules'].get(MODULE)
    if not isinstance(module,dict):raise ValueError('Missing roll-forward module')
    required={'input','input_hash','rows','changes_status','ready_for_use','acceptance_status','open_queue','human_notes'}
    fields(module,required)
    expected=analyse(module['input'])
    if module['input']['engagement']!=state['engagement']:raise ValueError('Workspace identity mismatch')
    for key in required-{'human_notes'}:
        if module[key]!=expected[key]:raise ValueError('State integrity mismatch: '+key)
    if not isinstance(module['human_notes'],list):raise ValueError('Invalid human notes')
    for note in module['human_notes']:
        fields(note,{'document_id','source_version','note','decision_evidence','status'})
        for v in note.values():string(v)
        if note['status'] not in ['unverified','needs-review']:raise ValueError('Helper cannot authenticate human approval')
    return state

def prepare(data,previous=None):
    module=analyse(data)
    if previous is not None:
        validate_state(previous)
        if previous['engagement']!=data['engagement']:raise ValueError('Do not mix engagements or periods')
        old=previous['modules'][MODULE]
        if old['input_hash']==module['input_hash']:return copy.deepcopy(previous)
        # Incremental updates are complete inventories; silent omission must never remove quiet open work.
        if {d['id'] for d in old['input']['documents']}-{d['id'] for d in data['documents']}:raise ValueError('New inventory omits prior records; retain them and explain exclusions in human notes')
        module['human_notes']=[{**n,'status':'needs-review'} for n in old['human_notes']]
        state=copy.deepcopy(previous);state['revision']+=1
    else:state={'schema':SCHEMA,'engagement':copy.deepcopy(data['engagement']),'revision':1,'modules':{}}
    state['modules'][MODULE]=module
    validate_state(state);return state

def load(path):
    p=Path(path)
    if p.stat().st_size>LIMIT:raise ValueError('Input too large')
    def unique(pairs):
        out={}
        for k,v in pairs:
            if k in out:raise ValueError('Duplicate JSON key')
            out[k]=v
        return out
    return json.loads(p.read_text(),object_pairs_hook=unique,parse_constant=lambda x:(_ for _ in ()).throw(ValueError('Nonfinite number')))

def save_new(path,state):
    validate_state(state)
    payload=(json.dumps(state,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode()
    if len(payload)>LIMIT:raise ValueError('Output too large; split the authorised scope before preparing')
    # Exclusive creation prevents overwriting even when the path appeared after a prior check.
    with open(path,'xb') as f:f.write(payload);f.flush();os.fsync(f.fileno())
    actual=Path(path).read_bytes()
    if actual!=payload:raise OSError('Read-back failed; retain previous checkpoint')
    return hashlib.sha256(actual).hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('input',help='Verified inventory JSON, or saved workspace with --resume');p.add_argument('--previous');p.add_argument('--out');p.add_argument('--resume',action='store_true');args=p.parse_args()
    if args.resume:
        if args.previous or args.out:p.error('--resume only validates and displays the saved workspace')
        state=validate_state(load(args.input));print(json.dumps(state,indent=2));return
    if not args.out:p.error('--out requires a new private destination path')
    state=prepare(load(args.input),load(args.previous) if args.previous else None)
    receipt=save_new(args.out,state);print(json.dumps({'saved':args.out,'sha256':receipt,'revision':state['revision'],'open_items':len(state['modules'][MODULE]['open_queue']),'ready_for_use':False}))
if __name__=='__main__':main()
