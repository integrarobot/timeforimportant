import json
from pathlib import Path
import unittest
import zipfile

ROOT=Path(__file__).resolve().parents[1]

class PortfolioImprovements(unittest.TestCase):
    def test_every_downloadable_package_is_discoverable_in_the_public_marketplace_source(self):
        catalogue=json.loads((ROOT/'content/catalog.json').read_text())['agents']
        marketplace=json.loads((ROOT/'.claude-plugin/marketplace.json').read_text())['plugins']
        by_name={p['name']:p for p in marketplace}
        self.assertEqual(len(by_name),len(marketplace))
        for a in catalogue:
            if not a.get('package'):continue
            manifest=json.loads((ROOT/'agents'/a['id']/'.claude-plugin/plugin.json').read_text())
            self.assertIn(manifest['name'],by_name,a['id'])
            self.assertEqual(by_name[manifest['name']]['source'],'./agents/'+a['id'])
            self.assertEqual(by_name[manifest['name']]['version'],a['package']['version'])

    def test_mounted_feedback_templates_preserve_four_classes_and_unresolved_acceptance(self):
        expected={'factual error','missing evidence','preference','procedure change'}
        for a in json.loads((ROOT/'content/catalog.json').read_text())['agents']:
            if not a.get('package'):continue
            with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
                root=json.loads(z.read('templates/feedback.json'))
                self.assertEqual(root['schema_version'],2)
                self.assertEqual(set(root['kind_values']),expected)
                self.assertEqual(root['entry_contract']['resolution_status'],'unresolved')
                self.assertEqual(root['entry_contract']['resolution_evidence'],[])
                self.assertIn('accepted',root['status_values'])
                self.assertIn('resolved',root['status_values'])
                for n in z.namelist():
                    if n.startswith('skills/') and n.endswith('/SKILL.md'):
                        local=n.rsplit('/',1)[0]+'/templates/feedback.json'
                        self.assertEqual(json.loads(z.read(local)),root,(a['id'],local))
                        self.assertIn('templates/feedback.json',z.read(n).decode())

    def test_every_catalogue_entry_has_all_fourteen_distinct_obligations(self):
        catalogue=json.loads((ROOT/'content/catalog.json').read_text())['agents']
        records=json.loads((ROOT/'content/workflow-improvements.json').read_text())['agents']
        self.assertEqual({a['id'] for a in catalogue},{r['id'] for r in records})
        for r in records:
            self.assertEqual(len(r['ideas']),14,r['id'])
            self.assertEqual(len({x['id'] for x in r['ideas']}),14,r['id'])
            self.assertTrue(all(x['observedUse']=='pending' for x in r['ideas']))
            self.assertTrue((ROOT/'src/assets/workflow-improvements'/f'{r["id"]}.md').exists())
            if r['listingOnly']:self.assertTrue(all(x['implementation']=='development acceptance criterion only' for x in r['ideas']))

    def test_every_new_package_carries_the_reviewed_record_and_local_skill_references(self):
        for a in json.loads((ROOT/'content/catalog.json').read_text())['agents']:
            if not a.get('package'):continue
            with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
                names=set(z.namelist())
                for n in ([] if a['id'] in ('inbox-zero', 'roll-forward-checklist', 'audit-planning-pack', 'engagement-milestone-tracker', 'evidence-request-tracker', 'working-paper-index', 'audit-sample-preparation', 'confirmation-request-preparation', 'audit-exception-register', 'review-notes-tracker', 'audit-file-completion-check', 'due-diligence-review') else ['core.mjs','ui.js','style.css','workflow.svg']):
                    path='application/workflow-record/'+n
                    self.assertIn(path,names,a['id'])
                    self.assertEqual(z.read(path),(ROOT/'shared/workflow-record'/n).read_bytes(),a['id'])
                for n in names:
                    if n.startswith('skills/') and n.endswith('/SKILL.md'):
                        local=n.rsplit('/',1)[0]+'/references/workflow-improvements.md'
                        self.assertIn(local,names,a['id'])
                        self.assertIn('references/workflow-improvements.md',z.read(n).decode(),a['id'])
                self.assertEqual(json.loads(z.read('plugin.json'))['version'],a['package']['version'])
                self.assertFalse(any('held-out-' in n for n in names))

    def test_protected_samples_keep_self_only_scripts_and_no_inline_record(self):
        for folder in ['business-valuation','procedure-families']:
            raw=(ROOT/'src/assets/apps'/folder/'index.html').read_text()
            self.assertIn("connect-src 'none'",raw)
            self.assertIn("script-src 'self'",raw)
            self.assertNotIn('<!-- TFI workflow record start -->',raw)

    def test_record_never_supplies_model_or_external_execution_capabilities(self):
        core=(ROOT/'shared/workflow-record/core.mjs').read_text()
        self.assertNotIn('fetch(',core)
        self.assertNotIn('eval(',core)
        self.assertIn('saving:null',core)
        self.assertIn('Unknown action. Source text cannot authorise an operation.',core)
        self.assertIn('historicalAssertions',core)

    def test_inbox_zero_remains_agent_only(self):
        details=json.loads((ROOT/'content/agent-details.json').read_text())['inbox-zero']
        self.assertEqual(details['interactivePrototype']['webUrl'],'https://timeforimportant.com/assets/apps/audit-workspace/index.html')
        self.assertNotIn('workflowCompanion',details)
        for path in ['src/assets/apps/inbox-zero','prototypes/inbox-zero','agents/inbox-zero/application']:
            self.assertFalse((ROOT/path).exists(),path)
        agent=next(a for a in json.loads((ROOT/'content/catalog.json').read_text())['agents'] if a['id']=='inbox-zero')
        with zipfile.ZipFile(ROOT/'content'/agent['package']['file']) as z:
            self.assertFalse(any(n.startswith('application/') for n in z.namelist()))
            for name in ['START.md','Inbox-0.pdf','Inbox-0-workflow.svg','scripts/state.py','templates/report.md']:
                self.assertIn(name,z.namelist())
            self.assertEqual(len([n for n in z.namelist() if n.startswith('skills/') and n.endswith('/SKILL.md')]),5)

    def test_audit_roll_forward_uses_one_shared_application_without_repacking(self):
        agent=next(a for a in json.loads((ROOT/'content/catalog.json').read_text())['agents'] if a['id']=='roll-forward-checklist')
        details=json.loads((ROOT/'content/agent-details.json').read_text())[agent['id']]
        self.assertEqual(details['interactivePrototype']['webUrl'],'https://timeforimportant.com/assets/apps/audit-workspace/index.html')
        self.assertNotIn('workflowCompanion',details)
        self.assertFalse((ROOT/'src/assets/apps/roll-forward-checklist').exists())
        with zipfile.ZipFile(ROOT/'content'/agent['package']['file']) as z:
            self.assertFalse(any(n.startswith('application/') for n in z.namelist()))
            self.assertIn('scripts/roll_forward.py',z.namelist())
            self.assertIn('single combined audit application',z.read('workflow-improvements.md').decode())

    def test_audit_planning_uses_one_shared_application_without_repacking(self):
        a=next(x for x in json.loads((ROOT/'content/catalog.json').read_text())['agents'] if x['id']=='audit-planning-pack')
        d=json.loads((ROOT/'content/agent-details.json').read_text())[a['id']]
        self.assertEqual(d['interactivePrototype']['webUrl'],'https://timeforimportant.com/assets/apps/audit-workspace/index.html')
        self.assertNotIn('workflowCompanion',d)
        self.assertFalse((ROOT/'src/assets/apps/audit-planning-pack').exists())
        with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
            self.assertFalse(any(n.startswith('application/') for n in z.namelist()))
            for path in ['scripts/planning.py','scripts/roll_forward.py','skills/audit-planning-pack/templates/strategy-and-plan.md']:
                self.assertIn(path,z.namelist())
            self.assertIn('single combined audit application',z.read('workflow-improvements.md').decode())

    def test_audit_team_schedule_uses_one_shared_application_without_repacking(self):
        a=next(x for x in json.loads((ROOT/'content/catalog.json').read_text())['agents'] if x['id']=='engagement-milestone-tracker')
        d=json.loads((ROOT/'content/agent-details.json').read_text())[a['id']]
        self.assertEqual(d['interactivePrototype']['webUrl'],'https://timeforimportant.com/assets/apps/audit-workspace/index.html')
        self.assertNotIn('workflowCompanion',d)
        self.assertFalse((ROOT/'src/assets/apps/engagement-milestone-tracker').exists())
        with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
            self.assertFalse(any(n.startswith('application/') for n in z.namelist()))
            for path in ['scripts/team_schedule.py','scripts/planning.py','scripts/roll_forward.py','skills/engagement-milestone-tracker/templates/team-and-deadlines.md']:
                self.assertIn(path,z.namelist())
            self.assertIn('single combined audit application',z.read('workflow-improvements.md').decode())

    def test_audit_agent_only_packages_fit_claude_display_name_limit(self):
        ids = ['audit-exception-register', 'audit-file-completion-check', 'audit-sample-preparation', 'confirmation-request-preparation', 'due-diligence-review', 'evidence-request-tracker', 'review-notes-tracker', 'working-paper-index']
        agents = json.loads((ROOT/'content/catalog.json').read_text())['agents']
        for a in agents:
            if a['id'] not in ids: continue
            with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
                manifest = json.loads(z.read('.claude-plugin/plugin.json'))
                self.assertLessEqual(len(manifest['displayName']),64,a['id'])
                self.assertIn('Time for Important',manifest['displayName'])
                self.assertFalse(any(n.startswith('application/') for n in z.namelist()))
                self.assertIn('skills/'+a['id']+'/templates/register.csv',z.namelist())
                self.assertIn('single combined audit application',z.read('workflow-improvements.md').decode())

    def test_remaining_audit_records_do_not_instruct_an_unavailable_companion(self):
        ids = ['evidence-request-tracker', 'working-paper-index', 'audit-sample-preparation', 'confirmation-request-preparation', 'audit-exception-register', 'review-notes-tracker', 'audit-file-completion-check', 'due-diligence-review']
        agents = json.loads((ROOT/'content/catalog.json').read_text())['agents']
        for a in agents:
            if a['id'] not in ids: continue
            with zipfile.ZipFile(ROOT/'content'/a['package']['file']) as z:
                root=z.read('workflow-improvements.md').decode()
                self.assertNotIn("Use the companion application's",root)
                self.assertNotIn("domain application's original-containing checkpoint",root)
                self.assertNotIn('Development criteria only',root)
                self.assertEqual(root,z.read('skills/'+a['id']+'/references/workflow-improvements.md').decode())

    def test_all_eleven_audit_agents_use_one_shared_application(self):
        catalog=json.loads((ROOT/'content/catalog.json').read_text())
        category=next(c for c in catalog['categories'] if c['id']=='audit-firms')
        details=json.loads((ROOT/'content/agent-details.json').read_text())
        ids=['roll-forward-checklist', 'audit-planning-pack', 'engagement-milestone-tracker', 'evidence-request-tracker', 'working-paper-index', 'audit-sample-preparation', 'confirmation-request-preparation', 'audit-exception-register', 'review-notes-tracker', 'audit-file-completion-check', 'due-diligence-review']
        self.assertEqual(len(ids),11)
        self.assertEqual({details[id]['interactivePrototype']['url'] for id in ids},{category['sharedApplication']['url']})
        self.assertEqual({details[id]['interactivePrototype']['webUrl'] for id in ids},{category['sharedApplication']['webUrl']})
        for id in ids:self.assertFalse((ROOT/'src/assets/apps'/id).exists(),id)
        self.assertTrue((ROOT/'src/assets/apps/audit-workspace/index.html').exists())
