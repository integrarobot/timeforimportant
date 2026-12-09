# Publishing a package

Keep concepts marked `in-development` until a real, reviewed bundle exists. Do not add a compatibility claim merely because a provider is named in the instructions.

1. Create a versioned ZIP in `content/packages/<agent-id>/` containing `START.md`, the requirements, checklist, operating instructions, diagram, skills and a setup guide. Include the PDF slide document and editable presentation where available.
2. Add the package metadata to the matching agent in `content/catalog.json`: `file`, `version`, `startFile`, `includedFiles`, `requiredTools`, and `launchInstruction`. The `file` path is relative to `content/`. The launch instruction must refer to the declared start file.
3. Set `status` to `available` only after the actual files and instructions have been reviewed. Record tested compatibility with dates and the limits observed. Untested providers remain unverified.
4. Include the applicable CC BY 4.0 and MIT licence notices and attribution in each bundle. Use synthetic examples in public packages. Keep client records, private mailbox data, tokens, local memory and personal configuration outside the repository and outside downloadable ZIPs.
5. Run `python3 -m unittest discover -s tests -v` and `python3 tools/build.py`. Inspect the relevant generated page and download. The generator verifies declared ZIP members and produces a SHA-256 checksum; these checks do not prove the agent works in a user's environment.
6. Commit the public source and bundle. Use a new filename and version for subsequent releases. If a GitHub Release is added, link the exact matching bundle and version.

Free package access does not imply free execution. Explain required AI subscriptions or external tools on the package page. Use GitHub for public reusable materials and version control, Cloudflare for the published site, and the user's authorised tools for execution.


## Required workflow graphic for every agent

Every agent page must show an accessible, zoomable diagram of its own functioning, using the shared workflow viewer (zoom, fit, full screen, full-size view, SVG download and equivalent text). This is a product requirement from Javier, 8 December 2026.

Concepts in development receive an intended-workflow diagram generated from their actual inputs, steps, outputs and human-review rules. Keep the development label; a diagram does not establish operational readiness. Do not copy another agent's diagram or invent tools and autonomous actions.

Available packages require an explicitly reviewed `workflowDiagram` in `content/agent-details.json` and a matching original SVG in `src/assets/packages/<agent-id>/`. Illustrate branching, exceptions, human authority and continuity where they affect the real process. Include the diagram in the downloadable package and offer PDF where supplied. Attribute any embedded font under its own licence.

Build validation rejects missing workflow content, missing reviewed graphics for available agents and unresolved diagram assets. Inspect the page and graphic at desktop and mobile widths, and exercise the shared controls. A `setupGuide` is not a prerequisite for showing a workflow diagram.

## Workflow visual language

Use the site's warm paper (`#f3f1ec`) and dark text (`#191914`). Keep the shared role palette in `tools/workflow_diagrams.py`: context blue, incoming data teal, analysis lavender, outputs sage, human decisions sand, continuity grey and exceptions peach. The same role keeps its colour across diagrams. Label every component; colour supplements its wording and shape. Keep connectors neutral.

The default viewer shows the complete diagram without internal scrolling, including on mobile and in full screen. Zoom may introduce scrolling; Fit diagram restores the whole map. Prefer compact landscape compositions with smaller boxes and type where legibility permits. Preserve every decision, exception and continuity route. Web SVG/PDF downloads must match each other. Previously published versioned ZIPs remain immutable; a changed package requires a new release.

The workflow section fills the viewport width, with height derived from the artwork ratio. Complex reviewed workflows use a landscape grid (five columns and three rows) so text remains readable across the screen. Validate the painted diagram width and text inside each card; checking only the outer image element is insufficient. Verify the complete map in the normal page view as well as full screen.

## Agent standard 1.0 release gate
Apply AGENT-STANDARD.md to every new package or release. Use standards/agent-v1/ as source templates and adapt the continuity tests, metrics and runtime controls to the process. Include validation.json and declare package.standardVersion = "1.0" and package.assuranceFile = "validation.json". The build validates the public evidence record and required files, and displays the three separate evidence stages on the package page. Historical version exceptions are exact releases only.

Keep installation and use pending until scoped, dated, reviewed evidence supports them. Run actual model regression scenarios after changing procedures, and keep measured results separate from expected behaviour. Never publish completed private forms. New corrections start as proposals, require the relevant owner decision and regression evidence, and retain a rollback path. Update the manual, package, diagram when its flow changes, checksum and site together. Old versioned ZIPs remain byte-for-byte unchanged.
