#!/usr/bin/env python3
"""Annual review structure/source audit. MIT. Never rates people or verifies truth."""
import argparse, hashlib, json
from datetime import date
from pathlib import Path
FORBIDDEN={'rating','score','rank','performance_category','promotion_recommendation','pay_change','disciplinary_recommendation'}
def fingerprint(c):
 return hashlib.sha256(json.dumps({k:v for k,v in c.items() if k!='manager_review'},sort_keys=True,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def audit(c):
 errors=[];warnings=[]
 def fail(s):errors.append(s)
 def dt(v,label):
  try:
   if not isinstance(v,str) or len(v)!=10:raise ValueError()
   return date.fromisoformat(v)
  except (ValueError,TypeError):fail(label+': valid YYYY-MM-DD required');return None
 def scan(v):
  if isinstance(v,dict):
   for k,x in v.items():
    if k in FORBIDDEN:fail('automated assessment field outside scope: '+k)
    scan(x)
  elif isinstance(v,list):
   for x in v:scan(x)
 if not isinstance(c,dict):return {'ok':False,'errors':['case must be an object'],'warnings':[]}
 scan(c)
 for k in ['case_id','company_id','employee_id','role','criteria_version']:
  if not isinstance(c.get(k),str) or not c[k].strip():fail(k+': nonempty text required')
 period=c.get('period',{});period=period if isinstance(period,dict) else {}
 start=dt(period.get('start'),'start');end=dt(period.get('end'),'end');cutoff=dt(c.get('evidence_cutoff'),'cutoff')
 if start and end and start>end:fail('reversed period')
 if cutoff and start and cutoff<start:fail('cutoff before period')
 interim=bool(cutoff and end and cutoff<end)
 if interim:warnings.append('Interim: review period has uncovered future dates.')
 criteria=c.get('criteria',[]);lookup={}
 if not isinstance(criteria,list) or not criteria:fail('nonempty criteria list required');criteria=[]
 for x in criteria:
  if not isinstance(x,dict):fail('criterion must be object');continue
  cid=x.get('id')
  if not isinstance(cid,str) or not cid or cid in lookup:fail('missing or duplicate criterion id');continue
  if not x.get('text') or not x.get('source'):fail(cid+': criterion text and original source required')
  a=dt(x.get('effective_from'),cid+' from');b=dt(x.get('effective_to'),cid+' to')
  if a and b and a>b:fail(cid+': reversed effective dates')
  lookup[cid]=(a,b)
 evidence=c.get('evidence',[]);records={};old=set();replacement={}
 if not isinstance(evidence,list):fail('evidence must be list');evidence=[]
 if not evidence:warnings.append('No evidence supplied. Missing records do not establish poor performance.')
 for x in evidence:
  if not isinstance(x,dict):fail('evidence must be object');continue
  eid=x.get('id')
  if not isinstance(eid,str) or not eid or eid in records:fail('missing or duplicate evidence id');continue
  records[eid]=x
  for k in ['company_id','employee_id']:
   if x.get(k)!=c.get(k):fail(eid+': mixed '+k)
  event=dt(x.get('event_date'),eid+' event');recorded=dt(x.get('recorded_date'),eid+' recorded')
  if event and start and end and not start<=event<=end:fail(eid+': event outside period')
  if event and cutoff and event>cutoff:fail(eid+': event after cutoff')
  if recorded and cutoff and recorded>cutoff:fail(eid+': record unavailable at cutoff')
  if event and recorded and recorded<event:fail(eid+': recorded before event')
  if not all(isinstance(x.get(k),str) and x[k].strip() for k in ['source','source_version','statement','author']):fail(eid+': source, version, statement and author required')
  if x.get('kind') not in {'observation','metric','account','allegation','inference'}:fail(eid+': invalid kind')
  if x.get('status') not in {'documented','verified','attributed','disputed'}:fail(eid+': invalid status')
  if x.get('kind') in {'account','allegation','inference'} and x.get('status')=='verified':fail(eid+': account/allegation/inference cannot be a verified fact')
  if x.get('status')=='disputed' or x.get('kind')=='allegation':warnings.append(eid+': unresolved account requires human review')
  cid=x.get('criterion_id')
  if cid not in lookup:fail(eid+': unknown criterion')
  else:
   a,b=lookup[cid]
   if event and a and b and not a<=event<=b:fail(eid+': criterion not effective on event date')
  if x.get('contains_excluded_sensitive_data') is True:fail(eid+': excluded sensitive content needs separate authorised process')
  if x.get('kind')=='metric':
   m=x.get('metric')
   if not isinstance(m,dict) or not all(k in m for k in ['definition','numerator','denominator','unit','period']):fail(eid+': metric definition, denominator and period required')
   else:
    n=m['numerator'];d=m['denominator']
    if not isinstance(n,(int,float)) or isinstance(n,bool) or not isinstance(d,(int,float)) or isinstance(d,bool) or d<=0:fail(eid+': numeric numerator and positive denominator required')
 for eid,x in records.items():
  prior=x.get('supersedes')
  if prior:
   if prior not in records or prior==eid:fail(eid+': invalid superseded reference')
   elif x.get('source')!=records[prior].get('source'):fail(eid+': correction refers to different source')
   else:old.add(prior)
   if prior in replacement:fail(eid+': competing corrections need resolution')
   replacement[prior]=eid
  seen={eid};p=x
  while p.get('supersedes') in records:
   ref=p['supersedes']
   if ref in seen:fail(eid+': supersession cycle');break
   seen.add(ref);p=records[ref]
 claims=c.get('claims',[])
 if not isinstance(claims,list):fail('claims must be list');claims=[]
 for x in claims:
  if not isinstance(x,dict):fail('claim must be object');continue
  kind=x.get('kind');refs=x.get('evidence_ids')
  if kind not in {'fact','account','inference','question'}:fail('unknown claim kind')
  if not isinstance(x.get('text'),str) or not x['text'].strip():fail('claim text required')
  if not isinstance(refs,list) or (not refs and kind!='question'):fail('claim references required');continue
  for ref in refs:
   if not isinstance(ref,str) or ref not in records:fail('unknown claim evidence: '+str(ref));continue
   if ref in old:fail('claim refers to superseded evidence: '+ref)
   e=records[ref]
   if kind=='fact' and (e.get('kind') not in {'observation','metric'} or e.get('status') not in {'documented','verified'}):fail('attributed/disputed evidence cannot support fact: '+ref)
 actions=c.get('actions',[])
 if not isinstance(actions,list):fail('actions must be list');actions=[]
 for x in actions:
  if not isinstance(x,dict):fail('action must be object');continue
  if x.get('status') not in {'proposed','agreed','completed','withdrawn'}:fail('invalid action status')
  for k in ['description','outcome','owner','support']:
   if not x.get(k):fail('action '+k+' required')
  dt(x.get('due_date'),'action due date')
  if x.get('status') in {'agreed','completed'} and (not x.get('decision_source') or not x.get('agreed_by')):fail('human agreement source and author required')
  if x.get('status')=='completed' and not x.get('completion_source'):fail('completion evidence required')
 try:digest=fingerprint(c)
 except (ValueError,TypeError):fail('non-finite or unsupported JSON value');digest=None
 review=c.get('manager_review')
 if review is None:warnings.append('Draft: no manager review established.')
 elif not isinstance(review,dict):fail('manager_review must be object')
 else:
  if not review.get('reviewer') or not review.get('decision_source'):fail('reviewer and explicit decision source required')
  dt(review.get('date'),'review date')
  if review.get('case_sha256')!=digest:fail('stale manager review: case revision changed')
  warnings.append('Supplied review assertion only. This helper cannot authenticate a person or approval.')
 gaps=c.get('coverage_gaps',[])
 if not isinstance(gaps,list):fail('coverage_gaps must be list')
 elif gaps:warnings.append('Partial coverage: '+str(len(gaps))+' declared gap(s).')
 if not c.get('employee_perspective_source'):warnings.append('Employee perspective not yet recorded.')
 return {'ok':not errors,'case_sha256':digest,'interim':interim,'evidence_count':len(records),'active_evidence_ids':sorted(set(records)-old),'errors':errors,'warnings':warnings}
def appendix(c,r):
 lines=['# Annual review evidence appendix','','Case: '+c['case_id'],'Period: '+str(c['period']),'Cutoff: '+c['evidence_cutoff'],'Fingerprint: '+r['case_sha256'],'','This appendix organises supplied evidence. The manager makes all assessments. The helper does not verify source truth or reviewer identity.','','## Coverage and questions']+['- '+v for v in r['warnings']]+['','## Active source records']
 for e in c['evidence']:
  if e['id'] in r['active_evidence_ids']:lines+=['','### '+e['id']+' - '+e['kind']+' / '+e['status'],e['statement'],'Source: '+e['source']+' (version '+e['source_version']+')','Event: '+e['event_date']+'. Recorded: '+e['recorded_date']+'. Criterion: '+e['criterion_id']+'. Author: '+e['author']]
 return '\n'.join(lines+['','## Next step','The manager checks originals and completes templates/review-brief.md. Preserve open questions. No employee rating, ranking or HR action is produced.'])+'\n'
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('case');p.add_argument('--output',help='New Markdown appendix. Existing files are never overwritten.');a=p.parse_args()
 try:
  c=json.loads(Path(a.case).read_text(encoding='utf-8'),parse_constant=lambda v:(_ for _ in ()).throw(ValueError('non-finite JSON')));r=audit(c);print(json.dumps(r,ensure_ascii=False,indent=2))
  if not r['ok']:return 2
  if a.output:
   with open(a.output,'x',encoding='utf-8') as f:f.write(appendix(c,r))
  return 0
 except (OSError,ValueError,TypeError) as e:print(json.dumps({'ok':False,'errors':[str(e)]}));return 2
if __name__=='__main__':raise SystemExit(main())
