"""Per-agent setup guide. Authored content is escaped before rendering."""
from html import escape as e

def render_feature(agent, details):
    diagram = details.get('_workflowDiagram') or details.get('workflowDiagram')
    if not diagram:
        raise ValueError('Every agent page needs a workflow diagram: ' + agent['id'])
    title = diagram.get('title') or ('See how ' + agent['name'] + (' works' if agent['status'] == 'available' else ' is intended to work'))
    steps = ''.join('<li>' + e(step) + '</li>' for step in diagram['textSteps'])
    resources = ''.join('<a href="' + e(item['href'], quote=True) + '" download>' + e(item['label']) + '</a>' for item in diagram.get('downloads', []))
    note = '<p>' + e(diagram['note']) + '</p>' if diagram.get('note') else ''
    if diagram.get('detailNotes'):
        note += '<h3>Detailed operating rules</h3><ul>' + ''.join('<li>' + e(rule) + '</li>' for rule in diagram['detailNotes']) + '</ul>'
    return '''
<section class="workflow-feature" aria-labelledby="workflow-map-title" data-workflow-feature>
  <div class="workflow-feature-heading">
    <div><p class="eyebrow">The workflow at a glance</p><h2 id="workflow-map-title">{title}</h2></div>
    <p>{summary}</p>
  </div>
  <div class="workflow-controls" aria-label="Diagram controls">
    <button type="button" class="button button--quiet" data-workflow-zoom="in" aria-label="Zoom in on the workflow">Zoom in</button>
    <button type="button" class="button button--quiet" data-workflow-zoom="out" aria-label="Zoom out of the workflow">Zoom out</button>
    <button type="button" class="button button--quiet" data-workflow-zoom="fit">Fit diagram</button>
    <button type="button" class="button button--quiet" data-workflow-fullscreen>Full screen</button>
    <a href="{src}" target="_blank" rel="noopener">Open full size</a>
  </div>
  <p class="workflow-hint small muted">Follow the numbered main path. Shapes distinguish documents, analysis, decisions and human review. Read the full procedure below or zoom for details.</p>
  <div class="workflow-canvas" tabindex="0" aria-label="Complete workflow. Zoom to explore details." data-workflow-canvas>
    <img class="workflow-art" data-workflow-image src="{src}" width="{width}" height="{height}" fetchpriority="high" alt="{alt}">
  </div>
  <p class="resource-links small">{resources}<a href="{src}" download>Download the scalable diagram (SVG)</a></p>
  <details class="workflow-text"><summary>Read the workflow as text</summary><ol class="numbered">{steps}</ol>{note}</details>
</section>'''.format(title=e(title), summary=e(diagram['summary']), src=e(diagram['src'], quote=True), width=int(diagram['width']), height=int(diagram['height']), alt=e(diagram['alt'], quote=True), resources=resources, steps=steps, note=note)

def render_guide(agent, details):
    if agent["id"] == "performance-reviews" and details.get("setupGuide"):
        from performance_guide import render_guide as annual_render_guide
        return annual_render_guide(agent, details)
    guide=details.get('setupGuide')
    if not guide:return ''
    platforms=''.join('<details><summary>'+e(x['name'])+'</summary><ol class="numbered">'+''.join('<li>'+e(y)+'</li>' for y in x['steps'])+'</ol></details>' for x in guide['platforms'])
    sources=''.join('<li><a href="'+e(x['url'],quote=True)+'">'+e(x['title'])+'</a></li>' for x in guide['sources'])
    return '''
<section class="inbox-guide" aria-labelledby="start-agent-h">
  <h2 id="start-agent-h">Set up Inbox 0 with your AI</h2>
  <p>Download and unzip the pilot package. Start a dedicated workspace in the AI app you use. Add START.md and the package resources, then paste this instruction. The setup reuses current information and asks only for missing decisions.</p>
  <div class="launch"><pre id="inbox-launch">{launch}</pre><button type="button" class="button button--quiet" data-copy="#inbox-launch">Copy setup instruction</button><span class="copy-status small muted" role="status" aria-live="polite"></span></div>
  <h3>One manual, all four parts</h3>
  <p>The English slide manual brings together requirements, the original 84-point checklist, operating instructions and workflow diagrams, with a new appendix for continuity, controls and acceptance.</p>
  <p class="resource-links"><a class="button button--quiet" href="/assets/packages/inbox-zero/Inbox-0.pdf" download>Download slide manual (PDF)</a> <a href="/assets/packages/inbox-zero/Inbox-0.pptx" download>Editable PowerPoint</a></p>
  <p><a href="#workflow-map-title">Explore the full workflow above</a> to see the action routes, human decisions and recovery process.</p>
  <h3>Persistent memory you can recover</h3>
  <p>Create a private Inbox-0 folder in a location the execution environment can actually read and update. Keep configuration in config.json, approved knowledge in knowledge/, open cases in state/state.json and execution records in runs/. Never overwrite existing files during setup. If your AI cannot write and recover that state, use the manual import/export mode.</p>
  <h3>Load the five skills</h3>
  <p>The ZIP contains classification, commitments, replies, review and continuity skills. Install their SKILL.md folders through your app’s supported mechanism when available. Otherwise load them as explicit procedures. Saving files alone does not prove that native skills are installed.</p>
  <h3>Choose your platform</h3>
  <p class="small muted">Setup routes checked against provider documentation on 8 December 2026. Package compatibility with each platform still needs a real execution test.</p>
  {platforms}
  <h3>Schedule after the manual run works</h3>
  <p>Agree your time zone, working days and review times. Two daily batches and a weekly review are starting options. The package includes complete recurring prompts. Create the task in the provider’s scheduler only after a new session can recover and update the state. Record its real ID, schedule and next run, then check a later execution in the destination. A reminder is not proof that the workflow ran.</p>
  <h3>Prove continuity before routine use</h3>
  <p>Run the applicable C01-C09 tests in validation/continuity-test.md. Close setup and recover pending work in a fresh execution, repeat a processed input and test failure recovery. Complete templates/installation-record.md privately. Scheduled mode also requires a later scheduled run and a stop/restart check.</p>
  <h3>Check control and correction rules</h3>
  <p>Use runtime-controls.md to record the permissions and limits your actual runtime enforces. Keep affected work supervised where necessary controls are unavailable. Record corrections as proposals in templates/feedback.json. Confirm stable preferences and test versioned procedure changes before adopting them.</p>
  <h3>Measure whether the workflow helps</h3>
  <p>Agree representative baseline work, targets and quality limits before the pilot. Use measurement.md and templates/pilot-log.csv to record all human work, review, corrections and upkeep, with an explicit allocation of setup. The helper retains negative results and leaves missing comparisons unknown. The process owner decides whether routine use is worthwhile.</p>
  <h3>What has been checked</h3>
  <p>Ten deterministic state checks cover pending items, duplicate processing, incomplete coverage, stale revisions, account separation, false closures, receipts, atomic saving and concurrency. The package also provides seventeen fictional cases and expected behaviour for testing the AI. Additional component checks exercise fresh-process state recovery and measurement calculations. These checks do not validate a language model, a live mailbox connection or a recurring execution. Installation and use remain pending.</p>
  <h3>Method and sources</h3>
  <p>The design draws on Merlin Mann’s action-based email processing and David Allen’s next-action approach. Batching is configurable: research on email frequency and stress has mixed results. We make no measured time-saving claim for this package.</p>
  <ul class="plain-list">{sources}</ul>
</section>'''.format(launch=e(guide['launch']),platforms=platforms,sources=sources)
