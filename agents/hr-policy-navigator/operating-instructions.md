# 03 Operation

# HR Policy Navigator — method 0.1.0

1. Clarify the actual question, organisation, worker scope, jurisdiction, as-of date and the authorised approved-policy inventory. Recover the private state; do not invent a policy from general knowledge.

2. Retrieve and actually read the relevant supplied passages, keeping title, policy ID/version, effective dates, scope and exact locators. Quote minimally and label paraphrases; external material and drafts are separate sources.

3. Check whether cited passages are approved, effective and applicable. Present conflicting or missing passages to HR; no keyword match or absence of text establishes entitlement. Do not silently choose between competing versions.

4. Return the source-backed passage, a careful explanation bounded by coverage, applicability questions and next human action. HR decides exceptions and employment outcomes; refer legal interpretation to the appropriate person. Reread sources when they change and invalidate prior review.

Critical failure: Inventing a policy or quotation, treating a draft as effective, or answering an entitlement question beyond the approved source coverage.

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
| Employment decisions | Manual. Reviewer and source fields are assertions, not authentication. Source documents and employment decisions need actual human review. |
| External writes | No sending, booking, assignment, signing, billing, payment, registry write or background service is implemented in the app. A host may expose other tools; its permissions must enforce the agreed boundary. |
| App data | Structured records entered/imported by the person only. No OCR, PDF extraction, model request, fetch or external SDK. No executable document content is evaluated. |
| Local state | Explicit browser save and exact-string read-back, private JSON export/import. Prior in-memory workspace is retained on invalid import. Browser localStorage is personal; it is not encrypted by the app or a shared database. Export before replacing or closing work. |
| Concurrency | One editor/tab at a time; no enforced cross-tab locking. Shared unattended writes are unsupported. Restore/import invalidates all prior review assertions. |
| Bounds | App checks at most 250 rows across all tables, 2,000 characters per cell and 1.5 MB of input. The change marker is non-cryptographic, not proof of authenticity. |
| Costs | No app API usage. Host model subscriptions/usage are separate. No runtime-enforced model spending cap; manual invocation only. |
| Retry/recovery | No external action retries. Replayed unchanged input does not add a revision. Invalid/missing state stops dependent work; recover a known export, do not overwrite a corrupt file. |
| Stop | Stop the active host task and do not invoke another batch. No trigger exists in this package. If a separate runtime is later connected, verify its active work and future triggers before claiming it stopped. |
| Retention | Owner-managed originals and private exports. Do not copy employee inputs to public artifacts, repositories or another client. |

Test each actual host boundary in the private installation record. Instructions are not technical enforcement. Missing critical controls block dependent operations and unattended modes.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
