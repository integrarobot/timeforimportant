# 03 Operation

Use the skill to inspect authorised originals, extract the inventory and prepare the report with source locators. The included inventory is wholly fictional: its source files are included as fictional examples. The helper does not read them; actual document interpretation requires the agent and a human check. The helper accepts a verified structured inventory, not PDFs, spreadsheets or an audit archive. A human must verify classifications and extraction against actual documents.

## Optional Python helper
Python3.10+ standard library only. Run from this package:

```
python3 scripts/roll_forward.py examples/inventory.json --out /PRIVATE/NEW/workspace.json
python3 scripts/roll_forward.py /PRIVATE/current-inventory.json --previous /PRIVATE/workspace.json --out /PRIVATE/NEW/workspace-v2.json
python3 scripts/roll_forward.py /PRIVATE/workspace-v2.json --resume
```

Replace paths with authorised private locations; the parent directory must already exist and the output path must be new. For a demo, use disposable temporary paths. Do not write real client data inside this public package. `--resume` validates and displays existing open work without writing. Save-new uses exclusive creation, flush and exact read-back; inspect any interrupted partial file and preserve the preceding safe revision. Do not retry by overwriting. No background service or file-copy operation exists.

Input fields are exactly those in examples/inventory.json. `period` is the prior reporting-period identifier, matching engagement.prior_period; dates and fiscal-year meanings are supplied by the firm. `read` is the user’s recorded coverage assertion, not independent evidence. `confirmed-by-user` acceptance is likewise not authenticated. Unknown classification or incomplete coverage holds the item. Missing changes means unknown. Every disposition remains proposed, every row requires auditor review, ready_for_use is always false, and all prior issues remain open. No automatic exclusion removes earlier records; provide a complete inventory on each update and document exclusion proposals as human notes.

The shared state uses schema tfi.audit-workspace/1, engagement identity, revision and modules.roll-forward. Future modules are preserved as inert data; no other agent or application is implemented. Human notes carry source version, evidence, and unverified/needs-review status; no helper field authenticates approval. Changed inputs invalidate all human notes for review. The register plus the handoff template form the planning handoff; the helper does not generate a final approved file.

Install and exercise the actual host using templates/installation-record.md and validation/continuity-test.md. Test no new input, replay, interrupted save, corrupt/unavailable state, source changes and stop. Owner acceptance, independent model evaluation and representative firm use remain pending. Follow acceptance.md, development-gates.md and procedure-1.1.md. Maintain proposed corrections with evidence, owner decision, versions, regression and rollback. Stopping means stopping active host work and future manual invocations; no triggers are installed here.
