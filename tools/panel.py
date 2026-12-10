"""Catalogue-derived public progress table. Availability is not acceptance."""
from html import escape
from urllib.parse import urlparse


def e(value):
    return escape(str(value), quote=True)


def validate_panel(data, agents):
    if not isinstance(data, dict) or not isinstance(data.get('runtimes'), dict):
        raise ValueError('panel needs a runtimes object')
    for aid, runtime in data['runtimes'].items():
        if aid not in agents or not agents[aid].get('package'):
            raise ValueError('panel runtime needs an available package: ' + aid)
        if not isinstance(runtime, dict) or not all(runtime.get(k) for k in ('label', 'description', 'url')):
            raise ValueError('panel runtime needs label, description and source URL: ' + aid)
        if urlparse(runtime['url']).scheme != 'https':
            raise ValueError('panel runtime source must use HTTPS: ' + aid)


def link(url, label):
    return '<a href="%s">%s</a>' % (e(url), e(label))


def cell(main, note=''):
    return main + ('<span class="panel-note">%s</span>' % e(note) if note else '')


def badge(state, content):
    return '<span class="panel-badge panel-badge--%s">%s</span>' % (e(state), content)


def stage(agent, name):
    if not agent.get('package'):
        return badge('neutral', 'Not tested')
    record = agent.get('_validation', {}).get(name, {})
    status = record.get('status')
    if status == 'verified':
        return cell(badge('available', 'Verified'), '%s · %s' % (record['scope'], record['date']))
    if status == 'failed':
        return badge('failed', 'Failed for recorded scope')
    return badge('pending', 'Pending')


def agent_row(ctx, agent, category):
    aid = agent['id']
    detail = ctx.details[aid]
    package = agent.get('package')
    prototype = detail.get('interactivePrototype') or {}
    artifact = prototype.get('url', '')
    public_artifact = urlparse(artifact).hostname == 'claude.ai' and urlparse(artifact).path.startswith('/artifact/')
    app_url = prototype.get('webUrl') or prototype.get('url')
    runtime = ctx.panel_data['runtimes'].get(aid)
    agent_url = '/agents/%s/' % aid
    package_html = cell(badge('available', link(package['_url'], 'Pilot ' + package['version'])), 'Supervised package') if package else badge('development', 'In development')
    app_html = cell(badge('available', link(app_url, 'Open ' + prototype['version'])), 'Via Claude' if not prototype.get('webUrl') and public_artifact else 'Browser application') if app_url else badge('neutral', 'Not listed')
    artifact_html = badge('available', link(artifact, 'Public artifact')) if public_artifact else badge('neutral', 'Not listed')
    runtime_html = cell(badge('available', link(runtime['url'], runtime['label'])), runtime['description']) if runtime else badge('neutral', 'Own AI host' if package else 'Not specified')
    diagram = detail.get('_workflowDiagram')
    workflow_html = cell(badge('available' if package else 'development', link(agent_url + '#workflow-map-title', 'View diagram')), 'Reviewed package' if package else 'Intended workflow') if diagram else badge('neutral', 'Listing only')
    search = ' '.join([agent['name'], agent['summary'], category['name']] + agent.get('aliases', []))
    return '''<tr data-panel-agent="{aid}" data-panel-search="{search}" data-package="{package}" data-application="{app}" data-runtime="{runtime}">
<th scope="row">{name}<span class="panel-row-status">{row_status}</span></th><td class="panel-function" data-label="Function">{function}</td><td data-label="Agent package">{pkg}</td><td data-label="Application">{application}</td><td data-label="Artifact">{artifact}</td><td data-label="Harness / runtime">{harness}</td><td data-label="Workflow">{workflow}</td><td data-label="Installation">{installation}</td><td data-label="Validated use">{use}</td></tr>'''.format(
        aid=e(aid), search=e(search), package='yes' if package else 'no', app='yes' if app_url else 'no', runtime='yes' if runtime else 'no',
        name=link(agent_url, agent['name']), row_status=badge('available' if package else 'development', 'Pilot available' if package else 'In development'), function=e(agent['summary']), pkg=package_html, application=app_html, artifact=artifact_html,
        harness=runtime_html, workflow=workflow_html, installation=stage(agent, 'installation'), use=stage(agent, 'use'))


def section(ctx, sid, title, intro, categories):
    groups = []
    for cat in categories:
        members = [ctx.agents[aid] for aid in cat['_members']]
        available = sum(bool(a.get('package')) for a in members)
        priority = ' <span class="panel-priority">Priority firm</span>' if cat['id'] in ctx.catalog['primaryCategoryIds'] else ''
        groups.append('''<tbody data-panel-category id="panel-{id}"><tr class="panel-category"><th scope="rowgroup" colspan="9">{name}{priority}<span class="panel-category-count">{available} {package_label} · {total} topics</span></th></tr>{rows}</tbody>'''.format(
            id=e(cat['id']), name=link('/categories/%s/' % cat['id'], cat['name']), priority=priority, available=available, package_label='package' if available == 1 else 'packages', total=len(members),
            rows=''.join(agent_row(ctx, a, cat) for a in members)))
    return '''<section class="panel-section" data-panel-section id="{sid}" aria-labelledby="{sid}-heading">
<h2 id="{sid}-heading">{title}</h2><p class="muted">{intro}</p>
<div class="panel-table-wrap">
<table class="panel-table"><caption class="visually-hidden">{title}: topics and agent delivery status</caption>
<colgroup><col class="panel-topic-col"><col class="panel-function-col"><col span="7"></colgroup>
<thead><tr>{headers}</tr></thead>{groups}</table></div></section>'''.format(
        sid=sid, title=e(title), intro=e(intro), headers=''.join('<th scope="col">%s</th>' % label for label in ('Topic / agent', 'Function', 'Agent package', 'Application', 'Artifact', 'Harness / runtime', 'Workflow', 'Installation', 'Validated use')), groups=''.join(groups))


def render_panel(ctx):
    primary = ctx.primary_cats()
    businesses = primary + [c for c in ctx.group_cats('businesses') if c not in primary]
    agents = list(ctx.agents.values())
    available = sum(bool(a.get('package')) for a in agents)
    applications = sum(bool(ctx.details[a['id']].get('interactivePrototype')) for a in agents)
    workflows = sum(bool(ctx.details[a['id']].get('_workflowDiagram')) for a in agents)
    sections = section(ctx, 'firm-types', 'Firm types', 'The five priority professional firm types come first, followed by the other business categories. Topics sit under each firm.', businesses)
    sections += section(ctx, 'company-areas', 'Company areas', 'Workflows organised by the teams and functions inside a business.', ctx.group_cats('departments'))
    sections += section(ctx, 'shared-topics', 'Shared topics', 'Everyday work that crosses teams and firm types.', ctx.group_cats('topics'))
    return '''<div class="panel-wrap">
<header class="panel-head"><p class="eyebrow">The content at a glance</p><h1>Panel</h1>
<p class="lede">What each agent does, what you can open today, and what still needs to be built or verified.</p>
<dl class="panel-totals"><div><dt>Workflows</dt><dd>{total}</dd></div><div><dt>Pilot packages</dt><dd>{available}</dd></div><div><dt>Applications</dt><dd>{applications}</dd></div><div><dt>Workflow diagrams</dt><dd>{workflows}</dd></div></dl>
<nav class="panel-jumps" aria-label="Panel sections"><a href="#firm-types">Firm types</a><a href="#company-areas">Company areas</a><a href="#shared-topics">Shared topics</a></nav>
<div class="panel-controls" data-panel-controls hidden><div><label for="panel-query">Find a topic or function</label><input id="panel-query" type="search" placeholder="Try valuation, payroll or evidence"></div>
<div><label for="panel-filter">Show</label><select id="panel-filter"><option value="all">All workflows</option><option value="package">With a pilot package</option><option value="application">With an application</option><option value="runtime">With a dedicated runtime</option></select></div><button type="button" class="button button--outline" id="panel-reset">Reset</button></div>
<p class="panel-results muted" data-panel-results role="status" aria-live="polite">{total} distinct workflows. Shared workflows appear under each relevant category.</p>
<div class="panel-legend" role="group" aria-label="Status colours"><span class="panel-badge panel-badge--available">Available</span><span class="panel-badge panel-badge--development">In development</span><span class="panel-badge panel-badge--pending">Pending validation</span><span class="panel-badge panel-badge--neutral">Not listed / not tested</span><p>Green means the resource is available. Installation and use still need their own validation.</p></div>
<details class="panel-key"><summary>How to read the panel</summary><p>An agent package contains instructions and resources for your own AI. An application is its separate interface; the Artifact column links only to a recorded public artifact. A harness / runtime supplies the execution environment: “Own AI host” means no dedicated runtime is listed. “Not listed” means there is no public resource recorded here.</p><p>Pilot packages and applications are available for supervised evaluation. Installation and validated use are separate evidence stages. A concept’s function and diagram describe its intended behaviour. This panel is generated from the published catalogue on each website build.</p></details></header>
<p data-panel-empty hidden>No workflows match these filters. Try another term or reset the panel.</p>
{sections}</div>'''.format(total=len(agents), available=available, applications=applications, workflows=workflows, sections=sections)
