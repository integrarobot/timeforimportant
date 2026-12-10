"""Annual review package guide. Original content CC BY 4.0, code MIT."""
from html import escape as e
BASE='/assets/packages/performance-reviews/'
def render_feature(agent,details):
    d=details['workflowDiagram'];steps=''.join('<li>'+e(x)+'</li>' for x in d['textSteps'])
    return '''<section class="workflow-feature" aria-labelledby="workflow-map-title" data-workflow-feature>
<div class="workflow-feature-heading"><div><p class="eyebrow">The complete workflow</p><h2 id="workflow-map-title">See how Performance Reviews works</h2></div><p>{summary}</p></div>
<div class="workflow-controls" aria-label="Diagram controls"><button type="button" class="button button--quiet" data-workflow-zoom="in" aria-label="Zoom in on the workflow">Zoom in</button><button type="button" class="button button--quiet" data-workflow-zoom="out" aria-label="Zoom out of the workflow">Zoom out</button><button type="button" class="button button--quiet" data-workflow-zoom="fit">Fit diagram</button><button type="button" class="button button--quiet" data-workflow-fullscreen>Full screen</button><a href="{src}" target="_blank" rel="noopener">Open full size</a></div>
<p class="workflow-hint small muted">The map uses the full available width. Use zoom for details, or Fit diagram to restore the complete view.</p>
<div class="workflow-canvas" tabindex="0" aria-label="Annual performance review workflow. Zoom to explore details." data-workflow-canvas><img class="workflow-art" data-workflow-image src="{src}" width="1600" height="2140" fetchpriority="high" alt="{alt}"></div>
<p class="resource-links small"><a href="{base}Performance-Reviews-workflow.pdf" download>Download the workflow (PDF)</a><a href="{src}" download>Download the scalable diagram (SVG)</a></p>
<details class="workflow-text"><summary>Read the workflow as text</summary><ol class="numbered">{steps}</ol><p>Keep source gaps and disagreements visible. A changed source invalidates review of a materially changed draft. If saving fails, retain the previous valid revision and use manual export.</p></details></section>'''.format(summary=e(d['summary']),src=e(d['src'],quote=True),alt=e(d['alt'],quote=True),base=BASE,steps=steps)
def render_guide(agent,details):
    guide=details['setupGuide'];sources=''.join('<li><a href="'+e(s['url'],quote=True)+'">'+e(s['title'])+'</a></li>' for s in guide['sources'])
    return '''<section class="inbox-guide" aria-labelledby="start-agent-h">
<h2 id="start-agent-h">Set up your annual performance review with your AI</h2>
<p>Download and unzip the package. Start a dedicated private workspace in the AI app you use, add START.md and the supporting files, then paste this instruction. The AI reuses current company information and asks only for material gaps.</p>
<div class="launch"><pre id="performance-launch">{launch}</pre><button type="button" class="button button--quiet" data-copy="#performance-launch">Copy setup instruction</button><span class="copy-status small muted" role="status" aria-live="polite"></span></div>
<h3>One annual process, your company criteria</h3>
<p>Confirm the review period, evidence cutoff, employee identity, role changes and the criteria that applied during the year. The agent assembles observations with document references and questions. The manager makes every assessment, and the employee has an opportunity to explain, correct facts and disagree.</p>
<h3>One manual, all four parts</h3>
<p>The illustrated guide explains the review process. Editable templates help you prepare the review brief, meeting and development plan.</p>
<p class="resource-links"><a class="button button--quiet" href="{base}Performance-Reviews.pdf" download>Download slide manual (PDF)</a><a href="{base}Performance-Reviews.pptx" download>Editable PowerPoint</a></p>
<h3>Save your review privately</h3>
<p>Keep each employee’s annual review in a private folder approved by your company. Save a copy after each session and check that you can reopen unfinished work next time. If your AI cannot save files, download the record yourself.</p>
<h3>Use the included task guides</h3>
<p>Intake confirms scope. Evidence assembles the annual record. Fairness checks gaps, conflicting accounts and context. Conversation prepares the meeting and records explicit human agreements. Continuity preserves revisions and open actions. Install their SKILL.md folders through your app’s actual supported mechanism, or load them as procedures. </p>
<h3>Choose your platform</h3>
<details><summary>ChatGPT</summary><p>Use a dedicated workspace able to read the package and authorised evidence. Check actual file writing and private recovery. Use manual exports when those capabilities are unavailable. Download a backup so unfinished reviews are available in your next conversation.</p></details>
<details><summary>Claude</summary><p>Load the instructions and procedures in a dedicated project or file-capable environment. Follow the setup steps supported by your account. Check that you can read the documents, save privately and reopen unfinished work.</p></details>
<details><summary>Gemini or another AI</summary><p>Load the procedures using features available in the actual account and plan. Use supplied records and manual exports when native skills, persistent storage or scheduling are unavailable. Check which features your account provides.</p></details>
<h3>Follow through after the conversation</h3>
<p>Keep proposed actions separate from explicit agreements. Record an observable outcome, owner, employer support, due date and decision source. Completion needs current evidence. Carry open actions into the next annual case by reference, and keep earlier assessments in their original cycle.</p>
<h3>Optional scheduling after the manual run works</h3>
<p>Annual preparation and action checks are optional. Agree dates, time zone and the private destination. Set up the schedule in your AI app and check that it can reopen the saved review. A reminder alone will not prepare the review for you.</p>
<h3>Method and sources</h3>
<p>The method uses agreed role criteria, specific evidence, the employee’s account and explicit development actions. Acas and CIPD provide general management references. Acas guidance is UK-specific and does not establish legal requirements for another country.</p><ul class="plain-list">{sources}</ul></section>'''.format(launch=e(guide['launch']),base=BASE,sources=sources)
