"""Per-agent setup guide. Authored content is escaped before rendering."""
from html import escape as e

def render_feature(agent, details):
    if agent["id"] == "performance-reviews":
        from performance_guide import render_feature as annual_render_feature
        return annual_render_feature(agent, details)
    if not details.get('setupGuide'):return ''
    return '''
<section class="workflow-feature" aria-labelledby="workflow-map-title" data-workflow-feature>
  <div class="workflow-feature-heading">
    <div><p class="eyebrow">The complete workflow</p><h2 id="workflow-map-title">See how Inbox 0 works</h2></div>
    <p>From your email to a reviewed reply, with every unfinished action kept for the next run.</p>
  </div>
  <div class="workflow-controls" aria-label="Diagram controls">
    <button type="button" class="button button--quiet" data-workflow-zoom="in" aria-label="Zoom in on the workflow">Zoom in</button>
    <button type="button" class="button button--quiet" data-workflow-zoom="out" aria-label="Zoom out of the workflow">Zoom out</button>
    <button type="button" class="button button--quiet" data-workflow-zoom="fit">Fit diagram</button>
    <button type="button" class="button button--quiet" data-workflow-fullscreen>Full screen</button>
    <a href="/assets/packages/inbox-zero/Inbox-0-workflow.svg" target="_blank" rel="noopener">Open full size</a>
  </div>
  <p class="workflow-hint small muted">Explore the map at full width. On a small screen, swipe to read each stage or use Fit diagram for an overview.</p>
  <div class="workflow-canvas" tabindex="0" aria-label="Detailed workflow. Scroll to explore the diagram." data-workflow-canvas>
    <img class="workflow-art" data-workflow-image src="/assets/packages/inbox-zero/Inbox-0-workflow.svg" width="1600" height="1460" fetchpriority="high" alt="Inbox 0 workflow: start a review; recover rules, permissions and open actions; read incoming and sent threads; choose reply, plan, delegate, wait, reference or discard proposal; prepare sourced drafts; obtain human review; the person sends; save and verify state. Missing access or a failed save stops dependent work. Opportunities and unresolved commitments remain visible between runs.">
  </div>
  <p class="resource-links small"><a href="/assets/packages/inbox-zero/Inbox-0-workflow.pdf" download>Download the workflow (PDF)</a><a href="/assets/packages/inbox-zero/Inbox-0-workflow.svg" download>Download the scalable diagram (SVG)</a></p>
  <details class="workflow-text"><summary>Read the workflow as text</summary>
    <ol class="numbered"><li><strong>Start:</strong> your request or a verified scheduled task, using the authorised account and scope.</li><li><strong>Recover:</strong> response rules, tone, permissions, open commitments and the last safe checkpoint.</li><li><strong>Read:</strong> current incoming and sent threads, read messages and archived material within scope. Declare inaccessible attachments and partial coverage.</li><li><strong>Decide:</strong> split each request and choose reply, plan, delegate, wait, reference or a discard proposal. An opportunity is an additional signal with a next action.</li><li><strong>Prepare and review:</strong> give the person sourced priorities and drafts, with recipients and missing facts. Correct the draft or keep the case pending if it is not ready.</li><li><strong>Reply:</strong> the person decides and sends. Check the actual outcome; a response can leave a promised delivery or meeting open.</li><li><strong>Save and verify:</strong> preserve owners, next actions, review dates and receipts. Advance the cursor only through fully persisted coverage. Recover open work in the next run.</li></ol>
    <p>If access or saving fails, declare the limit and keep the last safe state. Never treat a draft, read flag or archive as evidence of resolution.</p>
  </details>
</section>'''

def render_guide(agent, details):
    if agent["id"] == "performance-reviews":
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
  <p>The English slide manual brings together requirements, the full 84-point checklist, operating instructions and the workflow diagrams.</p>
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
  <h3>What has been checked</h3>
  <p>Ten deterministic state checks cover pending items, duplicate processing, incomplete coverage, stale revisions, account separation, false closures, receipts, atomic saving and concurrency. The package also provides twelve fictional cases and expected behaviour for testing the AI. These checks do not validate a language model, a live mailbox connection or a recurring execution.</p>
  <h3>Method and sources</h3>
  <p>The design draws on Merlin Mann’s action-based email processing and David Allen’s next-action approach. Batching is configurable: research on email frequency and stress has mixed results. We make no measured time-saving claim for this package.</p>
  <ul class="plain-list">{sources}</ul>
</section>'''.format(launch=e(guide['launch']),platforms=platforms,sources=sources)
