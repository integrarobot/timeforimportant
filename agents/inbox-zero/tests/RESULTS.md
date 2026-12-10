# Inbox 0 0.3.0 check record
Date: 9 December 2026. Scope: deterministic components and public release materials only.

## Performed
- The existing state helper passed ten fixed checks: partial cursor, replay, quiet pending work, stale revision, false closure rejection, account isolation, unread-only coverage rejection, missing receipt, atomic write/readback and concurrent-writer exclusion.
- Seven shipped component cases passed. The continuity case starts separate Python processes, recovers an unresolved item, replays a verified operation without duplication, keeps quiet pending work, rejects stale revision and an occupied writer lock without altering the checkpoint, and rejects corrupt or missing state. It models interruption before replacement with a disposable lock; it is not a crash-consistency or live connector test.
- Measurement cases check all human time and setup allocation, workload mix, negative savings, unmatched strata, zero accepted results, critical incidents and invalid/duplicate inputs.
- Five website evidence-gate cases check required protocols, exact legacy versions and evidence requirements before a verification claim.
- The 63-slide English manual was updated with six operational-evidence slides using the existing visual design. The four original method sections and 84 checklist criteria remain intact. Presentation package and layout checks run separately from these component tests.

## Pending
- Seventeen fictional AI scenarios and their expected behaviour are supplied. No language model results are recorded for them in this release.
- C01-C09 in an actual user installation, real email and state connectors, provider/model compatibility, effective external tool permissions, later scheduled execution and stop/resume.
- A representative baseline and owner-reviewed pilot measuring full human effort, quality and service costs.

These checks cannot establish verified installation, validated use, saved time or future safety. Public installation and use stages remain pending. Keep raw installation and pilot evidence private. Record release build, download checksum and deployment receipts in version control or the release record without inserting user data into this template.


## Workflow record1.0 release
The added personal record is separate from this domain engine and does not authenticate review or promote installation/use. See repository tests/workflow-record.test.mjs and PORTFOLIO-IMPROVEMENTS.md for independently observed current release checks and limits. Actual firm first/repeated use, matched work comparison and reserved domain acceptance remain pending.
