# Public repository instructions

This repository contains public Time for Important content and website source. GitHub is the master for public source and package versions; Cloudflare publishes the generated site.

- Keep factual availability accurate. A concept is not a completed or validated agent.
- Publish each completed Time for Important package here without charging for its files. Follow CONTRIBUTING.md and preserve version history.
- Keep public templates separate from private user data, local memory, credentials and client-specific configurations.
- Build with `python3 tools/build.py`. Run `python3 -m unittest discover -s tests -v` after changing package metadata, the generator or publication configuration.
- Never claim compatibility, saved time, successful publication or a live domain without evidence from the owning source.
- Keep the Time for Important corporate mark in src/assets/brand/. By Javier's 10 December correction, use a distinct website activity illustration for every plugin and its skills; the watch remains the corporate mark for apps/brand surfaces. Configure both plugin and skill icons, include the assets, and verify the rendered host page; a manifest path alone is insufficient. Preserve visible catalogue artwork when updating account plugins.
- All new product interfaces, agent instructions, documentation, reports and listing copy must be in English. Preserve source quotations in their original language when needed.
- For each newly developed idea, deliver both the supervised agent plugin and its companion application. Upload the agent to the authorised Claude and ChatGPT accounts through their supported mechanisms. Publish the application as a Claude artifact and seek Explore inclusion where available. Record account upload, installation, public-directory publication and Explore inclusion separately; a public link does not establish a gallery listing.
- Deploy with the configuration in DEPLOYMENT.md; do not introduce a paid service unless it has been authorised.
- Follow BRANDING.md: visibly credit Time for Important and link https://timeforimportant.com in every new plugin's listing, first use and packaged attribution. Deliver equivalent Claude and ChatGPT editions and verify each host separately. A personal creator name never replaces the project credit.
- Publish original agent content and guides under CC BY 4.0 and original code under MIT, as authorised by the owner. Include the relevant licences in downloadable bundles and preserve third-party licences.


## Required workflow graphic for every agent

Exception requested by Javier on 9 December 2026: new directory proposals marked `listingOnly` contain only their name, description, development status and icon. Do not design packages or workflows for those listings yet. This exception applies only while a listing remains in development without a package; existing agent pages retain their workflow diagrams.

Every agent page must show an accessible, zoomable diagram of its own functioning, using the shared workflow viewer (clickable diagram and full-size link, SVG download and equivalent text). Javier’s 11 December 2026 correction removes the zoom, fit and full-screen buttons; the diagram opens its SVG in a new tab with a pointer cursor. This is a product requirement from Javier, 8 December 2026.

Concepts in development receive an intended-workflow diagram generated from their actual inputs, steps, outputs and human-review rules. Keep the development label; a diagram does not establish operational readiness. Do not copy another agent's diagram or invent tools and autonomous actions.

Available packages require an explicitly reviewed `workflowDiagram` in `content/agent-details.json` and a matching original SVG in `src/assets/packages/<agent-id>/`. Illustrate branching, exceptions, human authority and continuity where they affect the real process. Include the diagram in the downloadable package and offer PDF where supplied. Attribute any embedded font under its own licence.

Build validation rejects missing workflow content, missing reviewed graphics for available agents and unresolved diagram assets. Inspect the page and graphic at desktop and mobile widths, and check the full-size links and keyboard access. A `setupGuide` is not a prerequisite for showing a workflow diagram.

## Required standard for future agents
Follow [AGENT-STANDARD.md](AGENT-STANDARD.md), version 1.0, adopted by Javier on 9 December 2026. Apply it to Inbox 0 and every new package or release. Start from standards/agent-v1/. Declare a bounded result, enforceable runtime controls, a restart/replay protocol, correction review and complete-work pilot metrics. Separate package availability, verified installation and validated use. No stage can be promoted by passing file tests alone. Preserve the existing four-part manual and workflow graphic requirements and the listingOnly exception. Keep completed private installation records out of the public repository.

## Write for the person using the agent

By Javier’s explicit correction of 10 December 2026, write website copy for a nontechnical client who wants to use a ready-made agent. Explain the job, what to provide, how to start, what the client receives and what they must review. Prefer concrete actions and familiar language. Explain unavoidable technical terms at first use. Describe saving and reopening progress instead of checkpoints or state recovery. Keep implementation details in technical documentation. Apply this review to diagrams, application descriptions and start messages too. State availability and testing limits plainly; planned behaviour is not a proven capability.


## Customer-facing language

Keep release bookkeeping, test counts, assurance scoreboards, internal evaluation plans and reproduction workflows out of customer pages and applications. Preserve them in agent instructions, including standards/agent-v1/internal-quality-instructions.md. Explain inputs, outputs, saving/reopening, actual availability and the review a customer needs to perform in plain English. Preserve privacy, applicable scope and professional-decision boundaries where they affect the user. Removing internal copy never promotes validation or expands agent authority.

## Inbox 0: agent only
By Javier’s explicit instruction of 10 December 2026, Inbox 0 has no companion application. Preserve its agent and documentation. Do not generate or publish an Inbox 0 application or add application links to its catalogue entry. This specific exception overrides the general two-piece delivery rule for Inbox 0.

## Audit Firms: one combined shared application
By Javier’s explicit instruction of11 December2026, build the Audit Firms agents first. Do not create a separate companion application/artifact per task. The single combined audit artifact is deferred until all agents are ready. Keep a portable engagement/module handoff and private save/reopen instructions in each agent. This exception does not remove documentation, workflow graphics, package checks or separate platform/use assurance.

By Javier's subsequent explicit request of11 December2026, the combined application is now implemented as Audit Workspace0.1.0: https://claude.ai/artifact/HYqT9sTcJsugZiykGFgJoq . The earlier deferral is historical. Keep one shared companion across all eleven Audit Firms entries, never separate per-task applications. tfi.audit-case/1 preserves original tfi.audit-workspace/1 agent modules unchanged; new work remains a separate supplement until reviewed safe merge through original tools. Transaction review shares the container, not audit authority. Existing released ZIPs remain immutable and do not gain installation/use assurance from the application.
