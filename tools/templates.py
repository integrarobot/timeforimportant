from agent_guide import render_guide, render_feature
from panel import render_panel
"""HTML templates. Content comes from /content; this file only arranges it."""

import json
from html import escape


def e(s):
    return escape(str(s), quote=True)


class Context:
    def __init__(self, **kw):
        self.__dict__.update(kw)

    def group_cats(self, gid):
        return [c for c in self.catalog["categories"] if c["group"] == gid]

    def primary_cats(self):
        return [self.cats[cid] for cid in self.catalog["primaryCategoryIds"]]


GROUP_ANCHOR = {"departments": "by-department", "businesses": "by-business", "topics": "everyday-work"}
GROUP_INTRO = {
    "departments": "Workflows organised around the teams inside a business.",
    "businesses": "Workflows shaped around the paperwork of particular kinds of firm.",
    "topics": "Workflows for the everyday work that appears in every role.",
}


# ------------------------------------------------------------------ layout

def page(ctx, *, path, title, description, body, crumbs=None, page_class="", extra_head=""):
    site = ctx.site
    full_title = title if title == site["brand"] else "%s — %s" % (title, site["brand"])
    canonical = site["baseUrl"] + path
    v = ctx.version
    ld = ""
    if crumbs:
        items = []
        for i, (name, href) in enumerate(crumbs, 1):
            item = {"@type": "ListItem", "position": i, "name": name}
            if href:
                item["item"] = site["baseUrl"] + href
            items.append(item)
        ld = '<script type="application/ld+json">%s</script>' % json.dumps(
            {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items},
            ensure_ascii=False).replace("</", "<\\/")
    return """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{brand}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{share_image}">
<meta property="og:image:secure_url" content="{share_image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="628">
<meta property="og:image:alt" content="{share_alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{share_image}">
<meta name="twitter:image:alt" content="{share_alt}">
<meta name="theme-color" content="#f3f1ec">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/Average-Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v={v}">
<script>document.documentElement.classList.add('js')</script>
<script src="/assets/js/site.js?v={v}" defer></script>
{ld}{extra_head}
</head>
<body class="{pc}">
<a class="skip-link" href="#main">Skip to content</a>
{header}
<main id="main" tabindex="-1">
{crumbs_html}{body}
</main>
{footer}
</body>
</html>
""".format(title=e(full_title), desc=e(description), canonical=e(canonical), brand=e(site["brand"]),
           share_image=e(site["baseUrl"] + "/assets/social/time-for-important-20261211.png"),
           share_alt=e("time for important ... — Less admin. More time for what matters."),
           v=v, ld=ld, extra_head=extra_head, pc=e(page_class), header=header(ctx, path),
           crumbs_html=breadcrumbs(crumbs) if crumbs else "", body=body, footer=footer(ctx))


def header(ctx, path):
    def nav(href, label):
        cur = ' aria-current="page"' if path == href or (href != "/" and path.startswith(href)) else ""
        return '<li><a href="%s"%s>%s</a></li>' % (href, cur, e(label))
    brand = '<a class="wordmark wordmark--header" href="/">Time for important ...</a>' if path != "/" else ""
    return """<header class="site-header">
  <div class="wrap header-inner">
    {brand}
    <nav aria-label="Main">
      <ul>{a}{b}{c}</ul>
    </nav>
  </div>
</header>""".format(brand=brand, a=nav("/library/", "For your firm"), b=nav("/how-it-works/", "How it works"), c=nav("/register/", "Register"))


def footer(ctx):
    return """<footer class="site-footer">
  <div class="wrap footer-inner">
    <div>
      <p class="wordmark wordmark--footer">Time for Important</p>
      <p class="muted small">Ready-made AI agents for audit, valuation, engineering and inspection firms, and notary offices.</p>
      <p class="muted small">Download available pilot packages from their agent pages. Other workflows remain in development; each page states its testing limits.</p>
    </div>
    <nav aria-label="Footer">
      <ul>
        <li><a href="/library/">The library</a></li>
        <li><a href="/panel/">Panel</a></li>
        <li><a href="/how-it-works/">How it works</a></li>
        <li><a href="/search/">Search the library</a></li>
        <li><a href="/privacy/">Privacy</a></li>
        <li><a href="/support/">Plugin support</a></li>
        <li><a href="/terms/">Terms &amp; licences</a></li>
        <li><a href="/register/">Your registration</a></li>
      </ul>
    </nav>
  </div>
  <div class="wrap"><p class="muted small colophon">&copy; 2026 Time for Important.</p></div>
</footer>"""


def breadcrumbs(crumbs):
    items = []
    for i, (name, href) in enumerate(crumbs):
        last = i == len(crumbs) - 1
        if last:
            items.append('<li><span aria-current="page">%s</span></li>' % e(name))
        else:
            items.append('<li><a href="%s">%s</a></li>' % (e(href), e(name)))
    return '<nav class="breadcrumbs wrap" aria-label="Breadcrumb"><ol>%s</ol></nav>\n' % "".join(items)


# ------------------------------------------------------------------ pieces

def cat_url(c):
    return "/categories/%s/" % c["id"]


def agent_url(a):
    return "/agents/%s/" % a["id"]


def cat_img(c, size=128, cls="cat-art"):
    return ('<img class="%s" src="/assets/art/categories/%s.svg" width="%d" height="%d" alt="" loading="lazy" decoding="async">'
            % (cls, c["id"], size, size))


def agent_img(a, size=48, cls="agent-icon", alt=""):
    return ('<img class="%s" src="/assets/art/agents/%s.svg" width="%d" height="%d" alt="%s" loading="lazy" decoding="async">'
            % (cls, a["id"], size, size, e(alt)))


def status_badge(ctx, a):
    s = ctx.site["statusCopy"][a["status"]]
    return '<span class="status status--%s">%s</span>' % (e(a["status"]), e(s["label"]))


def category_card(ctx, c, heading="h3"):
    examples = []
    for aid in c["_featured"]:
        a = ctx.agents[aid]
        examples.append(
            '<li><a class="example" href="%s">%s<span class="example-name">%s</span></a></li>'
            % (agent_url(a), agent_img(a, 44), e(a["name"])))
    return """<article class="cat-card" id="cat-{id}">
  <div class="cat-card-art">{img}</div>
  <div class="cat-card-body">
    <{h} class="cat-card-title"><a href="{url}">{name}</a></{h}>
    <p class="cat-card-desc">{desc}</p>
    <p class="examples-label" id="ex-{id}">Examples</p>
    <ul class="examples" aria-labelledby="ex-{id}">{ex}</ul>
    <p class="cat-card-more"><a href="{url}" aria-label="All agents in {name}">All agents in this category <span aria-hidden="true">&rarr;</span></a></p>
  </div>
</article>""".format(id=e(c["id"]), img=cat_img(c), h=heading, url=cat_url(c), name=e(c["name"]),
                     desc=e(c["description"]), ex="".join(examples))


def search_form(label_id, compact=False, value=""):
    return """<form class="search-form{cls}" action="/search/" method="get" role="search">
  <label for="{lid}">Search agents</label>
  <div class="search-row">
    <input id="{lid}" name="q" type="search" value="{val}" placeholder="Try evidence, reports or documents" autocomplete="off">
    <button type="submit">Search</button>
  </div>
</form>""".format(cls=" search-form--compact" if compact else "", lid=e(label_id), val=e(value))


def group_section(ctx, g, heading="h2", hide_heading=False, secondary=False):
    cats = ctx.group_cats(g["id"])
    if secondary:
        cats = [c for c in cats if c["id"] not in ctx.catalog["primaryCategoryIds"]]
    cards = "".join(category_card(ctx, c, "h3") for c in cats)
    hcls = "group-title visually-hidden-js" if hide_heading else "group-title"
    return """<{h} class="{hcls}">{name}</{h}>
<p class="group-intro muted">{intro}</p>
<div class="cat-grid">{cards}</div>""".format(h=heading, hcls=hcls, name=e(g["name"]),
                                               intro=e(GROUP_INTRO.get(g["id"], "")), cards=cards)


# ------------------------------------------------------------------ pages

def home(ctx, *, path="/", title=None, description=None):
    s = ctx.site
    h = s["hero"]
    words = h["words"]
    sizers = "".join('<span class="rotor-sizer">%s</span>' % e(w) for w in words + ["..."])
    method_steps = "".join(
        '<li class="hero-method-step"><div class="hero-method-figure">'
        '%s<span class="hero-method-number" aria-hidden="true">%d</span></div>'
        '<div><h3>%s</h3><p>%s</p></div></li>'
        % (cat_img(ctx.cats[step["illustration"]], 104, "hero-method-art"), number,
           e(step["title"]), e(step["body"]))
        for number, step in enumerate(h["methodSteps"], 1))
    firms = "".join(category_card(ctx, c, "h4") for c in ctx.primary_cats())
    departments = "".join(
        '<li><a href="%s">%s</a></li>' % (cat_url(c), e(c["name"]))
        for c in ctx.group_cats("departments"))
    special_cases = "".join(
        '<li><a href="/library/#%s">%s</a></li>' % (e(c["id"]), e(c["name"]))
        for c in ctx.catalog.get("collections", []))
    steps = "".join(
        '<li class="step"><span class="step-num" aria-hidden="true">%d</span><h3>%s</h3><p>%s</p></li>'
        % (i + 1, e(st["title"]), e(st["body"])) for i, st in enumerate(s["steps"]))
    body = """
<section class="hero wrap" aria-labelledby="hero-title">
  <h1 class="hero-title" id="hero-title">
    <span class="visually-hidden">{a11y}</span>
    <span class="hero-visual" aria-hidden="true"><span class="hero-lead">{lead}</span> <span class="rotor" data-rotor data-words='{words}' data-static="{static}">{sizers}<span class="rotor-current is-word">{static}</span></span></span>
  </h1>
  <section class="hero-method" aria-labelledby="hero-method-title">
    <h2 class="hero-sub" id="hero-method-title">{sub}</h2>
    <ol class="hero-method-steps" role="list">{method_steps}</ol>
  </section>
  <div class="hero-copy">
    <p class="hero-body">{body}</p>
    <div class="hero-actions">
      <a class="button" href="#library">{cta}</a>
      <a class="quiet-link" href="/how-it-works/">{cta2}</a>
    </div>
    <p class="hero-support muted">{support}</p>
  </div>
</section>

<section class="catalog" id="library" aria-labelledby="catalog-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="catalog-title">{ch}</h2>
      <p class="muted">{cb}</p>
      {search}
    </div>
    <section aria-labelledby="home-business-title">
      <h3 id="home-business-title">By business type</h3>
      <div class="cat-grid primary-categories" data-primary-categories>{firms}</div>
    </section>
    <section class="jump home-catalog-links" aria-labelledby="home-department-title">
      <h3 id="home-department-title">By department</h3>
      <ul>{departments}</ul>
    </section>
    <section class="jump home-catalog-links" aria-labelledby="home-special-cases-title">
      <h3 id="home-special-cases-title">Special cases</h3>
      <ul>{special_cases}</ul>
    </section>
    <p class="library-secondary-link"><a href="/library/#shared-workflows">Explore shared workflows and the full directory <span aria-hidden="true">&rarr;</span></a></p>
  </div>
</section>

<section class="how wrap" id="how" aria-labelledby="how-title">
  <h2 id="how-title">How it works</h2>
  <p class="muted">{how_intro}</p>
  <ol class="steps">{steps}</ol>
  <p><a class="quiet-link" href="/how-it-works/">What a package contains, and what you will need</a></p>
</section>

<section class="statement wrap purpose-grid" aria-label="What matters">
  <div><h2>{purpose_title}</h2><p>{purpose_body}</p></div>
  <div><h2>{relationship_title}</h2><p>{relationship_body}</p></div>
</section>
""".format(a11y=e(h["accessibleHeading"]), lead=e(h["lead"]),
           words=e(json.dumps(words)), static=e(h["staticWord"]), sizers=sizers,
           sub=e(h["subheading"]), method_steps=method_steps, body=e(h["body"]),
           cta=e(h["primaryCta"]), cta2=e(h["secondaryCta"]),
           support=e(h["supporting"]), ch=e(s["catalogIntro"]["heading"]), cb=e(s["catalogIntro"]["body"]),
           search=search_form("home-search", compact=True), firms=firms,
           departments=departments, special_cases=special_cases,
           steps=steps, how_intro=e(s["howIntro"]), purpose_title=e(s["purpose"]["title"]), purpose_body=e(s["purpose"]["body"]),
           relationship_title=e(s["relationships"]["title"]), relationship_body=e(s["relationships"]["body"]))
    return page(ctx, path=path, title=title or s["brand"],
                description=description or s["defaultDescription"],
                body=body, page_class="page-home")


def library(ctx):
    nav = "".join('<li><a href="#%s">%s</a></li>' % (GROUP_ANCHOR[g["id"]], e(g["name"]))
                  for g in ctx.catalog["groups"])
    sections = "".join(
        '<section class="library-group" id="%s" aria-labelledby="h-%s">%s</section>' % (
            GROUP_ANCHOR[g["id"]], GROUP_ANCHOR[g["id"]],
            group_section(ctx, g, "h2", secondary=True).replace('<h2 class="group-title">', '<h2 class="group-title" id="h-%s">' % GROUP_ANCHOR[g["id"]], 1))
        for g in ctx.catalog["groups"])
    firms = "".join(category_card(ctx, c) for c in ctx.primary_cats())
    collections = ""
    for collection in ctx.catalog.get("collections", []):
        rows = "".join(
            '<li class="agent-row">%s<div class="agent-row-body"><h3 class="agent-row-title"><a href="%s">%s</a></h3><p>%s</p></div>%s</li>'
            % (agent_img(a, 56), agent_url(a), e(a["name"]), e(a["summary"]), status_badge(ctx, a))
            for a in (ctx.agents[aid] for aid in collection["agentIds"]))
        collections += '<section class="wrap shared-directory" id="%s" aria-labelledby="%s-title"><h2 id="%s-title">%s</h2><p class="muted">%s</p><ul class="agent-list">%s</ul></section>' % (
            e(collection["id"]), e(collection["id"]), e(collection["id"]), e(collection["name"]), e(collection["description"]), rows)
    body = """
<div class="wrap page-head">
  <h1>The library</h1>
  <p class="lede">Start with your firm. Explore workflows for audit, valuation, civil and structural engineering, inspection and notarial work.</p>
  <p class="muted">Downloadable pilot packages and concepts in development are clearly distinguished on each page.</p>
  {search}
</div>
<section class="wrap firm-directory" aria-labelledby="firm-directory-title">
  <h2 id="firm-directory-title">Workflows for your firm</h2>
  <div class="cat-grid primary-categories" data-primary-categories>{firms}</div>
</section>
<section class="wrap shared-directory" id="shared-workflows" aria-labelledby="shared-title">
  <h2 id="shared-title">Shared workflows &amp; full directory</h2>
  <p class="muted">Explore work across your firm, from management and finance to documents and follow-ups. Earlier business categories are also kept here. {n_ag} workflows across {n_cat} categories in total.</p>
  <details class="secondary-directory">
    <summary>Browse by department, everyday work or other business type</summary>
    <nav class="jump" aria-label="Browse the full directory"><ul>{nav}</ul></nav>
    {sections}
  </details>
</section>
{collections}
""".format(n_cat=len(ctx.cats), n_ag=len(ctx.agents), search=search_form("library-search"), firms=firms, nav=nav, sections=sections, collections=collections)
    return page(ctx, path="/library/", title="The library",
                description="Find AI workflows for audit firms, valuation firms, civil and structural engineering firms, inspection companies and notary offices. Browse shared workflows in the full directory.",
                body=body, crumbs=[("Home", "/"), ("The library", None)], page_class="page-library")


def how_it_works(ctx):
    s = ctx.site
    steps = "".join(
        '<li class="step"><span class="step-num" aria-hidden="true">%d</span><h3>%s</h3><p>%s</p></li>'
        % (i + 1, e(st["title"]), e(st["body"])) for i, st in enumerate(s["steps"]))
    setup = "".join("<li>%s</li>" % e(x) for x in s["setupSteps"])
    comps = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(c["name"]), e(c["body"])) for c in s["packageComponents"])
    princ = "".join("<li><h3>%s</h3><p>%s</p></li>" % (e(p["title"]), e(p["body"])) for p in s["principles"])
    body = """
<div class="wrap page-head">
  <h1>How it works</h1>
  <p class="lede">{how_lead}</p>
  <p>{how_body}</p>
</div>
<section class="wrap how" aria-labelledby="workflow-steps">
  <h2 id="workflow-steps" class="visually-hidden">The intended workflow</h2>
  <p class="muted">{how_intro}</p>
  <ol class="steps">{steps}</ol>
</section>
<div class="wrap prose-grid">
  <section aria-labelledby="setup-h">
    <h2 id="setup-h">{setup_heading}</h2>
    <p class="muted">{setup_intro}</p>
    <ol class="numbered">{setup}</ol>
  </section>
  <section aria-labelledby="pkg-h">
    <h2 id="pkg-h">What a package contains</h2>
    <p class="muted">A single ZIP file. Each package includes what its workflow needs from this list.</p>
    <dl class="components">{comps}</dl>
  </section>
  <section aria-labelledby="need-h">
    <h2 id="need-h">What you will need</h2>
    <p>An AI assistant you already use, and accounts for the tools the workflow touches, such as email, calendar, documents or a spreadsheet. Some workflows also need features that not every AI chat app offers: connectors to other tools, memory that persists between conversations, or the ability to run on a schedule.</p>
    <p>Each package will state its requirements and the permissions it asks for. We will only list an AI app as compatible once we have tested the package with it.</p>
  </section>
  <section aria-labelledby="prin-h">
    <h2 id="prin-h">Where people stay in charge</h2>
    <ul class="principles">{princ}</ul>
  </section>
  <section aria-labelledby="measurement-h">
    <h2 id="measurement-h">{measurement_title}</h2>
    <p>{measurement_body}</p>
  </section>
  <section aria-labelledby="status-h">
    <h2 id="status-h">Where the library is today</h2>
    <p>The library includes concepts in development and downloadable packages for supervised evaluation. Each page states what you can download, what it requires and which capabilities still need testing.</p>
    <p><a class="button" href="/library/">Explore the agents</a></p>
  </section>
</div>
""".format(steps=steps, setup=setup, comps=comps, princ=princ, how_lead=e(s["howLead"]), how_body=e(s["howBody"]),
           how_intro=e(s["howIntro"]), setup_heading=e(s["setupHeading"]), setup_intro=e(s["setupIntro"]),
           measurement_title=e(s["measurement"]["title"]), measurement_body=e(s["measurement"]["body"]))
    return page(ctx, path="/how-it-works/", title="How it works",
                description="How Time for Important agent packages are designed to work: find a workflow, give the package to your AI, and make it yours with your own tools and review.",
                body=body, crumbs=[("Home", "/"), ("How it works", None)], page_class="page-how")


def category(ctx, c):
    g = ctx.groups[c["group"]]
    rows = []
    shared_audit_start = ""
    if c.get("sharedApplication"):
        shared = c["sharedApplication"]
        shared_audit_start = ('<section class="valuation-start" aria-labelledby="audit-workspace-title">'
            '<p class="eyebrow">One workspace for all eleven agents</p><h2 id="audit-workspace-title">One engagement. One case to save and reopen.</h2>'
            '<p>Keep source originals, planning, document requests, proposed tests, review notes and open questions together. Take a task file to your installed agent, bring its draft back and review it before adding work. Transaction review needs its own access authority.</p>'
            '<p><a class="text-link" href="%s" target="_blank" rel="noopener noreferrer">Open shared Audit Workspace in Claude →</a></p>'
            '<p><a href="%s" target="_blank" rel="noopener noreferrer">Open standalone application</a></p>'
            '<p class="muted small">Start with the fictional example. Keep private backups in your approved storage. This application does not run AI agents automatically or approve audit work. Public Claude views may require copying export text; standalone supports browser downloads.</p></section>') % (e(shared["url"]), e(shared["webUrl"]))
    group_starts = {group["agentIds"][0]: group["title"] for group in c.get("workflowGroups", []) if group["agentIds"]}
    for aid in c["_members"]:
        if aid in group_starts:
            rows.append('<li class="workflow-stage"><h2>%s</h2></li>' % e(group_starts[aid]))
        a = ctx.agents[aid]
        rows.append("""<li class="agent-row">
  {img}
  <div class="agent-row-body">
    <h2 class="agent-row-title"><a href="{url}">{name}</a></h2>
    <p>{summary}</p>
  </div>
  {badge}
</li>""".format(img=agent_img(a, 56), url=agent_url(a), name=e(a["name"]), summary=e(a["summary"]),
                badge=status_badge(ctx, a)))
    is_primary = c["id"] in ctx.catalog["primaryCategoryIds"]
    sibling_cats = ctx.primary_cats() if is_primary else ctx.group_cats(c["group"])
    siblings = "".join(
        '<li><a href="%s"%s>%s</a></li>' % (cat_url(o), ' aria-current="page"' if o["id"] == c["id"] else "", e(o["name"]))
        for o in sibling_cats)
    n = len(c["_members"])
    body = """
<div class="wrap cat-head">
  <div class="cat-head-art">{img}</div>
  <div>
    <p class="eyebrow">{group}</p>
    <h1>{name}</h1>
    <p class="lede">{desc}</p>
    <p class="muted small">{n} {agents} &middot; {availability_note}</p>
  </div>
</div>
<div class="wrap">
  {valuation_start}
  {shared_audit_start}
  {workflow_intro}
  <ul class="agent-list">{rows}</ul>
  {administrative_proposals}
  <nav class="siblings" aria-label="Other categories in {group}">
    <h2 class="small-heading">Other categories: {group}</h2>
    <ul>{siblings}</ul>
  </nav>
</div>
""".format(img=cat_img(c, 150, "cat-art cat-art--lg"), group=e(g["name"]), name=e(c["name"]),
           desc=e(c["description"]), n=n, agents="agent" if n == 1 else "agents", availability_note=("includes a downloadable pilot" if any(ctx.agents[x].get("package") for x in c["_members"]) else "all in development"), rows="".join(rows), siblings=siblings,
           shared_audit_start=shared_audit_start, workflow_intro=('<p>%s</p>' % e(c['workflowIntroduction']) if c.get('workflowIntroduction') else ''),
           administrative_proposals=('<section aria-labelledby="admin-proposals"><h2 id="admin-proposals">Firm administration: proposed activities</h2><p>Ideas for future development, not available agents.</p><ul>' + ''.join('<li><h3>%s</h3><p>%s</p></li>' % (e(x['name']), e(x['summary'])) for x in c['administrativeProposals']) + '</ul></section>' if c.get('administrativeProposals') else ''), valuation_start=('<section class="valuation-start" aria-labelledby="valuation-start-title"><p class="eyebrow">A practical place to start</p><h2 id="valuation-start-title">Less retyping. One recoverable case.</h2><p>Start with <a href="/agents/case-preparation/">Case Preparation</a> to keep documents, missing evidence and eight daily processes together. Preview and map CSV from Excel or your current system; copy checked records back when your existing tools require manual entry.</p><p><a class="text-link" href="/assets/apps/case-preparation/">Try the fictional case demonstration →</a></p><p class="muted small">The private application keeps original documents and gives each user access to their cases. Ask your administrator to set it up; exchange files with your AI when needed.</p></section>' if c['id']=='valuation-firms' else ''))
    crumbs = [("Home", "/"), ("The library", "/library/")]
    if not is_primary:
        crumbs.append((g["name"], "/library/#%s" % GROUP_ANCHOR[g["id"]]))
    crumbs.append((c["name"], None))
    return page(ctx, path=cat_url(c), title="%s agents" % c["name"],
                description="%s Proposed AI agent workflows for %s, in development." % (c["description"], c["name"].lower() if c["group"] != "businesses" else c["name"]),
                body=body, crumbs=crumbs, page_class="page-category")


def _list(items, cls="plain-list"):
    return '<ul class="%s">%s</ul>' % (cls, "".join("<li>%s</li>" % e(x) for x in items))


def concept(ctx, a):
    primary = ctx.cats[a["_categories"][0]]
    group = ctx.groups[primary["group"]]
    body = """
<article class="wrap agent-page">
  <header class="agent-head">
    {icon}
    <div>
      <p class="eyebrow"><a href="{category_url}">{category}</a></p>
      <h1>{name}</h1>
      <p class="lede">{summary}</p>
      {badge}
    </div>
  </header>
  <p><a href="{category_url}">Explore {category}</a></p>
</article>
""".format(icon=agent_img(a, 112, "agent-icon agent-icon--lg", "Illustration of %s" % a["iconObject"]),
           category_url=cat_url(primary), category=e(primary["name"]), name=e(a["name"]),
           summary=e(a["summary"]), badge=status_badge(ctx, a))
    crumbs = [("Home", "/"), ("The library", "/library/"),
              (group["name"], "/library/#%s" % GROUP_ANCHOR[group["id"]]),
              (primary["name"], cat_url(primary)), (a["name"], None)]
    return page(ctx, path=agent_url(a), title="%s agent" % a["name"],
                description="%s In development." % a["summary"], body=body,
                crumbs=crumbs, page_class="page-agent page-concept")


def agent(ctx, a):
    if ctx.details[a["id"]].get("listingOnly"):
        return concept(ctx, a)
    d = ctx.details[a["id"]]
    s = ctx.site
    st = s["statusCopy"][a["status"]]
    primary = ctx.cats[a["_categories"][0]]
    g = ctx.groups[primary["group"]]
    pkg = a.get("package")
    concept_scope = ""
    if d.get("conceptScope"):
        scope = d["conceptScope"]
        concept_scope = '<section aria-labelledby="scope-h"><h2 id="scope-h">Intended scope</h2><dl class="components">%s</dl><h3>What it never does</h3>%s</section>' % (
            "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (e(label), e(scope[key])) for key, label in (
                ("users", "Who would use it"), ("trigger", "When it would start"),
                ("boundary", "Process boundary"), ("evidence", "Evidence and dates"))), _list(scope["limits"]))
        if d.get("relatedWorkflows"):
            concept_scope += '<nav aria-label="Related workflows"><h3>Related workflows</h3><ul>%s</ul></nav>' % "".join(
                '<li><a href="%s">%s</a></li>' % (agent_url(ctx.agents[aid]), e(ctx.agents[aid]["name"]))
                for aid in d["relatedWorkflows"])
    prototype = ""
    if d.get("publicSample"):
        sample = d["publicSample"]
        prototype = ('<section class="prototype-panel" aria-label="Supervised static sample" data-public-sample>'
                     '<h2>%s</h2><p>%s</p><p><strong>Coverage:</strong> %s</p>'
                     '<p><a class="button" href="%s">%s</a> <a href="%s">Read the agent procedure</a></p>'
                     '<p class="small muted">Example %s · Uses fictional documents. You can explore the steps without uploading files. '
                     'The full agent is still in development.</p></section>') % (
                         e(sample.get("heading", "A supervised Spain sample")), e(sample["summary"]), e(sample["coverage"]), e(sample["url"]), e(sample["label"]), e(sample["procedureUrl"]), e(sample["version"]))
    companion = ""
    if d.get("interactivePrototype"):
        p = d["interactivePrototype"]
        standalone = ('<p><a href="%s" target="_blank" rel="noopener noreferrer">Open standalone application</a></p>' % e(p["webUrl"])) if p.get("webUrl") else ""
        companion = ('<section class="aside-block companion-app" aria-labelledby="companion-h">'
                     '<h2 id="companion-h" class="small-heading">Companion application</h2>'
                     '<p class="small">%s</p>'
                     '<p><a class="companion-link" href="%s" target="_blank" rel="noopener noreferrer">%s <span aria-hidden="true">↗</span></a></p>'
                     '%s'
                     '<p class="small muted">Application %s · %s Opening the application does not install the agent. Follow the setup instructions to use it with your AI.</p></section>') % (e(p["summary"]), e(p["url"]), e(p.get("buttonLabel", "Open in Claude" if p["url"].startswith("https://claude.ai/") else "Open application")), standalone, e(p["version"]), e(p.get("exampleNote", "Fictional examples included.")))


    if pkg:
        size_kb = max(1, round(pkg["_size"] / 1024))
        files = _list([pkg["startFile"]] + pkg["includedFiles"], "file-list")
        compat = a.get("verifiedCompatibility") or []
        compat_html = (_list(["%s (tested %s)%s" % (v["app"], v["testedOn"], (" — " + v["notes"]) if v.get("notes") else "") for v in compat])
                       if compat else "<p>Not yet tested with a specific AI app.</p>")
        action = """<a class="button button--block" href="{url}" download>{label}</a>
<p class="small muted">{fn} &middot; version {ver} &middot; {kb} KB</p>""".format(
            url=e(pkg["_url"]), label=e(st["action"]), fn=e(pkg["_filename"]), ver=e(pkg["version"]), kb=size_kb)
        launch = """<div class="launch">
  <p class="small-heading" id="launch-h">Start message</p>
  <pre id="launch-text" aria-labelledby="launch-h">{text}</pre>
  <button type="button" class="button button--quiet" data-copy="#launch-text">Copy start message</button>
  <span class="copy-status small muted" role="status" aria-live="polite"></span>
</div>""".format(text=e(pkg["launchInstruction"]))
        facts = [("Version", pkg["version"]), ("What you need", ", ".join(pkg["requiredTools"]))]
        contents = "<h3>Files in this package</h3>%s<p class='small muted'>SHA-256: <code>%s</code></p>" % (files, e(pkg["_sha256"]))
    else:
        action = '<p class="action-unavailable">%s</p>' % e(st["action"])
        launch = ""
        compat_html = "<p>Not yet tested with any AI app. Compatibility will only be listed after a real package has been tested.</p>"
        facts = [("Package", "Not yet released"), ("Version", "None yet")]
        comps = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(c["name"]), e(c["body"])) for c in s["packageComponents"])
        contents = "<p>The package is not built yet. When it is, it is planned as a single ZIP containing the parts below that this workflow needs.</p><dl class=\"components components--compact\">%s</dl>" % comps

    if d.get("setupGuide"):
        launch = '<p><a href="/assets/packages/inbox-zero/Inbox-0.pdf" download>Download the slide manual (PDF)</a></p><p><a href="/assets/packages/inbox-zero/Inbox-0.pptx" download>Editable PowerPoint</a></p><p><a href="#start-agent-h">Set up with your AI</a></p>'

    facts_html = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(k), e(v)) for k, v in
                         [("Status", st["label"]), ("When to use it", d["cadence"])] + facts)

    related = "".join(
        '<li><a class="related-cat" href="%s">%s<span>%s</span></a></li>' % (cat_url(ctx.cats[cid]), cat_img(ctx.cats[cid], 56, "cat-art cat-art--sm"), e(ctx.cats[cid]["name"]))
        for cid in a["_categories"])
    more = [ctx.agents[x] for x in primary["_members"] if x != a["id"]]
    more_html = "".join(
        '<li><a class="example" href="%s">%s<span class="example-name">%s</span></a></li>' % (agent_url(m), agent_img(m, 44), e(m["name"]))
        for m in more)
    setup = "".join("<li>%s</li>" % e(x) for x in s["setupSteps"])

    body = """
<article class="wrap agent-page">
  <header class="agent-head">
    {icon}
    <div>
      <p class="eyebrow"><a href="{purl}">{pname}</a></p>
      <h1>{name}</h1>
      <p class="lede">{summary}</p>
    </div>
  </header>

  {prototype}
  <div class="agent-layout">
    <div class="agent-main">
      {concept_scope}
      {getting_started}
      <section aria-labelledby="wf-h">
        <h2 id="wf-h">What the agent does, step by step</h2>
        <p class="muted small">{workflow_status}</p>
        <ol class="numbered">{workflow}</ol>
      </section>

      <div class="io">
        <section aria-labelledby="in-h"><h2 id="in-h">What you provide</h2>{inputs}</section>
        <section aria-labelledby="out-h"><h2 id="out-h">What you get</h2>{outputs}</section>
      </div>

      <section aria-labelledby="rev-h" class="review">
        <h2 id="rev-h">What you need to review and decide</h2>
        {review}
      </section>

      {workflow_feature}
      {agent_guide}
      <section aria-labelledby="det-h" class="details-group">
        <h2 id="det-h">Package details</h2>
        <details>
          <summary>Setup steps</summary>
          <ol class="numbered">{setup}</ol>
        </details>
        <details>
          <summary>Review the first result</summary>
          <p>{first_check}</p>
        </details>
        <details>
          <summary>Included components</summary>
          {contents}
        </details>
        <details>
          <summary>Files, accounts and access</summary>
          {connections}
          <p class="small muted">Use your own accounts and approve only the access needed for the task.</p>
        </details>
        <details>
          <summary>Compatibility</summary>
          {compat}
          <p class="small muted">Some AI chat apps cannot use connectors, keep memory between conversations or run on a schedule. This workflow may need those features.</p>
        </details>
      </section>
    </div>

    <aside class="agent-aside" aria-labelledby="avail-h">
      <div class="availability">
        <h2 id="avail-h" class="small-heading">Availability</h2>
        {badge}
        {action}
        <p class="small">{status_body}</p>
        <dl class="facts">{facts}</dl>
        {launch}
      </div>
      {companion}
      <div class="aside-block">
        <h2 class="small-heading">Related categories</h2>
        <ul class="related">{related}</ul>
      </div>
    </aside>
  </div>

  <nav class="more" aria-labelledby="more-h">
    <h2 id="more-h" class="small-heading">More in {pname}</h2>
    <ul class="examples examples--row">{more}</ul>
  </nav>
</article>
""".format(icon=agent_img(a, 112, "agent-icon agent-icon--lg", "Illustration of %s" % a["iconObject"]),
           purl=cat_url(primary), pname=e(primary["name"]), name=e(a["name"]), summary=e(a["summary"]),
           workflow_status="Available to try. Review the results before using them for client work." if pkg else "Planned steps. This agent is still in development and cannot be downloaded yet.",
           getting_started=('<section aria-labelledby="use-h"><h2 id="use-h">How to use this agent</h2>'
               '<ol class="numbered"><li>Download and unzip the package. Open <strong>START.md</strong> for this agent’s setup instructions.</li>'
               '<li>Add the package to an AI app that supports it, using that app’s setup steps. Copy the start message shown under Availability into a new conversation.</li>'
               '<li>Provide the items listed below. Start with a small example, answer the agent’s questions and review the result.</li></ol>'
               '<p>You do not need to write the agent or code. Check Compatibility below: the available setup steps depend on your AI app.</p></section>') if pkg else '',
           agent_guide=render_guide(a, d),
           prototype=prototype, companion=companion, workflow_feature=render_feature(a, d),
           concept_scope=concept_scope,
           workflow="".join("<li>%s</li>" % e(x) for x in d["workflow"]),
           inputs=_list(d["inputs"]), outputs=_list(d["outputs"]), review=_list(d["review"], "plain-list review-list"),
           setup=setup, first_check=e(s["firstResultCheck"]), contents=contents, connections=_list(d["connections"]), compat=compat_html,
           badge=status_badge(ctx, a), action=action, status_body=e(st["body"]), facts=facts_html,
           launch=launch, related=related, more=more_html)
    crumbs = [("Home", "/"), ("The library", "/library/"), (g["name"], "/library/#%s" % GROUP_ANCHOR[g["id"]]),
              (primary["name"], cat_url(primary)), (a["name"], None)]
    desc = "%s %s agent for small businesses. %s" % (a["summary"], a["name"], "Downloadable pilot package." if pkg else "In development.")
    return page(ctx, path=agent_url(a), title="%s agent" % a["name"], description=desc, body=body,
                crumbs=crumbs, page_class="page-agent")


def search_index(ctx):
    idx = []
    for a in ctx.agents.values():
        cats = [ctx.cats[c] for c in a["_categories"]]
        idx.append({
            "name": a["name"],
            "summary": a["summary"],
            "aliases": a.get("aliases", []),
            "url": agent_url(a),
            "icon": "/assets/art/agents/%s.svg" % a["id"],
            "status": ctx.site["statusCopy"][a["status"]]["label"],
            "categories": [c["name"] for c in cats],
            "groups": sorted({ctx.groups[c["group"]]["name"] for c in cats}),
        })
    for c in ctx.cats.values():
        idx.append({"type": "category", "name": c["name"], "summary": c["description"], "url": cat_url(c),
                    "icon": "/assets/art/categories/%s.svg" % c["id"], "categories": [], "groups": [ctx.groups[c["group"]]["name"]]})
    return json.dumps(idx, ensure_ascii=False).replace("</", "<\\/")


def search(ctx):
    body = """
<div class="wrap page-head">
  <h1>Search the library</h1>
  <p class="lede">Search agents by name, what they do or the category they belong to.</p>
  {form}
  <p class="search-status muted" id="search-status" role="status" aria-live="polite"></p>
</div>
<div class="wrap">
  <ul class="agent-list" id="search-results" aria-labelledby="search-status"></ul>
  <div class="empty-state" id="search-empty" hidden>
    <p class="empty-title">Nothing in the library matches that yet.</p>
    <p class="muted">Try a job rather than a tool, such as <a href="/search/?q=invoices">invoices</a>, <a href="/search/?q=meeting">meeting</a> or <a href="/search/?q=contract">contract</a>, or <a href="/library/">browse the whole library</a>.</p>
  </div>
  <noscript><p>Search needs JavaScript. You can <a href="/library/">browse the whole library</a> instead.</p></noscript>
</div>
<script type="application/json" id="search-index">{idx}</script>
""".format(form=search_form("search-q"), idx=search_index(ctx))
    return page(ctx, path="/search/", title="Search the library",
                description="Search Time for Important's library of proposed AI agent workflows by name, task or category.",
                body=body, crumbs=[("Home", "/"), ("Search", None)], page_class="page-search")


def panel(ctx):
    return page(ctx, path="/panel/", title="Panel",
                description="Find agents and applications by firm type, task and availability.",
                body=render_panel(ctx), crumbs=[("Home", "/"), ("Panel", None)], page_class="page-panel",
                extra_head='<link rel="stylesheet" href="/assets/css/panel.css?v=%s"><script src="/assets/js/panel.js?v=%s" defer></script>' % (ctx.version, ctx.version))


def not_found(ctx):
    body = """
<div class="wrap page-head">
  <h1>This page is not on the shelf</h1>
  <p class="lede">The address may have changed, or the page may not exist yet.</p>
  <p><a class="button" href="/library/">Browse the library</a> <a class="quiet-link" href="/">Go to the home page</a></p>
</div>
"""
    return page(ctx, path="/404.html", title="Page not found", description="The page could not be found.", body=body,
                page_class="page-404")


def registration(ctx):
    return page(ctx, title="Register to download", path="/register/",
                description="Register with your name and email to download free Time for Important agent packages.",
                body='<section class="wrap registration-page"><p class="eyebrow">Free agent packages</p><h1>Make time for what matters.</h1><div id="registration-content"><!--REGISTRATION_CONTENT--></div></section>',
                extra_head='<meta name="robots" content="noindex, nofollow"><link rel="stylesheet" href="/assets/css/registration.css"><script src="/assets/js/registration.js" defer></script>')


def privacy(ctx):
    return page(ctx, title="Privacy", path="/privacy/",
                description="Data handling for Time for Important plugins, companion applications and download registration.",
                body='''<article class="wrap prose registration-page"><p class="eyebrow">Time for Important</p><h1>Privacy and data handling</h1>
<p>Updated 10 December 2026.</p>
<h2>Plugins and companion applications</h2><p>Time for Important plugins provide supervised workflow instructions. Documents, personal information and saved case records supplied to Claude, ChatGPT or another host are processed in the environment you choose, under that provider's policies and the permissions you grant. The procedural packages do not install a publisher-operated AI model service, mailbox connector, analytics service or unattended scheduler. They may help you read personal information and save case state in your authorised files, an explicitly exported snapshot or the companion application's local storage. Installing a plugin does not by itself send those case files to Time for Important.</p>
<p>The standalone and Claude companion demonstrations use browser storage or explicit copy/import/export. The optional private Case Preparation application stores its case database and originals on the machine where its owner runs it; this website does not host that private case database. Deleting a chat, a file, an saved application file and a browser's stored data are separate actions managed in those environments. Do not put private case data in public examples, repositories or support messages.</p>
<h2>Optional public-property collection</h2><p>Public Property Dossier's optional Spain source collector sends selected public source URLs, postcode and numeric search filters to Time for Important's read-only service. It does not accept a dossier, private documents, reviewer notes or individual-sale records. It requests the supported public source pages; those providers receive ordinary web requests. Public query results may be cached on Cloudflare for up to five minutes. This is separate from case storage. Hosting providers may process network/security logs under their own terms. The local England and Spain helpers make their declared source requests from the environment in which you run them. The plugin and application explain their source scope before collection.</p>
<h2>Who handles your data</h2><p>Javier Martín, Time for Important, Toledo, Spain. For questions or to request access, correction or deletion, email <a href="mailto:clients@timeforimportant.com">clients@timeforimportant.com</a>. We may ask you to verify control of your email before acting on a request.</p>
<h2>What we collect and why</h2><p>When you register we store your name, email, registration date, the file you requested, download count and last download date. We use these details to provide registered downloads, email the requested agent package, maintain the registration and understand which agent packages are downloaded. The legal basis is providing the download service you request. We send transactional package emails from clients@timeforimportant.com through Resend, which processes outgoing messages to deliver them. The reply mailbox is hosted by IONOS. Registration does not subscribe you to a newsletter or marketing emails.</p>
<p>Names and emails are supplied by visitors. We do not verify email ownership, and registration is not a verified user account. Registering again with the same email does not expose or change an earlier registration.</p>
<h2>Essential cookie</h2><p>We set one essential cookie, <code>__Host-tfi_registration</code>, for 30 days. It contains a random token and lets this browser download packages without filling in the form again. It contains no name or email, is sent only over HTTPS, and cannot be read by page scripts. We store a hash of the token on the server. No advertising or analytics cookie is set by this registration feature.</p>
<h2>Storage and retention</h2><p>Cloudflare processes and stores registration data on our behalf using its Workers and Durable Objects services. We request European placement, which is a location preference rather than an EU-only storage guarantee. Cloudflare may process data internationally under its applicable data protection terms. We retain registration details for up to 12 months, then automatically delete them. Delivery jobs and their status are retained for up to 30 days. Unsent delivery jobs are removed when you delete the associated registration. Deletion cannot recall emails that have already been sent. Expired session tokens cannot be used after 30 days. Short-lived hashed network identifiers help limit automated registrations and are removed within two hours; we do not store raw IP addresses in registration records. Cloudflare may independently retain infrastructure security logs under its own terms.</p>
<h2>Your choices</h2><p>Visit <a href="/register/">your registration</a> to forget this browser or delete the current registration. Forgetting removes the browser cookie; deletion removes the associated name, email and download details from active storage. Cloudflare recovery copies may persist for up to 30 days. Email us to exercise access, correction, erasure, restriction or objection rights. You can also contact the Spanish Data Protection Agency at <a href="https://www.aepd.es/">aepd.es</a>.</p>
<h2>Public agent files</h2><p>Agent source files remain public on <a href="https://github.com/integrarobot/timeforimportant">GitHub</a> under the stated open licences. Registration applies to downloads served by this website. Your registration details are private and are never included in the repository or agent packages.</p></article>''',
                extra_head='<link rel="stylesheet" href="/assets/css/registration.css">')


def plugin_support(ctx):
    return page(ctx, title="Plugin support", path="/support/",
                description="Contact Time for Important about its supervised plugins and companion applications.",
                body='''<article class="wrap prose registration-page"><p class="eyebrow">Time for Important</p><h1>Plugin support</h1>
<p>For help with a Time for Important plugin, companion application or download, contact <a href="mailto:clients@timeforimportant.com">clients@timeforimportant.com</a>. Include the plugin name, version, host (for example Claude or ChatGPT), the step that failed and any error wording.</p>
<p>Use a fictional or redacted example. Do not send customer records, employee files, passwords, API keys, identification documents or other confidential case material. Support contact does not grant access to your host or private workspace.</p>
<p>Start with the instructions in the package and its <a href="/library/">agent page</a>. The <a href="https://github.com/integrarobot/timeforimportant/blob/main/PLUGINS.md">Claude and ChatGPT installation guide</a>, <a href="/privacy/">privacy information</a> and <a href="/terms/">terms and licences</a> explain the distribution and data boundaries. Platform account, billing and permission controls belong to the relevant host.</p></article>''',
                extra_head='<link rel="stylesheet" href="/assets/css/registration.css">')


def plugin_terms(ctx):
    return page(ctx, title="Plugin terms and licences", path="/terms/",
                description="The existing open licences and use boundaries for Time for Important plugins and applications.",
                body='''<article class="wrap prose registration-page"><p class="eyebrow">Time for Important</p><h1>Plugin terms and licences</h1><p>Updated 10 December 2026.</p>
<p>Time for Important is a project by Javier Martín, Toledo, Spain. These terms apply to the original plugin instructions, software and companion applications we distribute. Contact <a href="mailto:clients@timeforimportant.com">clients@timeforimportant.com</a> for support or questions.</p>
<h2>Use and redistribution</h2><p>Original agent instructions, skills, checklists, documentation, diagrams and artwork are licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Original software is licensed under the <a href="https://opensource.org/license/mit">MIT License</a>. The exact licence texts, scope and third-party notices supplied with each package govern its files. Credit Time for Important — Javier Martín, preserve the applicable notices and identify adaptations as the licences require. These pages add no restriction to the rights those licences grant.</p>
<h2>Charges and third-party services</h2><p>The distributed files are free of charge. Their use may require a paid AI host or other separately selected services. The plugins do not sell subscriptions, take payment or create accounts for those services. Claude, ChatGPT, source websites and other providers have their own terms, charges, availability and data policies.</p>
<h2>Supervised use and evidence</h2><p>These are supervised workflow tools. The package and its agent page identify supported inputs, human decisions, actual permissions, source limitations and verification status. Availability or installation is not professional acceptance, certification, a valuation, a guarantee of legal compliance or evidence of time saved. The relevant professional remains responsible for reviewing the sources and deciding any reserved professional action. The existing licences contain their own warranty and liability provisions.</p>
<h2>Private information</h2><p>Use only information you are authorised to process and choose the host, storage and permissions appropriate for it. See <a href="/privacy/">privacy and data handling</a> for the distinction between host processing, private case state, optional public-source collection and website registration.</p>
<p>Public source and the authoritative licence inventory are available in the <a href="https://github.com/integrarobot/timeforimportant/blob/main/LICENSE.md">Time for Important repository</a>. The separate directory and host policies govern installation and listing on each platform.</p></article>''',
                extra_head='<link rel="stylesheet" href="/assets/css/registration.css">')
