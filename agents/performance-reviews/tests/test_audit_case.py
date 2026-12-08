import copy, importlib.util, json, subprocess, sys, tempfile, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('annual_audit',ROOT/'scripts/audit_case.py');auditmod=importlib.util.module_from_spec(spec);spec.loader.exec_module(auditmod)
class AuditAnnualReview(unittest.TestCase):
 def setUp(self):self.c=json.loads((ROOT/'examples/fictional-case.json').read_text())
 def result(self):return auditmod.audit(self.c)
 def rejected(self,phrase):
  r=self.result();self.assertFalse(r['ok']);self.assertTrue(any(phrase in s for s in r['errors']),r)
 def test_partial_dossier_is_not_complete_evidence(self):
  r=self.result();self.assertTrue(r['ok']);self.assertTrue(any('Partial' in s for s in r['warnings']));self.assertTrue(any('Employee perspective' in s for s in r['warnings']))
 def test_same_name_different_employee_blocks_merge(self):self.c['evidence'][0]['employee_id']='FICTITIOUS-E02';self.rejected('mixed employee_id')
 def test_other_company_never_enters_case(self):self.c['evidence'][0]['company_id']='OTHER';self.rejected('mixed company_id')
 def test_prior_year_evidence_is_not_current(self):self.c['evidence'][0]['event_date']='2024-12-30';self.rejected('outside period')
 def test_material_unavailable_at_cutoff_cannot_leak_in(self):self.c['evidence'][0]['recorded_date']='2026-01-11';self.rejected('unavailable at cutoff')
 def test_unfinished_year_stays_interim(self):
  self.c['evidence_cutoff']='2025-08-01';r=self.result();self.assertTrue(r['ok']);self.assertTrue(r['interim'])
 def test_later_goal_cannot_apply_retroactively(self):self.c['criteria'][0]['effective_from']='2025-09-01';self.rejected('not effective')
 def test_undefined_criterion_blocks_comparison(self):self.c['evidence'][0]['criterion_id']='made-up';self.rejected('unknown criterion')
 def test_disputed_account_cannot_be_fact(self):self.c['evidence'][0].update(kind='account',status='disputed');self.rejected('cannot support fact')
 def test_disputed_account_remains_visible_without_verdict(self):
  self.c['evidence'][0].update(kind='account',status='disputed');self.c['claims'][0]['kind']='account';r=self.result();self.assertTrue(r['ok']);self.assertTrue(any('unresolved account' in s for s in r['warnings']))
 def test_metric_with_zero_denominator_never_passes(self):self.c['evidence'][0]['metric']['denominator']=0;self.rejected('positive denominator')
 def test_duplicate_evidence_does_not_increase_weight(self):self.c['evidence'].append(copy.deepcopy(self.c['evidence'][0]));self.rejected('duplicate evidence')
 def test_corrected_evidence_supersedes_old_version(self):
  new=copy.deepcopy(self.c['evidence'][0]);new.update(id='E02',source_version='v2',supersedes='E01');self.c['evidence'].append(new);self.c['claims'][0]['evidence_ids']=['E02'];r=self.result();self.assertTrue(r['ok']);self.assertEqual(r['active_evidence_ids'],['E02'])
 def test_old_claim_invalid_after_source_correction(self):
  new=copy.deepcopy(self.c['evidence'][0]);new.update(id='E02',source_version='v2',supersedes='E01');self.c['evidence'].append(new);self.rejected('superseded evidence')
 def test_unknown_claim_source_fails(self):self.c['claims'][0]['evidence_ids']=['E99'];self.rejected('unknown claim evidence')
 def test_automated_rating_is_rejected(self):self.c['rating']=4;self.rejected('assessment field')
 def test_proposal_cannot_become_agreement_without_source(self):self.c['actions'][0]['status']='agreed';self.rejected('human agreement')
 def test_completion_needs_outcome_evidence(self):self.c['actions'][0].update(status='completed',decision_source='fictional://meeting/1',agreed_by='FICTITIOUS-MANAGER');self.rejected('completion evidence')
 def test_changed_evidence_invalidates_review(self):
  self.c['manager_review']={'reviewer':'FICTITIOUS-MANAGER','date':'2026-01-15','decision_source':'fictional://review/1','case_sha256':auditmod.fingerprint(self.c)};self.assertTrue(self.result()['ok']);self.c['coverage_gaps'].append('New missing source');self.rejected('stale manager review')
 def test_no_evidence_is_gap_not_rating(self):
  self.c['evidence']=[];self.c['claims']=[];r=self.result();self.assertTrue(r['ok']);self.assertTrue(any('Missing records' in s for s in r['warnings']))
 def test_exclusive_output_preserves_existing_review(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'review.md';p.write_text('existing human-reviewed file');r=subprocess.run([sys.executable,str(ROOT/'scripts/audit_case.py'),str(ROOT/'examples/fictional-case.json'),'--output',str(p)],capture_output=True,text=True);self.assertEqual(r.returncode,2);self.assertEqual(p.read_text(),'existing human-reviewed file')
if __name__=='__main__':unittest.main()
