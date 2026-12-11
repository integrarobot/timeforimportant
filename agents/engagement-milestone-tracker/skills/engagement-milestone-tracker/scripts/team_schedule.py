"""Supervised audit team/deadline preparation. No calendar, messaging or staff assignment actions."""
import argparse,copy,hashlib,json,os,re
from datetime import date
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo
import planning as plan
SCHEMA=plan.SCHEMA
MODULE='audit-team-schedule'
fields=plan.fields
string=plan.string
digest=plan.digest

def day(v):
    if not isinstance(v,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',v):raise ValueError('Use ISO calendar dates')
    return date.fromisoformat(v)

def hours(v,cap=None):
    if v is None:return None
    if not isinstance(v,str) or not re.fullmatch(r'\d{1,6}(?:\.\d{1,2})?',v):raise ValueError('Use nonnegative plain decimal hours or null')
    n=Decimal(v)
    if cap is not None and n>cap:raise ValueError('Hours exceed daily limit')
    return n

def validate_input(data):
    plan.bounded(data);fields(data,{'engagement','as_of','timezone','planning_decision_source_id','sources','team','availability','tasks','allocations'})
    plan.roll.engagement(data['engagement']);day(data['as_of']);string(data['timezone']);ZoneInfo(data['timezone'])
    source_map={}
    specs={'sources':{'id','client_id','engagement_id','period','location','version','locator','coverage','evidence_class'},'team':{'id','label','role_tags','eligibility','source_ids'},'availability':{'id','person_id','date','available_hours','source_ids'},'tasks':{'id','label','planning_ref','required_role','owner_id','reviewer_id','review_required','separate_reviewer_required','start_date','due_date','depends_on','remaining_hours','status','progress_source_ids','manager_confirmation_source_id','source_ids'},'allocations':{'id','task_id','person_id','date','hours','source_ids'}}
    ids={}
    for group,required in specs.items():
        rows=data[group];plan.array(rows);seen=set()
        for row in rows:
            fields(row,required);string(row['id'])
            if row['id'] in seen:raise ValueError('Duplicate '+group+' ID')
            seen.add(row['id'])
        ids[group]=seen
    for s in data['sources']:
        for key in ['client_id','engagement_id','period','location','version','locator']:string(s[key])
        e=data['engagement']
        if any(s[k]!=e[k] for k in ['client_id','engagement_id']):raise ValueError('Source identity mismatch')
        if s['period'] not in [e['prior_period'],e['current_period']]:raise ValueError('Wrong source reporting period')
        if s['coverage'] not in ['read','partial','unread'] or s['evidence_class'] not in ['current','historical','supplied-summary']:raise ValueError('Invalid source classification')
        if s['evidence_class']=='current' and s['period']!=e['current_period']:raise ValueError('Historical source labelled current')
        source_map[s['id']]=s
    ref=lambda values:plan.refs(values,source_map)
    if data['planning_decision_source_id'] is not None:ref([data['planning_decision_source_id']])
    for p in data['team']:
        string(p['label']);plan.array(p['role_tags']);
        for role in p['role_tags']:string(role)
        if len(set(p['role_tags']))!=len(p['role_tags']):raise ValueError('Duplicate role')
        if p['eligibility'] not in ['confirmed-by-manager','unknown','not-cleared']:raise ValueError('Invalid eligibility')
        ref(p['source_ids'])
    slots=set()
    for a in data['availability']:
        if a['person_id'] not in ids['team']:raise ValueError('Unknown availability person')
        day(a['date']);hours(a['available_hours'],Decimal(24));ref(a['source_ids'])
        key=(a['person_id'],a['date'])
        if key in slots:raise ValueError('Duplicate person/day capacity')
        slots.add(key)
    by_task={t['id']:t for t in data['tasks']}
    for t in data['tasks']:
        string(t['label'])
        for key in ['planning_ref','required_role']:
            if t[key] is not None:string(t[key])
        for key in ['owner_id','reviewer_id']:
            if t[key] is not None and t[key] not in ids['team']:raise ValueError('Unknown task person')
        for key in ['review_required','separate_reviewer_required']:
            if type(t[key]) is not bool:raise ValueError('Review flags must be booleans')
        if t['separate_reviewer_required'] and not t['review_required']:raise ValueError('Separate reviewer requires review_required')
        for key in ['start_date','due_date']:
            if t[key] is not None:day(t[key])
        if t['start_date'] and t['due_date'] and t['start_date']>t['due_date']:raise ValueError('Task finish precedes start')
        plan.array(t['depends_on'])
        if any(not isinstance(x,str) or x not in ids['tasks'] for x in t['depends_on']) or len(set(t['depends_on']))!=len(t['depends_on']):raise ValueError('Unknown or duplicate dependency')
        hours(t['remaining_hours'])
        if t['status'] not in ['not-started','in-progress','blocked','complete-reported','cancelled-reported']:raise ValueError('Invalid task status')
        ref(t['source_ids']);ref(t['progress_source_ids'])
        if t['manager_confirmation_source_id'] is not None:ref([t['manager_confirmation_source_id']])
    def visit(ident,active,done):
        if ident in active:raise ValueError('Cyclic task dependency')
        if ident in done:return
        for dep in by_task[ident]['depends_on']:visit(dep,active|{ident},done)
        done.add(ident)
    done=set()
    for ident in by_task:visit(ident,set(),done)
    for a in data['allocations']:
        if a['task_id'] not in ids['tasks'] or a['person_id'] not in ids['team']:raise ValueError('Unknown allocation reference')
        day(a['date'])
        if a['hours'] is None:raise ValueError('Allocation needs explicit hours')
        hours(a['hours'],Decimal(24));ref(a['source_ids'])
    return data

def upstream_of(state):
    return {k:copy.deepcopy(state['modules'][k]) for k in [plan.roll.MODULE,plan.MODULE] if k in state['modules']}

def validate_upstream(snapshot,e):
    if not isinstance(snapshot,dict) or set(snapshot)-{plan.roll.MODULE,plan.MODULE}:raise ValueError('Invalid dependency snapshot')
    if snapshot:plan.validate_state({'schema':SCHEMA,'engagement':e,'revision':1,'modules':snapshot})

def analyse(data,upstream,baselines):
    validate_input(data);validate_upstream(upstream,data['engagement']);plan.bounded(baselines)
    if not isinstance(baselines,dict) or set(baselines)!={t['id'] for t in data['tasks']}:raise ValueError('Invalid task baselines')
    for value in baselines.values():
        fields(value,{'due_date'})
        if value['due_date'] is not None:day(value['due_date'])
    e=data['engagement'];asof=data['as_of'];sources={s['id']:s for s in data['sources']};people={p['id']:p for p in data['team']};tasks={t['id']:t for t in data['tasks']};findings=[]
    def add(ident,reason,refs=(),severity='review'):
        findings.append({'id':ident,'reason':reason,'source_ids':list(refs),'severity':severity,'status':'open'})
    def current(refs):return bool(refs) and all(sources[x]['coverage']=='read' and sources[x]['evidence_class']=='current' for x in refs)
    planning=upstream.get(plan.MODULE)
    if planning is None:add('planning-absent','No planning module supplied; scope, milestones and resource needs require manager confirmation.',severity='blocker')
    if not current([data['planning_decision_source_id']] if data['planning_decision_source_id'] else []):add('planning-review-record','Current planning decision record missing or unreadable. A draft planning module is not an approved audit plan.',severity='blocker')
    planning_milestones={x['id']:x for x in planning['input']['milestones']} if planning else {}
    represented=set()
    for s in data['sources']:
        if s['coverage']!='read' or s['evidence_class']!='current':add('source-limit-'+s['id'],'Source is incomplete, historical or a supplied summary; verify coverage/current relevance.',[s['id']])
    if not tasks:add('tasks-absent','No tasks supplied; an empty board is not evidence that the engagement is complete.',severity='blocker')
    def supported_report(t):
        confirmation=t['manager_confirmation_source_id']
        return t['status'] in ['complete-reported','cancelled-reported'] and current(t['progress_source_ids']) and current([confirmation] if confirmation else [])
    rows=[]
    for t in tasks.values():
        tid=t['id'];reported=supported_report(t)
        if t['planning_ref']:
            if t['planning_ref'] not in planning_milestones:raise ValueError('Unknown planning milestone reference')
            represented.add(t['planning_ref']);old=planning_milestones[t['planning_ref']]
            if t['due_date']!=old['due_date']:add('planning-date-'+tid,'Task date differs from the planning milestone. Keep both and obtain the manager’s decision.',t['source_ids'])
        if not current(t['source_ids']):add('task-source-'+tid,'Current task/scope source needs confirmation.',t['source_ids'])
        owner=people.get(t['owner_id'])
        if owner is None:add('owner-'+tid,'Task has no named proposed owner.',t['source_ids'])
        elif owner['eligibility']!='confirmed-by-manager' or not current(owner['source_ids']):add('eligibility-'+tid,'Manager must confirm job eligibility and source; no assignment is authorised.',owner['source_ids'])
        if owner and t['required_role'] and t['required_role'] not in owner['role_tags']:add('role-'+tid,'Supplied owner role does not meet the stated task role; manager assesses suitability.',owner['source_ids'])
        if t['review_required']:
            reviewer=people.get(t['reviewer_id'])
            if reviewer is None:add('reviewer-'+tid,'Required reviewer is missing.',t['source_ids'])
            elif reviewer['eligibility']!='confirmed-by-manager' or not current(reviewer['source_ids']):add('reviewer-eligibility-'+tid,'Confirm reviewer availability/eligibility with the manager.',reviewer['source_ids'])
            if t['separate_reviewer_required'] and t['reviewer_id'] and t['reviewer_id']==t['owner_id']:add('review-separation-'+tid,'Owner and reviewer are the same despite the supplied separation requirement.',t['source_ids'])
        if not t['start_date'] or not t['due_date']:add('dates-'+tid,'Confirm task start and due date.',t['source_ids'])
        if t['remaining_hours'] is None:add('estimate-'+tid,'Remaining effort unknown; do not infer capacity sufficiency.',t['source_ids'])
        if t['status'] in ['complete-reported','cancelled-reported']:
            add('progress-claim-'+tid,'Completion/cancellation is a reported claim, not authenticated audit clearance.',t['progress_source_ids'])
            if not reported:add('progress-evidence-'+tid,'Reported closure lacks current progress and manager records; keep it pending.',t['progress_source_ids'],severity='blocker')
        if reported:deadline='reported-closed-subject-to-review'
        elif t['due_date'] is None:deadline='unknown'
        elif t['due_date']<asof:deadline='overdue'
        elif t['due_date']==asof:deadline='due-today'
        else:deadline='upcoming'
        if deadline in ['overdue','due-today']:add('deadline-'+tid,'Task is '+deadline+' as of the supplied local date; any new date needs manager review.',t['source_ids'],severity='blocker' if deadline=='overdue' else 'review')
        blockers=[dep for dep in t['depends_on'] if not supported_report(tasks[dep])]
        if blockers:add('dependency-open-'+tid,'Unresolved predecessor task(s): '+', '.join(blockers)+'.',t['source_ids'],severity='blocker')
        for dep in t['depends_on']:
            if tasks[dep]['due_date'] and t['start_date'] and tasks[dep]['due_date']>t['start_date']:add('dependency-date-'+tid+'-'+dep,'Predecessor is due after this task starts; partial overlap requires an explicit manager decision.',t['source_ids'])
        if t['status']=='blocked':add('reported-blocked-'+tid,'Task is reported blocked; owner must identify next action.',t['progress_source_ids'])
        baseline=baselines[tid]['due_date']
        if baseline!=t['due_date']:add('baseline-date-'+tid,'Due date changed from '+str(baseline)+' to '+str(t['due_date'])+'. Baseline is retained; the delay is not erased.',t['source_ids'])
        rows.append({'task_id':tid,'deadline_status':deadline,'unresolved_dependencies':blockers,'baseline_due_date':baseline,'current_due_date':t['due_date'],'assignment_status':'proposed-for-manager-review','progress_status':('reported-with-current-records' if reported else 'pending-or-unverified'),'review_status':'proposed'})
    for mid in sorted(set(planning_milestones)-represented):add('unmapped-planning-'+mid,'Planning milestone has no task mapping; preserve it in the queue.')
    availability={(a['person_id'],a['date']):a for a in data['availability']};load={};effort={tid:Decimal(0) for tid in tasks}
    for a in data['allocations']:
        key=(a['person_id'],a['date']);load[key]=load.get(key,Decimal(0))+hours(a['hours']);t=tasks[a['task_id']]
        if a['date']>=asof:effort[t['id']]+=hours(a['hours'])
        if t['owner_id']!=a['person_id']:add('allocation-owner-'+a['id'],'Allocation person differs from proposed task owner; clarify contributor/reviewer work.',a['source_ids'])
        if (t['start_date'] and a['date']<t['start_date']) or (t['due_date'] and a['date']>t['due_date']):add('allocation-date-'+a['id'],'Planned hours fall outside task dates.',a['source_ids'])
        if not current(a['source_ids']):add('allocation-source-'+a['id'],'Planned allocation lacks current supporting source.',a['source_ids'])
    daily=[]
    for person,day_value in sorted(set(load)|set(availability)):
        a=availability.get((person,day_value));capacity=hours(a['available_hours']) if a else None;usable=a is not None and capacity is not None and current(a['source_ids']);n=load.get((person,day_value),Decimal(0))
        if not usable:
            status='capacity-unknown'
            if n>0:add('capacity-'+person+'-'+day_value,'Net available hours unknown/unverified; no assumption of a full workday.',a['source_ids'] if a else [])
        elif n>capacity:status='over-capacity';add('overload-'+person+'-'+day_value,'Planned '+str(n)+'h exceeds supplied net capacity '+str(capacity)+'h.',a['source_ids'],severity='blocker')
        else:status='within-supplied-capacity'
        daily.append({'person_id':person,'date':day_value,'planned_hours':str(n),'supplied_available_hours':str(capacity) if capacity is not None else None,'capacity_status':status,'window':'past' if day_value<asof else 'as-of-or-future'})
    for tid,t in tasks.items():
        rem=hours(t['remaining_hours'])
        if rem is not None and not supported_report(t) and effort[tid]!=rem:add('effort-'+tid,'Future/as-of allocations '+str(effort[tid])+'h differ from supplied remaining estimate '+str(rem)+'h; reconcile, do not invent hours.',t['source_ids'])
    upstream_open={'planning_findings':[x['id'] for x in planning['findings']] if planning else [],'roll_forward_items':copy.deepcopy(upstream.get(plan.roll.MODULE,{}).get('open_queue',[]))}
    return {'input':copy.deepcopy(data),'input_hash':digest(data),'upstream_snapshot':copy.deepcopy(upstream),'upstream_hash':digest(upstream),'baselines':copy.deepcopy(baselines),'task_board':rows,'daily_load':daily,'findings':findings,'upstream_open_items':upstream_open,'status':'draft','ready_for_use':False,'human_notes':[]}

def validate_state(state,allow_stale=False):
    plan.bounded(state);fields(state,{'schema','engagement','revision','modules'})
    if state['schema']!=SCHEMA or type(state['revision']) is not int or state['revision']<1 or not isinstance(state['modules'],dict):raise ValueError('Invalid workspace')
    plan.roll.engagement(state['engagement']);upstream=upstream_of(state);validate_upstream(upstream,state['engagement'])
    mod=state['modules'].get(MODULE)
    if mod is None:
        if not upstream:raise ValueError('Missing supported audit module')
        return state
    required={'input','input_hash','upstream_snapshot','upstream_hash','baselines','task_board','daily_load','findings','upstream_open_items','status','ready_for_use','human_notes'};fields(mod,required)
    if mod['input']['engagement']!=state['engagement']:raise ValueError('Schedule identity mismatch')
    expected=analyse(mod['input'],mod['upstream_snapshot'],mod['baselines'])
    for key in required-{'human_notes'}:
        if mod[key]!=expected[key]:raise ValueError('Corrupt schedule state: '+key)
    plan.array(mod['human_notes'])
    for note in mod['human_notes']:
        fields(note,{'note','evidence','status'})
        for value in note.values():string(value)
        if note['status'] not in ['unverified','needs-review']:raise ValueError('No authenticated approval implemented')
    if not allow_stale and mod['upstream_hash']!=digest(upstream):raise ValueError('Planning changed; rebuild the schedule and review before resume')
    return state

def prepare(data,previous=None):
    validate_input(data)
    if previous is None:state={'schema':SCHEMA,'engagement':copy.deepcopy(data['engagement']),'revision':1,'modules':{}}
    else:
        validate_state(previous,allow_stale=True)
        if previous['engagement']!=data['engagement']:raise ValueError('Do not mix engagements or periods')
        state=copy.deepcopy(previous)
    old=state['modules'].get(MODULE);baselines={t['id']:{'due_date':t['due_date']} for t in data['tasks']}
    if old:
        if data['as_of']<old['input']['as_of']:raise ValueError('As-of date moves backwards; use a separate explicitly historical workspace')
        for group in ['sources','team','availability','tasks','allocations']:
            if {r['id'] for r in old['input'][group]}-{r['id'] for r in data[group]}:raise ValueError('Update omits prior '+group+'; retain records and document retirement/cancellation')
        baselines.update(old['baselines'])
    module=analyse(data,upstream_of(state),baselines)
    if old:
        if old['input_hash']==module['input_hash'] and old['upstream_hash']==module['upstream_hash']:return state
        module['human_notes']=[{**n,'status':'needs-review'} for n in old['human_notes']]
    if previous is not None:state['revision']+=1
    state['modules'][MODULE]=module;validate_state(state);return state

def save_new(path,state):
    validate_state(state);payload=(json.dumps(state,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode()
    if len(payload)>plan.LIMIT:raise ValueError('Output too large; narrow authorised batch')
    with open(path,'xb') as f:f.write(payload);f.flush();os.fsync(f.fileno())
    if Path(path).read_bytes()!=payload:raise OSError('Read-back failed; retain preceding safe state')
    return hashlib.sha256(payload).hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('input');p.add_argument('--previous');p.add_argument('--out');p.add_argument('--resume',action='store_true');args=p.parse_args()
    if args.resume:
        if args.previous or args.out:p.error('--resume validates/displays saved state only')
        print(json.dumps(validate_state(plan.roll.load(args.input)),indent=2));return
    if not args.out:p.error('--out requires a new private destination')
    state=prepare(plan.roll.load(args.input),plan.roll.load(args.previous) if args.previous else None);receipt=save_new(args.out,state)
    print(json.dumps({'saved':args.out,'sha256':receipt,'revision':state['revision'],'as_of':state['modules'][MODULE]['input']['as_of'],'findings':len(state['modules'][MODULE]['findings']),'ready_for_use':False}))
if __name__=='__main__':main()
