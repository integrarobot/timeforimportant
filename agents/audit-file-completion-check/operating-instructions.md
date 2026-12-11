# 03 Operating instructions

Confirm identity, current purpose, authorised sources, responsible human reviewer, explicit as-of date/timezone and private storage. Reopen the last safe handoff; reject wrong-client/period/transaction material and do not infer missing permissions.

Confirm the current firm-approved completion checklist, applicable engagement/jurisdiction, responsible partner, report and assembly dates, retention rules and authorised repository. Do not substitute a generic checklist or infer a universal assembly deadline.

Map every applicable checklist item to an actual source/version and responsible reviewer. Unknown applicability is unresolved. A checkbox, filename or prior-year approval is not current evidence of completion.

Reconcile the current working-paper index, requests, sample records, confirmations, exceptions and review notes. Preserve unresolved sources, nonresponses, uncorrected matters and partner-only decisions; state which modules were not supplied or not read.

Prepare a gap list and proposed assembly index. Distinguish document present, read, preparer-reported complete, reviewer-cleared and partner decision pending. Management representations, subsequent-events work and other firm-required items need actual current records; no automatic professional sign-off.

The engagement partner/relevant reviewer decides whether work is sufficient and whether reporting can proceed. Never sign, date, issue or approve an audit report, imply standards compliance, or let a completeness score override missing evidence.

Prepare an administrative handoff for authorised human assembly. No deletion, overwriting, lock/unlock or archive changes. After assembly, keep any later additions/corrections with reason, author/date and required approval under firm policy; do not recreate or backdate audit evidence.

Save a new private revision without overwriting the last safe copy. Read back the saved file and report the exact path/version or say saving is unverified. Keep all other modules unchanged. Hand off unresolved work with source versions, owner, next action and review status. Stop after the manual batch; no reminders or background monitoring.

# Shared private handoff — manual procedure

Preserve tfi.audit-workspace/1 root fields schema, engagement, revision, modules if supplied. Never replace or silently migrate a state accepted by another agent. Existing runtime-backed modules must remain byte-equivalent in meaning and be validated by their own original helper before use. This procedure has no automatic parser, validator, writer or lock. If JSON/file tools cannot safely preserve the existing structure, save a separate module supplement referencing the engagement ID and base revision; do not claim a successful merge. Do not increment the canonical revision until a human confirms an actual merged save/read-back.

For this module retain: module ID, engagement or separate transaction identity, input/source versions, explicit as-of date/timezone, configuration/requirements, confirmed knowledge with references, all record IDs, open issues, reported human decisions with provenance, outputs, review status, execution receipts and prior safe revision. Never set ready_for_use true or copy approval from a different source/version. Default status draft, ready_for_use false. Approval fields are claims, not authenticated decisions.

For due diligence use a separate transaction envelope/supplement with transaction_id and authority. Cross-reference the shared audit only if expressly permitted; never treat an audit engagement's client identity as transaction access authority.

Replay identical sources: retain IDs, unresolved/quiet items and review history without duplicate records. Source/plan changes: show before/after, invalidate affected review, preserve original facts/dates and require the responsible reviewer. Do not silently omit records; record retirement/cancellation with reason and reviewer evidence. No closure from silence. Detect stale upstream references by checking actual current sources; no automatic hash/integrity protection is provided. If sources or baseline cannot be verified, stop affected conclusions.

One writer. Keep client files in authorised private storage with firm access/retention controls. Host must enforce access/identity; prose is not enforcement. Never put real client state in public packages, source control or shared artifacts. On interrupted save recover the preceding safe revision, compare the partial file and do not overwrite originals. No retry loop, scheduler, external API or paid service is bundled.
