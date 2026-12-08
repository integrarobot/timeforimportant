#!/usr/bin/env python3
"""Private state persistence only. Does not read email, run AI or send mail."""
import argparse, copy, json, os, shutil, tempfile
from pathlib import Path
from datetime import datetime, timezone

def now(): return datetime.now(timezone.utc).isoformat()
def load(path): return json.loads(Path(path).read_text(encoding='utf-8'))
def validate(s):
    if s.get('schema_version')!=1: raise ValueError('Unsupported state version')
    if not isinstance(s.get('revision'),int): raise ValueError('revision missing')
    ids=set()
    for c in s.get('cases',[]):
        for k in ('id','account','thread_id','action','owner','source','last_message_id','state'):
            if not c.get(k): raise ValueError('Missing case field '+k)
        key=(c['account'],c['id'])
        if key in ids: raise ValueError('Duplicate case')
        ids.add(key)
        if c['state'] not in ('open','waiting','planned','needs_review','closed'): raise ValueError('Invalid state')
        if c['state']=='closed':
            if not c.get('resolution_evidence'): raise ValueError('Cannot close without evidence')
        elif not c.get('next_action') or not c.get('review_at'):
            raise ValueError('Open actions need next_action and review_at')
    ops=s.get('operations',[])
    keys=[x['key'] for x in ops]
    if len(keys)!=len(set(keys)): raise ValueError('Duplicate operation keys')
    for op in ops:
        if op.get('status')=='verified' and not op.get('receipt'): raise ValueError('Verified operation needs receipt')
    return s

def merge(s, batch):
    validate(s)
    if batch.get('base_revision')!=s['revision']: raise ValueError('Stale revision: reread state')
    account=batch.get('account')
    if not account or (s.get('account') and s['account']!=account): raise ValueError('Account mismatch')
    s=copy.deepcopy(s);s['account']=account
    cases={(x['account'],x['id']):x for x in s['cases']}
    for incoming in batch.get('cases',[]):
        if incoming.get('account')!=account: raise ValueError('Cross-account case')
        key=(account,incoming['id']);old=cases.get(key)
        if old:
            if incoming['last_message_id']==old['last_message_id'] and incoming!=old:
                # A changed interpretation of the same message must be explicit.
                if not batch.get('correction_reason'): raise ValueError('Same-message change needs correction_reason')
            elif incoming['last_message_id']!=old['last_message_id']:
                # Provider timestamps must be normalized by the connector/agent.
                if not incoming.get('message_at') or incoming['message_at']<=old.get('message_at',''):
                    raise ValueError('Stale or undated message update')
        cases[key]=incoming
    s['cases']=list(cases.values())
    ops={x['key']:x for x in s['operations']}
    for op in batch.get('operations',[]):
        if op['key'] in ops and op!=ops[op['key']]: raise ValueError('Operation conflict: inspect destination')
        ops[op['key']]=op
    s['operations']=list(ops.values())
    coverage=batch.get('coverage',{})
    s['coverage']=coverage
    if coverage.get('complete') is True:
        if coverage.get('unread_only') or not coverage.get('sent_checked'):
            raise ValueError('Cannot claim complete coverage without read and sent coverage')
        if not batch.get('cursor'): raise ValueError('Complete batch needs cursor')
        s['cursor']=batch['cursor'];s['last_success']=now()
    s['revision']+=1
    return validate(s)

def atomic_apply(path,batch):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    lock=path.with_suffix('.lock')
    fd=os.open(str(lock),os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
    tmp=None
    try:
        os.write(fd,json.dumps({'pid':os.getpid(),'at':now()}).encode());os.close(fd);fd=None
        old=load(path);new=merge(old,batch)
        with tempfile.NamedTemporaryFile('w',dir=str(path.parent),delete=False,encoding='utf-8') as f:
            tmp=Path(f.name);os.chmod(f.name,0o600)
            json.dump(new,f,ensure_ascii=False,indent=2);f.flush();os.fsync(f.fileno())
        validate(load(tmp))
        shutil.copy2(path,path.with_suffix('.previous.json'))
        os.replace(tmp,path);tmp=None
        if load(path)!=new: raise ValueError('Readback mismatch')
        return new
    finally:
        if fd is not None: os.close(fd)
        if tmp is not None: tmp.unlink(missing_ok=True)
        lock.unlink(missing_ok=True)

def selftest():
    base={'schema_version':1,'revision':0,'account':None,'cursor':'old','cases':[],'operations':[]}
    case={'id':'a1','account':'demo','thread_id':'t1','action':'Prepare proposal','owner':'User','source':'fixture:t1','last_message_id':'m1','message_at':'2026-12-08T09:00:00Z','state':'open','next_action':'Confirm price','review_at':'2026-12-09T09:00:00Z'}
    b={'base_revision':0,'account':'demo','cases':[case],'coverage':{'complete':False},'cursor':'new'}
    passed=[]
    s=merge(base,b);assert s['cursor']=='old';passed.append('partial_keeps_cursor')
    b['base_revision']=1;s=merge(s,b);assert len(s['cases'])==1;passed.append('duplicate_case_upsert')
    keep=merge(s,{'base_revision':2,'account':'demo','cases':[],'coverage':{'complete':False}});assert len(keep['cases'])==1;passed.append('quiet_run_keeps_pending')
    def rejected(name,action):
        try:action()
        except ValueError:passed.append(name)
        else:raise AssertionError(name)
    rejected('stale_revision_rejected',lambda:merge(s,b))
    closed={**case,'state':'closed'}
    rejected('false_close_rejected',lambda:merge(base,{**b,'base_revision':0,'cases':[closed]}))
    rejected('other_account_rejected',lambda:merge(s,{**b,'base_revision':2,'account':'other'}))
    rejected('unread_only_coverage_rejected',lambda:merge(base,{**b,'base_revision':0,'coverage':{'complete':True,'unread_only':True,'sent_checked':True}}))
    rejected('unverified_receipt_rejected',lambda:merge(base,{**b,'base_revision':0,'operations':[{'key':'draft1','status':'verified'}]}))
    with tempfile.TemporaryDirectory() as d:
        p=Path(d)/'state.json';p.write_text(json.dumps(base),encoding='utf-8')
        atomic_apply(p,{**b,'base_revision':0});assert load(p)['revision']==1 and load(p.with_suffix('.previous.json'))==base
        passed.append('atomic_write_and_readback')
        p.with_suffix('.lock').write_text('occupied')
        try:atomic_apply(p,{**b,'base_revision':1})
        except FileExistsError:passed.append('concurrent_writer_blocked')
        else:raise AssertionError('lock')
    print(json.dumps({'scope':'deterministic_state_only','passed':passed,'model_tested':False,'mail_connected':False},indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('command',choices=['validate','apply','selftest']);p.add_argument('--state');p.add_argument('--batch');a=p.parse_args()
    if a.command=='selftest': selftest()
    elif a.command=='validate':validate(load(a.state));print('State valid')
    else:print(json.dumps(atomic_apply(a.state,load(a.batch)),ensure_ascii=False,indent=2))
