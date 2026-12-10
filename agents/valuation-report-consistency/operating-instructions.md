# 03 Operation

# Valuation Report Consistency — method 0.1.0

1. Freeze the supplied report version and the reviewed page range, annex inventory, definitions and currency rounding rule. Record unread sections; do not call a partial extraction a full review.

2. Compare repeated identifiers, dates and figures only within the same unit and basis. List all occurrences, including conflicting values, with pages. Do not decide which is correct.

3. Recalculate supplied arithmetic under the explicit rounding rule, and cross-check stated annex references against the supplied inventory. Keep calculation mismatches separate from unsupported assumptions and valuation judgment.

4. Prepare issues with severity, observed/expected values and source. A report reviewer checks the originals and approves corrections. A clean deterministic check never becomes professional sign-off.

Critical failure: Missing a supplied material inconsistency, using an implicit rounding rule, or claiming technical approval from a clean check.

All conclusions remain within the reviewed source coverage.

## Input and output contract
Use application/input-contract.json as a synthetic format example. Keep exact case IDs, source versions, locators, units and definitions; do not silently normalise conflicting evidence. The application reads structured rows, not original documents. The agent must inspect authorised originals with actual host tools and report missing coverage.

Run checks, inspect every finding, and record the actual human decision. Recording review does not close an issue or authenticate approval. Save a private revision and read it back, or export with a clear saving limitation. On new execution, recover state, validate scope and sources, retain quiet open work and avoid duplicate processing.

## Installation and maintenance
Use templates/installation-record.md for applicable C01–C09 and control evidence in the actual host. Copy templates/development-records.md for gates G0–G5. Keep real records private. Use a reserved firm-specific acceptance set before a parallel pilot. Report complete human work, omissions, cost and negative savings; no usefulness is implied by installing the plugin. Propose corrections with owner decision, regression and rollback before adopting them.

# Runtime controls — manual supervised mode

| Control | Implementation and limit |
| --- | --- |
| Identity and source access | Manual in the agent host; use its actual account and authorised attachments. No connector is supplied. This skill grants no permission. |
| Professional decisions | Manual. Reviewer and source fields are assertions, not authentication. Source documents and professional decisions need actual human review. |
| External writes | No sending, booking, assignment, signing, billing, payment, registry write or background service is implemented in the app. A host may expose other tools; its permissions must enforce the agreed boundary. |
| App data | Structured records entered/imported by the person only. No OCR, PDF extraction, model request, fetch or external SDK. No executable document content is evaluated. |
| Local state | Explicit browser save and exact-string read-back, private JSON export/import. Prior in-memory workspace is retained on invalid import. Browser localStorage is personal; it is not encrypted by the app or a shared database. Export before replacing or closing work. |
| Concurrency | One editor/tab at a time; no enforced cross-tab locking. Shared unattended writes are unsupported. Restore/import invalidates all prior review assertions. |
| Bounds | App checks at most 250 rows across all tables, 2,000 characters per cell and 1.5 MB of input. The change marker is non-cryptographic, not proof of authenticity. |
| Costs | No app API usage. Host model subscriptions/usage are separate. No runtime-enforced model spending cap; manual invocation only. |
| Retry/recovery | No external action retries. Replayed unchanged input does not add a revision. Invalid/missing state stops dependent work; recover a known export, do not overwrite a corrupt file. |
| Stop | Stop the active host task and do not invoke another batch. No trigger exists in this package. If a separate runtime is later connected, verify its active work and future triggers before claiming it stopped. |
| Retention | Owner-managed originals and private exports. Do not copy client inputs to public artifacts, repositories or another client. |

Test each actual host boundary in the private installation record. Instructions are not technical enforcement. Missing critical controls block dependent operations and unattended modes.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
