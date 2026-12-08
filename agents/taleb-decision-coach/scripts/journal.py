#!/usr/bin/env python3
"""Private logical append-only journal. Structure checks do not prove truth.
MIT; Time for Important — Javier Martín, 2026. Python 3.9+, standard library.
"""
import argparse
import copy
from datetime import datetime
import json
import os
from pathlib import Path
import tempfile

RECOMMENDATIONS = {'AVOID','REDESIGN','SMALL_TEST','EXECUTE','WAIT','INSUFFICIENT_INFO'}
KINDS = {'analysis','human-decision','outcome','review'}

class JournalError(ValueError):
    pass

def canonical(obj):
    return json.dumps(obj,ensure_ascii=False,sort_keys=True,allow_nan=False)

def validate_event(event):
    if not isinstance(event,dict):
        raise JournalError('Event must be an object')
    for field in ('event_id','decision_id','kind','recorded_at','actor'):
        if not isinstance(event.get(field),str) or not event[field].strip() or 'REPLACE-' in event[field]:
            raise JournalError('Missing actual '+field)
    if event['kind'] not in KINDS:
        raise JournalError('Unknown event kind')
    try:
        stamp=datetime.fromisoformat(event['recorded_at'].replace('Z','+00:00'))
        if stamp.tzinfo is None: raise ValueError()
    except ValueError:
        raise JournalError('recorded_at needs a real ISO8601 timestamp with timezone')
    payload=event.get('payload')
    if not isinstance(payload,dict) or not payload:
        raise JournalError('Missing payload')
    if event['kind']=='analysis':
        for field in ('question','selected_alternative','rationale'):
            if not isinstance(payload.get(field),str) or not payload[field].strip() or 'REPLACE-' in payload[field]:
                raise JournalError('Missing actual '+field)
        exposure=payload.get('terminal_exposure')
        recommendation=payload.get('recommendation')
        if exposure not in ('unknown','uncontained','contained') or recommendation not in RECOMMENDATIONS:
            raise JournalError('Invalid exposure or recommendation')
        if recommendation in ('EXECUTE','SMALL_TEST'):
            if exposure!='contained':
                raise JournalError('An unresolved terminal exposure cannot be offset by other advantages')
            for field in ('protected_unit','horizon','cumulative_loss_limit','review_trigger'):
                if payload.get(field) is None or payload.get(field)=='':
                    raise JournalError('A ready next step requires '+field)
            if not isinstance(payload.get('containment_evidence'),list) or not payload['containment_evidence']:
                raise JournalError('Containment requires evidence, not just a label')
        if payload.get('human_decision') is not None:
            raise JournalError('Record a real human decision as a separate event')
    if event['kind']=='human-decision':
        if not event['actor'].startswith('human:') or not payload.get('statement') or not payload.get('source'):
            raise JournalError('A human decision needs a human actor, actual statement and source')
    if event['kind'] in ('outcome','review') and not payload.get('sources'):
        raise JournalError('Outcome and review events need sources')
    canonical(event)

def load_state(path):
    path=Path(path)
    if not path.exists(): return {'schema_version':1,'events':[]}
    try: state=json.loads(path.read_text(encoding='utf-8'))
    except (ValueError,OSError) as exc: raise JournalError('Cannot read valid state; preserve it and recover deliberately') from exc
    if not isinstance(state,dict) or state.get('schema_version')!=1 or not isinstance(state.get('events'),list):
        raise JournalError('Unsupported state; do not overwrite')
    ids=set()
    for event in state['events']:
        validate_event(event)
        if event['event_id'] in ids: raise JournalError('Duplicate event IDs in existing state')
        ids.add(event['event_id'])
    return state

def atomic_write(path,text):
    fd,tmp=tempfile.mkstemp(prefix='.'+path.name+'-',dir=str(path.parent))
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as stream:
            stream.write(text);stream.flush();os.fsync(stream.fileno())
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp): os.unlink(tmp)

def append_event(path,event):
    validate_event(event)
    path=Path(path)
    path.parent.mkdir(parents=True,exist_ok=True)
    lock=path.with_name(path.name+'.lock')
    try: fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
    except FileExistsError as exc: raise JournalError('Journal locked; inspect active writer before recovery') from exc
    try:
        os.close(fd)
        state=load_state(path)
        for prior in state['events']:
            if prior['event_id']==event['event_id']:
                if canonical(prior)==canonical(event): return 'unchanged'
                raise JournalError('Event ID already exists with different content; append a new revision')
        if event['kind']!='analysis' and not any(x['decision_id']==event['decision_id'] for x in state['events']):
            raise JournalError('No original analysis for this decision')
        prior_bytes=path.read_text(encoding='utf-8') if path.exists() else None
        if prior_bytes is not None:
            atomic_write(path.with_name(path.name+'.previous'),prior_bytes)
        state['events'].append(copy.deepcopy(event))
        atomic_write(path,canonical(state)+'\n')
        saved=load_state(path)
        if canonical(saved['events'][-1])!=canonical(event):
            raise JournalError('Read-back failed')
        return 'appended-and-read-back'
    finally:
        os.unlink(lock)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='command',required=True)
    add=sub.add_parser('append');add.add_argument('--state',required=True);add.add_argument('--event',required=True)
    show=sub.add_parser('show');show.add_argument('--state',required=True);show.add_argument('--decision')
    args=parser.parse_args()
    try:
        if args.command=='append':
            result=append_event(args.state,json.loads(Path(args.event).read_text(encoding='utf-8')))
            print(json.dumps({'status':result,'state':str(Path(args.state))}))
        else:
            events=load_state(args.state)['events']
            if args.decision: events=[x for x in events if x['decision_id']==args.decision]
            print(json.dumps({'exists':Path(args.state).exists(),'events':events},ensure_ascii=False,indent=2))
    except (JournalError,ValueError,OSError) as exc:
        parser.exit(2,str(exc)+'\n')

if __name__=='__main__': main()
