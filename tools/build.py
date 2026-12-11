#!/usr/bin/env python3
"""Build the Time for Important static site.

Usage:
    python3 tools/build.py            # builds into ./dist
    python3 tools/build.py --out DIR  # builds into DIR
    python3 tools/build.py --content DIR  # alternative content directory (tests)

Only the Python 3 standard library is required.
"""

import argparse
from pathlib import Path
import hashlib
import html
import json
import os
import re
from urllib.parse import quote
import shutil
import sys
import zipfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))

from agent_standard import validate as validate_agent_standard
from engraving import Drawing  # noqa: E402
import objects_a  # noqa: E402,F401
import objects_b  # noqa: E402,F401
from objects_a import OBJECTS  # noqa: E402
from concept_icons import draw_concept  # noqa: E402
import templates as T  # noqa: E402
from panel import validate_panel  # noqa: E402
from workflow_diagrams import validate_workflow, prepare_workflows  # noqa: E402


class BuildError(Exception):
    pass


# ------------------------------------------------------------------ content

def load_content(content_dir):
    with open(os.path.join(content_dir, "catalog.json"), encoding="utf-8") as f:
        catalog = json.load(f)
    with open(os.path.join(content_dir, "agent-details.json"), encoding="utf-8") as f:
        details = json.load(f)
    with open(os.path.join(content_dir, "site.json"), encoding="utf-8") as f:
        site = json.load(f)
    return catalog, details, site


def validate_and_link(catalog, details, content_dir):
    errors = []
    groups = {g["id"]: g for g in catalog["groups"]}
    cats = {}
    for c in catalog["categories"]:
        if c["id"] in cats:
            errors.append("duplicate category id %s" % c["id"])
        if c["group"] not in groups:
            errors.append("category %s has unknown group %s" % (c["id"], c["group"]))
        if c.get("art", {}).get("object") not in OBJECTS:
            errors.append("category %s has no known illustration" % c["id"])
        cats[c["id"]] = c
    primary = catalog.get("primaryCategoryIds", [])
    if len(primary) != 5 or len(set(primary)) != 5:
        errors.append("the primary directory must contain five distinct categories")
    for cid in primary:
        if cid not in cats:
            errors.append("unknown primary category %s" % cid)
    agents = {}
    for a in catalog["agents"]:
        if a["id"] in agents:
            errors.append("duplicate agent id %s" % a["id"])
        agents[a["id"]] = a
        if a.get("art", {}).get("object") not in OBJECTS:
            errors.append("agent %s has no known illustration" % a["id"])
        if a["id"] not in details:
            errors.append("agent %s has no entry in agent-details.json" % a["id"])
        for cid in a.get("categoryIds", []):
            if cid not in cats:
                errors.append("agent %s references unknown category %s" % (a["id"], cid))
        if a["status"] not in ("in-development", "available"):
            errors.append("agent %s has unknown status %s" % (a["id"], a["status"]))
        errors.extend(validate_package(a, content_dir))
        errors.extend(validate_workflow(a, details.get(a["id"], {}), ROOT))

    # Many-to-many membership: a category's members are the union of the
    # agents it features (agentIds, in order) and agents that list it.
    for c in cats.values():
        members = []
        for aid in c.get("agentIds", []):
            if aid not in agents:
                errors.append("category %s features unknown agent %s" % (c["id"], aid))
            elif aid not in members:
                members.append(aid)
        for a in catalog["agents"]:
            if c["id"] in a.get("categoryIds", []) and a["id"] not in members:
                members.append(a["id"])
        if len(c.get("agentIds", [])) < 3:
            errors.append("category %s must feature at least three agents" % c["id"])
        c["_members"] = members
        c["_featured"] = [x for x in c.get("agentIds", []) if x in agents][:3]
    for a in agents.values():
        cids = list(a.get("categoryIds", []))
        for c in catalog["categories"]:
            if a["id"] in c.get("agentIds", []) and c["id"] not in cids:
                cids.append(c["id"])
        a["_categories"] = cids
        if not cids:
            errors.append("agent %s is not in any category" % a["id"])
        entry = details.get(a['id'], {})
        for related in entry.get('relatedWorkflows', []):
            if related not in agents or related == a['id']:
                errors.append('agent %s has an invalid related workflow %s' % (a['id'], related))
    collection_ids = set()
    for collection in catalog.get('collections', []):
        cid = collection['id']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', cid) or cid in collection_ids or cid in ('shared-workflows', 'firm-directory-title'):
            errors.append('invalid or duplicate collection id ' + cid)
        collection_ids.add(cid)
        members = collection.get('agentIds', [])
        if not members or len(members) != len(set(members)) or any(aid not in agents for aid in members):
            errors.append('collection %s needs distinct existing agents' % cid)
    if errors:
        raise BuildError("Content validation failed:\n  - " + "\n  - ".join(errors))
    return groups, cats, agents


def validate_package(agent, content_dir):
    """A package may only be offered for download when the artifact exists
    and contains its start file and every declared file."""
    errs = []
    pkg = agent.get("package")
    if agent["status"] == "available" and not pkg:
        errs.append("agent %s is 'available' but has no package" % agent["id"])
    if not pkg:
        if agent.get("verifiedCompatibility"):
            errs.append("agent %s lists verified compatibility without a package" % agent["id"])
        return errs
    required = ["file", "version", "startFile", "includedFiles", "requiredTools", "launchInstruction"]
    for k in required:
        if not pkg.get(k):
            errs.append("agent %s package is missing '%s'" % (agent["id"], k))
    if errs:
        return errs
    path = os.path.join(content_dir, pkg["file"])
    if not os.path.isfile(path):
        return ["agent %s package file not found: %s" % (agent["id"], pkg["file"])]
    try:
        with zipfile.ZipFile(path) as z:
            names = set(z.namelist())
            errs.extend("agent %s: %s" % (agent["id"], error) for error in validate_agent_standard(agent, z))
            if z.testzip() is not None:
                errs.append("agent %s package is corrupt" % agent["id"])
    except zipfile.BadZipFile:
        return ["agent %s package is not a valid ZIP" % agent["id"]]
    for f in [pkg["startFile"]] + list(pkg["includedFiles"]):
        if f not in names:
            errs.append("agent %s package does not contain %s" % (agent["id"], f))
    if pkg["startFile"] not in pkg["launchInstruction"]:
        errs.append("agent %s launch instruction must reference the start file" % agent["id"])
    for v in agent.get("verifiedCompatibility", []):
        if not (v.get("app") and v.get("testedOn")):
            errs.append("agent %s compatibility entries need 'app' and 'testedOn'" % agent["id"])
    if agent["status"] != "available":
        errs.append("agent %s has a package but status is not 'available'" % agent["id"])
    return errs


# ------------------------------------------------------------------ output

def write(out, rel, text):
    p = os.path.join(out, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(text)


def seed_for(key):
    return zlib.crc32(key.encode("utf-8"))


def render_art(out, cats, agents):
    for c in cats.values():
        D = Drawing(seed_for("cat:" + c["id"]), "large")
        OBJECTS[c["art"]["object"]](D, **c["art"].get("options", {}))
        write(out, "assets/art/categories/%s.svg" % c["id"], D.svg("Illustration of %s" % c["iconObject"]))
    for a in agents.values():
        D = Drawing(seed_for("agent:" + a["id"]), "small")
        if a["art"].get("motif"):
            draw_concept(D, a["art"]["object"], a["art"]["motif"])
        else:
            OBJECTS[a["art"]["object"]](D, **a["art"].get("options", {}))
        write(out, "assets/art/agents/%s.svg" % a["id"], D.svg("Illustration of %s" % a["iconObject"]))
    D = Drawing(seed_for("favicon"), "small")
    OBJECTS["pocket-watch"](D)
    write(out, "favicon.svg", D.svg("Time for Important"))


def copy_assets(out):
    src = os.path.join(ROOT, "src", "assets")
    dst = os.path.join(out, "assets")
    for dirpath, _, files in os.walk(src):
        for fn in files:
            if fn.startswith("."):
                continue
            # Validation procedures belong to agent instructions, not website assets.
            if Path(dirpath).resolve() == (Path(src) / "workflow-improvements").resolve() and not fn.endswith(".svg"):
                continue
            s = os.path.join(dirpath, fn)
            d = os.path.join(dst, os.path.relpath(s, src))
            os.makedirs(os.path.dirname(d), exist_ok=True)
            shutil.copy2(s, d)
    h = hashlib.sha256()
    for rel in ("css/site.css", "js/site.js", "css/panel.css", "js/panel.js"):
        with open(os.path.join(src, rel), "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:10]


def copy_packages(out, agents, content_dir):
    for a in agents.values():
        pkg = a.get("package")
        if not pkg:
            continue
        src = os.path.join(content_dir, pkg["file"])
        fn = os.path.basename(src)
        rel = "downloads/%s/%s" % (a["id"], fn)
        os.makedirs(os.path.join(out, os.path.dirname(rel)), exist_ok=True)
        shutil.copy2(src, os.path.join(out, rel))
        with open(src, "rb") as f:
            data = f.read()
        pkg["_url"] = "/" + rel
        pkg["_size"] = len(data)
        pkg["_sha256"] = hashlib.sha256(data).hexdigest()
        pkg["_filename"] = fn


def build(out, content_dir):
    catalog, details, site = load_content(content_dir)
    groups, cats, agents = validate_and_link(catalog, details, content_dir)
    with open(os.path.join(content_dir, "panel.json"), encoding="utf-8") as f:
        panel_data = json.load(f)
    validate_panel(panel_data, agents)
    if os.path.isdir(out):
        shutil.rmtree(out)
    os.makedirs(out)
    version = copy_assets(out)
    copy_packages(out, agents, content_dir)
    render_art(out, cats, agents)
    prepare_workflows(out, agents, details, ROOT)

    ctx = T.Context(site=site, catalog=catalog, groups=groups, cats=cats,
                    agents=agents, details=details, version=version, panel_data=panel_data)
    pages = {}
    pages["index.html"] = T.home(ctx)
    # A stable sharing URL with its own card identity avoids an earlier cached
    # homepage card. Render the same public content; never redirect crawlers.
    pages["share/index.html"] = pages["index.html"].replace(
        'href="' + site["baseUrl"] + '/"',
        'href="' + site["baseUrl"] + '/share/"', 1).replace(
        '<meta property="og:url" content="' + site["baseUrl"] + '/">',
        '<meta property="og:url" content="' + site["baseUrl"] + '/share/">')
    pages["library/index.html"] = T.library(ctx)
    pages["how-it-works/index.html"] = T.how_it_works(ctx)
    pages["search/index.html"] = T.search(ctx)
    pages["404.html"] = T.not_found(ctx)
    pages["register/index.html"] = T.registration(ctx)
    pages["privacy/index.html"] = T.privacy(ctx)
    pages["support/index.html"] = T.plugin_support(ctx)
    pages["terms/index.html"] = T.plugin_terms(ctx)
    pages["panel/index.html"] = T.panel(ctx)
    for c in cats.values():
        pages["categories/%s/index.html" % c["id"]] = T.category(ctx, c)
    for a in agents.values():
        pages["agents/%s/index.html" % a["id"]] = T.agent(ctx, a)
    for rel, text in pages.items():
        # Every package attachment enters through registration, including guide links.
        def gate(match):
            path = match.group(3)
            if not path.lower().endswith((".zip", ".pdf", ".pptx")):
                return match.group(0)
            tail = re.sub(r"\s+download(?:=[\"'][^\"']*[\"'])?", "", match.group(4))
            return match.group(1) + match.group(2) + "/register/?next=" + quote(path, safe="") + match.group(2) + tail
        text = re.sub(r"(<a\b[^>]*\bhref=)([\"'])(/(?:downloads/|assets/packages/)[^\"']+)\2([^>]*>)", gate, text)
        write(out, rel, text)

    urls = [p[:-len("index.html")] for p in pages if p.endswith("index.html") and p != "register/index.html"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in sorted(urls):
        sm.append("  <url><loc>%s/%s</loc></url>" % (site["baseUrl"], html.escape(u)))
    sm.append("</urlset>")
    write(out, "sitemap.xml", "\n".join(sm) + "\n")
    write(out, "robots.txt", "User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n" % site["baseUrl"])
    return {"pages": len(pages), "categories": len(cats), "agents": len(agents),
            "available": sum(1 for a in agents.values() if a.get("package"))}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "dist"))
    ap.add_argument("--content", default=os.path.join(ROOT, "content"))
    args = ap.parse_args()
    try:
        stats = build(os.path.abspath(args.out), os.path.abspath(args.content))
    except BuildError as e:
        print(str(e), file=sys.stderr)
        sys.exit(1)
    print("Built %(pages)d pages: %(categories)d categories, %(agents)d agents, "
          "%(available)d downloadable packages." % stats)
    print("Output: %s" % os.path.abspath(args.out))


if __name__ == "__main__":
    main()
