"""Component tests only: isolated process restart and private CSV calculations."""
import csv
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
ROOT = Path(__file__).resolve().parents[1]
P = ROOT
spec = importlib.util.spec_from_file_location('inbox_measure', P / 'scripts/measure.py')
measure = importlib.util.module_from_spec(spec); spec.loader.exec_module(measure)

class ContinuityTests(unittest.TestCase):
    def test_restart_quiet_run_replay_and_failed_save(self):
        with tempfile.TemporaryDirectory() as d:
            state = Path(d) / 'state.json'; batch = Path(d) / 'batch.json'
            initial = json.loads((P/'state/example.json').read_text()); state.write_text(json.dumps(initial))
            case = {'id':'fictional-1','account':'fictional','thread_id':'t1','action':'Prepare reply','owner':'Owner','source':'fixture:t1','last_message_id':'m1','message_at':'2026-12-09T08:00:00Z','state':'waiting','next_action':'Review promised document','review_at':'2026-12-10T09:00:00Z'}
            op = {'key':'fictional-draft-v1','status':'verified','receipt':'fixture:receipt'}
            def apply(value, success=True):
                batch.write_text(json.dumps(value))
                r = subprocess.run([sys.executable,str(P/'scripts/state.py'),'apply','--state',str(state),'--batch',str(batch)],capture_output=True,text=True)
                self.assertEqual(r.returncode == 0, success, r.stderr)
                return json.loads(state.read_text()) if success else None
            value = {'base_revision':initial['revision'],'account':'fictional','cases':[case],'operations':[op],'coverage':{'complete':False}}
            first = apply(value)
            # Every call starts another process. No Python globals or original chat can carry case state.
            replay = apply({**value,'base_revision':first['revision']})
            self.assertEqual(replay['cases'],[case]);self.assertEqual(replay['operations'],[op])
            quiet = apply({'base_revision':replay['revision'],'account':'fictional','cases':[],'coverage':{'complete':False}})
            self.assertEqual(quiet['cases'],[case]);self.assertEqual(quiet['cursor'],initial['cursor'])
            before = state.read_bytes()
            apply({**value,'base_revision':0},False);self.assertEqual(state.read_bytes(),before)
            # A pre-existing writer lock models interruption before replacement. The last checkpoint survives.
            state.with_suffix('.lock').write_text('fixture interrupted writer')
            apply({**value,'base_revision':quiet['revision']},False);self.assertEqual(state.read_bytes(),before)
            state.with_suffix('.lock').unlink()
            state.write_text('{broken')
            apply({**value,'base_revision':quiet['revision']},False)
            state.unlink()
            r=subprocess.run([sys.executable,str(P/'scripts/state.py'),'validate','--state',str(state)],capture_output=True)
            self.assertNotEqual(r.returncode,0)

class MeasurementTests(unittest.TestCase):
    def row(self,period='pilot',**changes):
        r={'period':period,'date':'2026-12-09' if period=='pilot' else '2026-12-08','stratum':'routine','units':'10','accepted_results':'8',**{f:'0' for f in measure.COUNTS+measure.VALUES if f not in ('units','accepted_results')}}
        r.update(changes);return r
    def test_complete_human_time_and_explicit_setup(self):
        result=measure.summarise([self.row('baseline',manual_minutes='100'),self.row(manual_minutes='20',review_minutes='10',correction_minutes='5',maintenance_minutes='5',service_cost='4')],60,10)
        self.assertEqual(result['pilot_minutes_with_setup'],46)
        self.assertEqual(result['observed_net_minutes'],54)
        self.assertEqual(result['service_cost_per_accepted_result'],.5)
        self.assertEqual(result['decision'],'requires process owner review')
    def test_negative_saving_is_preserved(self):
        r=measure.summarise([self.row('baseline',manual_minutes='10'),self.row(review_minutes='20')],0,1)
        self.assertEqual(r['observed_net_minutes'],-10)
    def test_missing_stratum_and_zero_acceptance_stay_unknown(self):
        r=measure.summarise([self.row('baseline'),self.row(stratum='complex',accepted_results='0')],0,1)
        self.assertIsNone(r['observed_net_minutes']);self.assertIsNone(r['service_cost_per_accepted_result'])
    def test_case_mix_is_weighted_by_actual_pilot(self):
        rows=[self.row('baseline',manual_minutes='100'),self.row('baseline',stratum='complex',units='2',accepted_results='2',manual_minutes='100'),self.row(units='1',accepted_results='1'),self.row(stratum='complex',units='4',accepted_results='4')]
        self.assertEqual(measure.summarise(rows,0,1)['baseline_minutes_for_pilot_mix'],210)
    def test_critical_incident_pauses_work(self):
        self.assertTrue(measure.summarise([self.row('baseline'),self.row(false_closures='1')],0,1)['critical_incident'])
    def test_invalid_or_duplicate_observations_rejected(self):
        for change in ({'manual_minutes':'nan'},{'units':'1.5'},{'accepted_results':'11'},{'review_minutes':'-1'}):
            with self.subTest(change=change),self.assertRaises(ValueError):
                measure.summarise([self.row('baseline'),self.row(**change)],0,1)
        with self.assertRaises(ValueError):measure.summarise([self.row('baseline'),self.row(),self.row()],0,1)
