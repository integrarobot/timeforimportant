import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

MODULE=Path(__file__).resolve().parents[1]/'scripts/journal.py'
spec=importlib.util.spec_from_file_location('taleb_journal',MODULE)
journal=importlib.util.module_from_spec(spec);spec.loader.exec_module(journal)

def analysis():
    return {'event_id':'E1','decision_id':'D1','kind':'analysis','recorded_at':'2026-12-08T12:00:00+01:00','actor':'agent:test','payload':{'question':'Test a new service?','selected_alternative':'Original commitment','protected_unit':'Fictional company','horizon':'Six months','terminal_exposure':'unknown','containment_evidence':[],'recommendation':'REDESIGN','rationale':'The guarantee has no bound.','cumulative_loss_limit':None,'review_trigger':'Before any commitment','human_decision':None}}

class JournalTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.path=Path(self.tmp.name)/'state.json'
    def tearDown(self): self.tmp.cleanup()
    def test_attractive_learning_cannot_offset_terminal_hazard(self):
        event=analysis();event['payload'].update(recommendation='EXECUTE',learning='Very high',expected_benefit='Very large')
        for exposure in ('unknown','uncontained'):
            event['payload']['terminal_exposure']=exposure
            with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
        self.assertFalse(self.path.exists())
    def test_small_pilot_requires_its_own_containment(self):
        event=analysis();event['payload'].update(recommendation='SMALL_TEST',selected_alternative='Smaller trial')
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
        event['payload'].update(terminal_exposure='contained',containment_evidence=['Synthetic cancellable trial agreement'],cumulative_loss_limit='EUR200 including all repeat costs')
        self.assertEqual(journal.append_event(self.path,event),'appended-and-read-back')
    def test_unknown_bound_is_not_zero(self):
        event=analysis();event['payload'].update(recommendation='EXECUTE',terminal_exposure='contained',containment_evidence=['Synthetic source'])
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
    def test_duplicate_replay_does_not_duplicate_and_conflict_preserves_original(self):
        event=analysis();journal.append_event(self.path,event)
        self.assertEqual(journal.append_event(self.path,event),'unchanged')
        changed=copy.deepcopy(event);changed['payload']['rationale']='Rewritten after outcome'
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,changed)
        self.assertEqual(journal.load_state(self.path)['events'],[event])
    def test_analysis_cannot_claim_human_decision(self):
        event=analysis();event['payload']['human_decision']='Approved'
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
    def test_human_decision_is_separate_and_recoverable(self):
        event=analysis();journal.append_event(self.path,event)
        decision={'event_id':'E2','decision_id':'D1','kind':'human-decision','recorded_at':'2026-12-08T12:05:00+01:00','actor':'human:fictional-owner','payload':{'statement':'Redesign before committing','source':'Synthetic test dialogue'}}
        journal.append_event(self.path,decision)
        self.assertEqual(journal.load_state(self.path)['events'],[event,decision])
        self.assertEqual(journal.load_state(self.path.with_name('state.json.previous'))['events'],[event])
    def test_unsourced_review_is_rejected(self):
        journal.append_event(self.path,analysis())
        event={'event_id':'E2','decision_id':'D1','kind':'review','recorded_at':'2026-12-09T12:00:00+01:00','actor':'agent:test','payload':{'conclusion':'Success proves skill'}}
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
    def test_corrupt_state_and_active_lock_are_preserved(self):
        self.path.write_text('{broken')
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,analysis())
        self.assertEqual(self.path.read_text(),'{broken')
        self.path.unlink();lock=self.path.with_name('state.json.lock');lock.write_text('active')
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,analysis())
        self.assertTrue(lock.exists());self.assertFalse(self.path.exists())
    def test_outcome_requires_existing_decision(self):
        event={'event_id':'E2','decision_id':'D1','kind':'outcome','recorded_at':'2026-12-09T12:00:00+01:00','actor':'agent:test','payload':{'result':'Test ended','sources':['Synthetic receipt']}}
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
    def test_placeholder_or_naive_timestamp_not_saved(self):
        event=analysis();event['recorded_at']='REPLACE-WITH-TIME'
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)
        event['recorded_at']='2026-12-08T12:00:00'
        with self.assertRaises(journal.JournalError):journal.append_event(self.path,event)

if __name__=='__main__':unittest.main()
