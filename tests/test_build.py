"""Build and content checks. Run: python3 -m unittest discover -s tests -v

Uses only the standard library. Package tests build into temporary
directories with a temporary fixture ZIP; nothing is added to the real
catalog or to dist/.
"""

import html.parser
import json
import os
import re
import shutil
import sys
import tempfile
import unittest
import zipfile
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))

import build  # noqa: E402


class LinkParser(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.ids = set()
        self.anchor_depth = 0
        self.nested = 0
        self.lang = None
        self.title = None
        self._in_title = False
        self.desc = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "a":
            if self.anchor_depth:
                self.nested += 1
            self.anchor_depth += 1
            if a.get("href"):
                self.refs.append(a["href"])
        if tag in ("img", "script") and a.get("src"):
            self.refs.append(a["src"])
        if tag == "link" and a.get("href") and a.get("rel") in ("stylesheet", "icon", "preload"):
            self.refs.append(a["href"])
        if tag == "title":
            self._in_title = True
        if tag == "meta" and a.get("name") == "description":
            self.desc = a.get("content")

    def handle_endtag(self, tag):
        if tag == "a":
            self.anchor_depth -= 1
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title = (self.title or "") + data


class SiteBuild(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.out = tempfile.mkdtemp(prefix="tfi-test-")
        cls.stats = build.build(cls.out, os.path.join(ROOT, "content"))
        with open(os.path.join(ROOT, "content", "catalog.json"), encoding="utf-8") as f:
            cls.catalog = json.load(f)
        with open(os.path.join(ROOT, "content", "agent-details.json"), encoding="utf-8") as f:
            cls.details = json.load(f)
        cls.pages = {}
        for dp, _, files in os.walk(cls.out):
            for fn in files:
                if fn.endswith(".html"):
                    p = os.path.join(dp, fn)
                    with open(p, encoding="utf-8") as f:
                        cls.pages[os.path.relpath(p, cls.out)] = f.read()

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.out)

    def test_counts(self):
        self.assertEqual(self.stats["categories"], len(self.catalog["categories"]))
        self.assertEqual(self.stats["agents"], len(self.catalog["agents"]))
        self.assertEqual(self.stats["available"], sum(a["status"] == "available" for a in self.catalog["agents"]))
        self.assertEqual(self.stats["pages"], 11 + len(self.catalog["categories"]) + len(self.catalog["agents"]))

    def test_panel_groups_firms_before_departments_and_shared_topics(self):
        text = self.pages['panel/index.html']
        positions = [text.index('id="panel-%s"' % cid) for cid in self.catalog['primaryCategoryIds']]
        self.assertEqual(positions, sorted(positions))
        self.assertLess(positions[-1], text.index('id="panel-accounting-tax-advisory"'))
        self.assertLess(text.index('id="panel-logistics-freight"'), text.index('id="panel-management"'))
        self.assertLess(text.index('id="panel-it"'), text.index('id="panel-productivity"'))
        for cat in self.catalog['categories']:
            self.assertEqual(text.count('id="panel-%s"' % cat['id']), 1)
        for agent in self.catalog['agents']:
            self.assertIn('data-panel-agent="%s"' % agent['id'], text)

    def test_panel_shows_resources_without_internal_validation_columns(self):
        text = self.pages['panel/index.html']
        case = text.split('data-panel-agent="case-preparation"', 1)[1].split('</tr>', 1)[0]
        self.assertIn('On your computer', case)
        self.assertIn('claude.ai/artifact/Ji7TjMFRNTaBkQgdPB83Ji', case)
        self.assertNotIn('data-label="Installation"', text)
        self.assertNotIn('data-label="Validated use"', text)
        concept = text.split('data-panel-agent="okr"', 1)[1].split('</tr>', 1)[0]
        self.assertIn('In development', concept)
        self.assertNotIn('Pilot ', concept)
        self.assertNotIn('Pending verification', concept)
        hr = text.split('data-panel-agent="performance-reviews"', 1)[1].split('</tr>', 1)[0]
        self.assertIn('/assets/apps/performance-reviews/index.html', hr)
        self.assertNotIn('claude.ai/artifact/', hr)
        self.assertIn('/register/?next=', hr)

    def test_panel_is_in_footer_and_sitemap(self):
        for rel, text in self.pages.items():
            if rel.startswith('assets' + os.sep):
                continue
            footer = text.split('<footer class="site-footer">', 1)[1]
            self.assertIn('<a href="/panel/">Panel</a>', footer)
        with open(os.path.join(self.out, 'sitemap.xml'), encoding='utf-8') as f:
            self.assertIn('https://timeforimportant.com/panel/', f.read())

    def test_required_examples_preserved(self):
        with open(os.path.join(ROOT, "content", "catalog.json"), encoding="utf-8") as f:
            names = {a["name"] for a in json.load(f)["agents"]}
        for n in ("Inbox Zero", "OKR", "Performance Reviews", "Variable Pay Goals"):
            self.assertIn(n, names)

    def test_primary_firms_lead_home_and_library_below_single_navigation(self):
        expected = ["audit-firms", "valuation-firms", "architecture-engineering",
                    "inspection-companies", "notary-offices"]
        self.assertEqual(self.catalog["primaryCategoryIds"], expected)
        for rel in ("index.html", "library/index.html"):
            text = self.pages[rel]
            start = text.index('data-primary-categories>')
            grid = text[start:text.index('</section>', start)]
            self.assertEqual(grid.count('class="cat-card"'), 5)
            positions = [grid.index('id="cat-%s"' % cid) for cid in expected]
            self.assertEqual(positions, sorted(positions))
        for rel, text in self.pages.items():
            if rel.startswith("assets/apps/"):
                continue  # Companion applications have their own task interface.
            header = text.split('<header class="site-header">', 1)[1].split('</header>', 1)[0]
            self.assertEqual(header.count('<nav '), 1)
            self.assertEqual(header.count('<li>'), 3)
            for href, label in (("/library/", "For your firm"), ("/how-it-works/", "How it works"), ("/register/", "Register")):
                self.assertIn('href="%s"' % href, header)
                self.assertIn('>%s</a>' % label, header)
            self.assertNotIn('firm-nav', header)
        self.assertNotIn('data-tabs', self.pages['index.html'])
        self.assertIn('id="shared-workflows"', self.pages['library/index.html'])
        self.assertIn('class="secondary-directory"', self.pages['library/index.html'])

    def test_every_agent_and_category_has_art(self):
        for kind, n in (("categories", len(self.catalog["categories"])), ("agents", len(self.catalog["agents"]))):
            d = os.path.join(self.out, "assets", "art", kind)
            files = [f for f in os.listdir(d) if f.endswith(".svg")]
            self.assertEqual(len(files), n)
            for fn in files:
                with open(os.path.join(d, fn), encoding="utf-8") as f:
                    svg = f.read()
                self.assertIn("<title>", svg)
                self.assertGreater(len(svg), 2000, fn)

    def test_internal_links_and_assets_resolve(self):
        missing = []
        for rel, text in self.pages.items():
            p = LinkParser()
            p.feed(text)
            for ref in p.refs:
                if ref.startswith('data:'):
                    import base64, xml.etree.ElementTree as ET
                    self.assertTrue(ref.startswith('data:image/svg+xml;base64,'))
                    svg = ET.fromstring(base64.b64decode(ref.split(',', 1)[1], validate=True))
                    self.assertEqual(svg.tag, '{http://www.w3.org/2000/svg}svg')
                    continue
                if ref.startswith(("http://", "https://", "mailto:")):

                    continue
                path, _, frag = ref.partition("#")
                path = path.split("?")[0]
                if not path:
                    continue
                asset_path = path.lstrip("/") if path.startswith("/") else os.path.normpath(os.path.join(os.path.dirname(rel), path))
                target = os.path.join(self.out, asset_path)
                if path.endswith("/"):
                    target = os.path.join(target, "index.html")
                if not os.path.exists(target):
                    missing.append("%s -> %s" % (rel, ref))
        self.assertEqual(missing, [])

    def test_no_nested_anchors_lang_titles_descriptions(self):
        titles, descs = {}, {}
        for rel, text in self.pages.items():
            p = LinkParser()
            p.feed(text)
            self.assertEqual(p.nested, 0, rel)
            self.assertEqual(p.lang, "en", rel)
            self.assertTrue(p.title, rel)
            self.assertTrue(p.desc, rel)
            titles.setdefault(p.title, []).append(rel)
            descs.setdefault(p.desc, []).append(rel)
        self.assertEqual([v for v in titles.values() if len(v) > 1], [])
        self.assertEqual([v for v in descs.values() if len(v) > 1], [])

    def test_downloads_match_package_availability(self):
        for agent in self.catalog["agents"]:
            rel = os.path.join("agents", agent["id"], "index.html")
            text = self.pages[rel]
            if not agent.get("package"):
                self.assertNotIn("/downloads/", text, rel)
                self.assertIn('status--in-development', text, rel)
                if self.details[agent['id']].get('listingOnly'):
                    self.assertIn('page-concept', text, rel)
                    self.assertNotIn('How the workflow runs', text, rel)
                    self.assertNotIn('Setup steps', text, rel)
                    self.assertNotIn('Package details', text, rel)
                else:
                    self.assertIn('Package in development', text, rel)
            else:
                filename = os.path.basename(agent["package"]["file"])
                url = "/downloads/%s/%s" % (agent["id"], filename)
                self.assertIn('href="/register/?next=%s"' % quote(url, safe=""), text, rel)
                self.assertTrue(os.path.isfile(os.path.join(self.out, url.lstrip("/"))))
                self.assertNotIn("Package in development", text, rel)

    def test_management_features_taleb_with_honest_testing_limits(self):
        text = self.pages[os.path.join("categories", "management", "index.html")]
        self.assertIn("Taleb Decision Coach", text)
        text = self.pages[os.path.join("agents", "taleb-decision-coach", "index.html")]
        self.assertIn(next(a["package"]["version"] for a in self.catalog["agents"] if a["id"] == "taleb-decision-coach"), text)
        self.assertIn("Not yet tested with a specific AI app.", text)
        self.assertIn("SHA-256", text)

    def test_all_agents_have_distinct_workflow_art_and_controls(self):
        sources = set()
        for agent in self.catalog["agents"]:
            page = self.pages[os.path.join("agents", agent["id"], "index.html")]
            if self.details[agent['id']].get('listingOnly'):
                self.assertNotIn('data-workflow-feature', page)
                continue
            self.assertIn('data-workflow-feature', page)
            self.assertNotIn('data-workflow-fullscreen', page)
            self.assertNotIn('data-workflow-zoom', page)
            self.assertIn('<a class="workflow-canvas" href="', page)
            self.assertIn('Read the workflow as text', page)
            parser = LinkParser()
            parser.feed(page)
            diagrams = [x for x in parser.refs if x.endswith('.svg') and ('/workflows/' in x or '-workflow.svg' in x)]
            self.assertTrue(diagrams, agent['id'])
            self.assertEqual(len(set(diagrams)), 1, agent['id'])
            src = diagrams[0]
            self.assertNotIn(src, sources, agent['id'])
            sources.add(src)
            if agent['status'] == 'in-development':
                self.assertIn('Illustrated intended workflow. This agent is still in development.', page)
                self.assertIn('In development', page)

    def test_inbox_guide_preserved(self):
        text = self.pages[os.path.join("agents", "inbox-zero", "index.html")]
        self.assertIn("Set up Inbox 0 with your AI", text)
        self.assertIn("Inbox-0.pdf", text)

    def test_intake_application_and_agent_are_separate_deliveries(self):
        page = self.pages[os.path.join("agents", "valuation-file-intake", "index.html")]
        self.assertIn("https://claude.ai/artifact/6a228pnUdHFcoJms2iGvh4", page)
        self.assertIn("Companion application", page)
        self.assertNotIn("Evidence and readiness", page)
        self.assertIn("%2Fdownloads%2Fvaluation-file-intake%2F", page)

    def test_no_fake_ratings_or_metrics(self):
        for rel, text in self.pages.items():
            lower = text.lower()
            for bad in ("aggregaterating", "ratingvalue", "testimonial", "hours saved"):
                self.assertFalse(bad in lower, "%s contains unsupported claim %s" % (rel, bad))
            # Companion apps display sourced property prices; those are not package fees.
            # Retain the marketing-price guard on the catalogue and other site pages.
            if not rel.startswith("assets/apps/"):
                for bad in ("€", "$/mo"):
                    self.assertFalse(bad in lower, "%s contains package pricing %s" % (rel, bad))


class PackagePath(unittest.TestCase):
    """The download path exists in the data model: only a complete, real
    artifact produces a Download button."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="tfi-pkg-")
        self.content = os.path.join(self.tmp, "content")
        shutil.copytree(os.path.join(ROOT, "content"), self.content)
        with open(os.path.join(self.content, "catalog.json"), encoding="utf-8") as f:
            self.catalog = json.load(f)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def _set_package(self, pkg, status="available"):
        for a in self.catalog["agents"]:
            if a["id"] == "inbox-zero":
                a["package"] = pkg
                a["status"] = status
        with open(os.path.join(self.content, "catalog.json"), "w", encoding="utf-8") as f:
            json.dump(self.catalog, f)

    def _zip(self, files):
        os.makedirs(os.path.join(self.content, "packages", "inbox-zero"), exist_ok=True)
        path = os.path.join(self.content, "packages", "inbox-zero", "inbox-zero-test.zip")
        with zipfile.ZipFile(path, "w") as z:
            from agent_standard import REQUIRED
            for fn in set(files) | (REQUIRED - {'START.md'}):
                if fn == 'validation.json':
                    with open(os.path.join(ROOT, 'agents/inbox-zero/validation.json')) as handle:
                        record = json.load(handle)
                    record['package_version'] = '0.0.0-test'
                    record['package']['evidence'] = ['tests/RESULTS.md', 'CHANGELOG.md']
                    z.writestr(fn, json.dumps(record))
                else:
                    z.writestr(fn, "fixture: %s\n" % fn)
        return "packages/inbox-zero/inbox-zero-test.zip"

    def _pkg(self, rel):
        return {"file": rel, "version": "0.0.0-test", "startFile": "START.md",
                "standardVersion": "1.0", "assuranceFile": "validation.json",
                "includedFiles": ["instructions.md", "config/questions.md"],
                "requiredTools": ["Email"], "launchInstruction": "Read START.md and guide me through setup."}

    def test_complete_package_renders_download(self):
        rel = self._zip(["START.md", "instructions.md", "config/questions.md"])
        self._set_package(self._pkg(rel))
        out = os.path.join(self.tmp, "dist")
        stats = build.build(out, self.content)
        self.assertEqual(stats["available"], sum(a["status"] == "available" for a in self.catalog["agents"]))
        with open(os.path.join(out, "agents", "inbox-zero", "index.html"), encoding="utf-8") as f:
            page = f.read()
        self.assertIn('href="/register/?next=%2Fdownloads%2Finbox-zero%2Finbox-zero-test.zip"', page)
        self.assertIn("Copy setup instruction", page)
        self.assertTrue(os.path.isfile(os.path.join(out, "downloads", "inbox-zero", "inbox-zero-test.zip")))

    def test_incomplete_package_fails_build(self):
        rel = self._zip(["START.md"])
        self._set_package(self._pkg(rel))
        with self.assertRaises(build.BuildError):
            build.build(os.path.join(self.tmp, "dist"), self.content)

    def test_missing_file_fails_build(self):
        self._set_package(self._pkg("packages/inbox-zero/missing.zip"))
        with self.assertRaises(build.BuildError):
            build.build(os.path.join(self.tmp, "dist"), self.content)

    def test_available_agent_requires_reviewed_diagram(self):
        path = os.path.join(self.content, 'agent-details.json')
        with open(path, encoding='utf-8') as f:
            details = json.load(f)
        details['taleb-decision-coach'].pop('workflowDiagram')
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(details, f)
        with self.assertRaisesRegex(build.BuildError, 'reviewed workflowDiagram'):
            build.build(os.path.join(self.tmp, 'dist'), self.content)

    def test_available_diagram_requires_exact_filename_case(self):
        path = os.path.join(self.content, 'agent-details.json')
        with open(path, encoding='utf-8') as f:
            details = json.load(f)
        diagram = details['performance-reviews']['workflowDiagram']
        diagram['src'] = diagram['src'].replace('v021-workflow.svg', 'v021-Workflow.svg')
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(details, f)
        with self.assertRaisesRegex(build.BuildError, 'workflow asset (not found|filename case mismatch)'):
            build.build(os.path.join(self.tmp, 'dist'), self.content)

    def test_missing_workflow_cannot_silently_hide_graph(self):
        path = os.path.join(self.content, 'agent-details.json')
        with open(path, encoding='utf-8') as f:
            details = json.load(f)
        details['okr']['workflow'] = []
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(details, f)
        with self.assertRaisesRegex(build.BuildError, 'actual workflow steps'):
            build.build(os.path.join(self.tmp, 'dist'), self.content)

    def test_available_without_package_fails(self):
        self._set_package(None, status="available")
        with self.assertRaises(build.BuildError):
            build.build(os.path.join(self.tmp, "dist"), self.content)


if __name__ == "__main__":
    unittest.main()
