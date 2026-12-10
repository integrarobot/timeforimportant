import copy
import io
import json
from pathlib import Path
import sys
import unittest
import zipfile
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import agent_standard as S

class StandardTests(unittest.TestCase):
    def setUp(self):
        self.record=json.loads((ROOT/'standards/agent-v1/validation.example.json').read_text())
        self.record['package_version']='0.3.0'
        self.record['package'].update(status='reviewed',date='2026-12-09',evidence=['tests/RESULTS.md'])
        self.agent={'id':'future-agent','package':{'version':'0.3.0','standardVersion':'1.0','assuranceFile':'validation.json'}}
    def check(self,record=None,missing=None):
        with io.BytesIO() as data:
            with zipfile.ZipFile(data,'w') as archive:
                for name in S.REQUIRED-({missing} if missing else set()):archive.writestr(name,json.dumps(record or self.record) if name=='validation.json' else 'fixture')
            with zipfile.ZipFile(data) as archive:return S.validate(self.agent,archive)
    def test_pending_installation_and_use_can_ship(self):
        self.assertEqual(self.check(),[])
        self.assertIn('Pending verification',S.render(self.agent))
    def test_claim_needs_scope_reviewer_date_and_real_evidence(self):
        r=copy.deepcopy(self.record);r['installation']['status']='verified'
        self.assertTrue(self.check(r))
        r['installation'].update(scope='fictional local test only',reviewer='test reviewer',date='2026-12-09',evidence=['tests/RESULTS.md'])
        self.assertEqual(self.check(r),[])
        r['installation']['evidence']=['missing.md'];self.assertTrue(self.check(r))
    def test_use_cannot_bypass_installation(self):
        r=copy.deepcopy(self.record);r['use'].update(status='verified',scope='fictional scope',reviewer='reviewer',date='2026-12-09',evidence=['tests/RESULTS.md'])
        self.assertTrue(self.check(r))
    def test_missing_protocol_blocks_release(self):
        self.assertTrue(self.check(missing='validation/continuity-test.md'))
    def test_legacy_exception_is_exact_version_only(self):
        self.agent={'id':'taleb-decision-coach','package':{'version':'0.1.1'}}
        self.assertEqual(self.check(),[])
        self.agent['package']['version']='0.1.2';self.assertTrue(self.check())
