# Public Tender Readiness 0.1.0

Supervised agent procedure plus a static, embedded-fixture application. Start at [the existing tender card](https://timeforimportant.com/agents/tender-pack-checklist/) and choose **Try a sample tender**. The catalogue entry remains in development with no distributable package. Public sample availability is separate from Claude/ChatGPT installation and real use.

The application answers: **What must we prepare for this lot, and what changed?** It does not answer whether a bidder is legally compliant or should submit. The case is wholly fictional, Spain/Asturias-like and historically closed. There is no imported tender data, real buyer, company, employee or portal connection.

## Deliverables

- Agent procedure: `skills/public-tender-readiness/SKILL.md`, with distinct activity icon and first-use Time for Important credit. Both host packaging descriptions are source drafts; no account upload/installation/directory/Explore claim.
- Public sample: `src/assets/apps/tender-readiness/`. No backend or external data import, upload, accounts, sending, signature, submission, live search or monitoring. CSP blocks application connections; all fixtures are embedded.
- Four documentary blocks: `requirements.md`, `checklist.csv`, `operating-instructions.md`, and `workflow.md`. The original 84 + 16 checklist quotations/IDs are retained, with evidence left pending rather than inherited from another agent.
- Standard 1.0 / procedure 1.1: `acceptance.md`, `runtime-controls.md`, `validation.json`, continuity protocol, installation/feedback/pilot templates and `tests/RESULTS.md`.

## Intended workflow

Confirm buyer regime and bidder separately → inspect versioned synthetic sources → select lots → match supplied structured evidence → human row review → compare an amendment → reopen only changed rows → save/reopen and export matrix/audit → separate reviewer disposition.

Manual extraction and review remain human work. Automatic comparison only checks structured fixture statuses, lot scope, source changes and current review tokens. No PDF text extraction, legal interpretation, signature verification or financial threshold rules are implemented.

## Coverage and rollout

Only the Spain-like embedded procedure is implemented. Country, territory/regime and buyer portal have no selected default; unsupported/unknown values block conclusions. England is the next candidate, Scotland is separate, and neither is available. TED is a discovery source, not a local rule pack. See `jurisdiction-plan.md` for the six other concepts' planning fields; no parallel product is built.

## Local verification and rollback

Run `node --test tests/tender-readiness.test.mjs`, then the repository's `npm test` and current CI suites. Build with `python3 tools/build.py`. Serve the built `dist/` with `python3 tools/serve.py`. Use the real tender-card CTA, not a developer-only route.

The browser saves only a built-in sample checkpoint under a versioned key. Save/readback errors and concurrent writes stop. Reviewer identities are manual labels, not authenticated roles. Export a checkpoint before changing versions. No migration to a new schema is implicit. Roll back by reverting this PR through the same GitHub/Cloudflare lane; existing released ZIPs remain byte-for-byte unchanged. Stopping means no further button actions; there are no triggers or queued work. Browser sample state can be cleared through browser site settings after retaining any wanted export.
