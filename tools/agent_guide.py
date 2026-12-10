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
        note += '<h3>Checks and saving your progress</h3><ul>' + ''.join('<li>' + e(rule) + '</li>' for rule in diagram['detailNotes']) + '</ul>'
    return '''
<section class="workflow-feature" aria-labelledby="workflow-map-title" data-workflow-feature>
  <div class="workflow-feature-heading">
    <div><p class="eyebrow">The steps at a glance</p><h2 id="workflow-map-title">{title}</h2></div>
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
  <p class="resource-links small">{resources}<a href="{src}" download>Download diagram (SVG)</a></p>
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
  <h3>Save your progress privately</h3>
  <p>Keep your preferences, open email items and reply decisions in a private folder. Ask the agent to help you save them. If your AI app cannot save files, download the record yourself. Open it in a new conversation and check that waiting items are still there.</p>
  <h3>Follow the setup for your AI app</h3>
  <p>The package includes five task guides: sorting email, tracking commitments, preparing replies, reviewing results and saving progress. Use your app’s supported plugin setup where available, or add the files as instructions.</p>
  {platforms}
  <h3>Start with a manual check</h3>
  <p>Use a few fictional conversations first, then a small set of email you are authorised to share. Check the priorities, deadlines, recipients and drafts. You send replies. The agent should tell you what it could not read or save.</p>
  <h3>Check before using it regularly</h3>
  <p>Reopen saved work in a new conversation. Check that unfinished items remain and that reading the same email twice does not create duplicate tasks. Review any corrections before making them part of your instructions.</p>
  <h3>Set up automatic checks only after this works</h3>
  <p>Scheduled checks depend on your AI app and email access. Agree the dates and time zone, set up a supported schedule, and check that a later run actually updates your saved work. A reminder alone does not run the agent.</p>
  <h3>Decide whether it helps</h3>
  <p>Compare the time spent doing the same task yourself with the time spent preparing files, reviewing drafts and correcting the agent. Include setup and upkeep. We have not established a time saving for this package.</p>
  <h3>What has been checked</h3>
  <p>The package includes software checks and fictional email examples. These do not prove that it works with your mailbox or can run unattended. Test your own setup before relying on it.</p>
  <h3>Method and sources</h3>
  <p>The design draws on Merlin Mann’s action-based email processing and David Allen’s next-action approach. Batching is configurable: research on email frequency and stress has mixed results. We make no measured time-saving claim for this package.</p>
  <ul class="plain-list">{sources}</ul>
</section>'''.format(launch=e(guide['launch']),platforms=platforms,sources=sources)
