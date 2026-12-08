# Private continuity layout

Create Performance-Reviews in the approved private location. Keep config.json, knowledge/ and setup-progress.json separate from cases/ and runs/. The public package contains templates and fictional samples only.

Use cases/<opaque ID>/case.v001.json, evidence-manifest.v001.csv, review.v001.md and action-plan.v001.md. A small current.json points to the latest VALID revision, company, employee, cycle and unresolved actions. Keep original evidence in approved sources where references suffice. Store the minimum personal data needed.

Before saving, verify the expected current revision and use one writer. Create a new filename with exclusive creation, validate it, read it back and only then advance the pointer. Keep the prior valid revision under the company's retention rules. If interrupted before advancing, recover the last valid pointer and inspect the orphan revision rather than silently discarding it. If the environment cannot perform these steps safely, use manual import/export or an approved transactional store.

A case record carries company and employee IDs, role segments, review period, cutoff, criteria version, evidence, proposed/actual human decisions, employee account, report version and pending actions. An annual rollover creates a new case and references still-open actions. It never copies last year's verdict as current evidence. Updating instructions is a separate reviewed change, not automatic learning from one correction.

Each run receipt records timestamp/time zone, scope, source versions, files read/written, case revision, result, partiality and next action. Do not put employee narratives in broad notifications. Retention and deletion cover copies, exports, logs and backups. Test a new-session recovery before claiming persistence.
