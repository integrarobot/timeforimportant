# Runtime controls — supervised manual mode only

| Control | Actual status and boundary |
| --- | --- |
| Identity / access | Host permissions apply. This skill grants none. Confirm the account, attachments and one private business workspace manually. |
| Human review | Manual. Named reviewer and decision-source fields are evidence assertions, not authentication. Never let the model create its own human approval. |
| External actions | No network, email, scheduler or connector is bundled. The helper has no network operations or shell subprocess calls. Other tools of the host are governed by its controls; this prompt cannot deny them. Keep work supervised. |
| State writes | Helper enforces an exclusive lock, 3 MB input-state bound and atomic replacement. Existing corrupt/missing state stops dependent mutations. Keep the prior safe file and inspect a leftover lock; no automatic lock removal. Browser storage is separate and personal. |
| Volume | Shared engine caps 100 documents and 100,000 characters/document. Helper accepts at most 100,000 characters in a supplied text extract and a 3 MB request file. These do not cap host/model costs. |
| Spend and retries | No runtime-enforced model spending cap. User invokes each manual batch and reviews cost. No background retries or schedules. |
| Stop / resume | Cancel the current host task; do not invoke another batch. No triggers are created. Retain open state and verify it before an explicit resume. |
| Retention | Owner-managed originals and private state. No autonomous deletion. Exported JSON includes extracted case text; keep it private. |

Record the actual host's controls in `templates/installation-record.md`. A successful plugin upload is not a C01–C09 pass or evidence of routine operational readiness.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
