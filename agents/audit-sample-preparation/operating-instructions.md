# 03 Operating instructions

Confirm identity, current purpose, authorised sources, responsible human reviewer, explicit as-of date/timezone and private storage. Reopen the last safe handoff; reject wrong-client/period/transaction material and do not infer missing permissions.

Obtain the auditor-approved test objective, assertion, population definition, sampling unit, period, selection method, sample size or full-selection rule and precision criteria where applicable. Do not choose these professional judgements. If absent, prepare a question list and stop selection.

Read the authorised population and independent reconciliation source. Record export query/filters, date, entity, row count, unique item IDs, amount units and currencies. Expose unread rows or omitted fields. No silent truncation, deduplication or exclusion.

Reconcile counts and exact decimal totals within each supplied currency/unit. Report duplicates, blanks, credits, zero values and out-of-period items separately. Do not net currencies, round away discrepancies or treat a matching total as proof of population completeness.

Prepare a selection sheet only against the explicit auditor-approved rule. Preserve original item IDs and source row references; record stratification, seed/algorithm/order when the approved method needs them. If tools cannot reproduce the required method, stop and request a suitable approved tool; never substitute convenience selection or claim statistical representativeness.

Maintain previously selected items. Changed populations, exclusions or replacements need auditor decision with before/after record and reason. Missing evidence on a selected item remains a test exception, not permission to replace it.

Deliver population reconciliation, proposed selection records and evidence-request checklist for human review. No audit testing, statistical projection, materiality judgement or sample approval is performed by this procedure. Label unexecuted selection and unverified reconciliation explicitly.

Save a new private revision without overwriting the last safe copy. Read back the saved file and report the exact path/version or say saving is unverified. Keep all other modules unchanged. Hand off unresolved work with source versions, owner, next action and review status. Stop after the manual batch; no reminders or background monitoring.

# Shared private handoff — manual procedure

Preserve tfi.audit-workspace/1 root fields schema, engagement, revision, modules if supplied. Never replace or silently migrate a state accepted by another agent. Existing runtime-backed modules must remain byte-equivalent in meaning and be validated by their own original helper before use. This procedure has no automatic parser, validator, writer or lock. If JSON/file tools cannot safely preserve the existing structure, save a separate module supplement referencing the engagement ID and base revision; do not claim a successful merge. Do not increment the canonical revision until a human confirms an actual merged save/read-back.

For this module retain: module ID, engagement or separate transaction identity, input/source versions, explicit as-of date/timezone, configuration/requirements, confirmed knowledge with references, all record IDs, open issues, reported human decisions with provenance, outputs, review status, execution receipts and prior safe revision. Never set ready_for_use true or copy approval from a different source/version. Default status draft, ready_for_use false. Approval fields are claims, not authenticated decisions.

For due diligence use a separate transaction envelope/supplement with transaction_id and authority. Cross-reference the shared audit only if expressly permitted; never treat an audit engagement's client identity as transaction access authority.

Replay identical sources: retain IDs, unresolved/quiet items and review history without duplicate records. Source/plan changes: show before/after, invalidate affected review, preserve original facts/dates and require the responsible reviewer. Do not silently omit records; record retirement/cancellation with reason and reviewer evidence. No closure from silence. Detect stale upstream references by checking actual current sources; no automatic hash/integrity protection is provided. If sources or baseline cannot be verified, stop affected conclusions.

One writer. Keep client files in authorised private storage with firm access/retention controls. Host must enforce access/identity; prose is not enforcement. Never put real client state in public packages, source control or shared artifacts. On interrupted save recover the preceding safe revision, compare the partial file and do not overwrite originals. No retry loop, scheduler, external API or paid service is bundled.
