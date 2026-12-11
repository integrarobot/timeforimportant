# 03 Operation

# Construction Site Records — method 0.1.0

1. Confirm the project/property and client, visit date, attendees and roles, current project/drawing revisions, responsible professional, intended record and authorised sources. Recover the previous private case and carry forward every unresolved action. Do not mix visits or projects with similar names.

2. Read the authorised notes, recordings or transcripts, photos and marked drawings using available host tools. Keep timestamps, page/photo identifiers and actual coverage. A transcript or photo does not prove complete site coverage; state inaccessible areas and ambiguous speakers. Preserve the original language and label translations. Never infer dimensions, safety, compliance or causation from a photograph alone.

3. Separate directly observed facts, statements attributed to a person, proposed measures and decisions actually issued by the responsible professional. Keep exact location and applicable drawing/version. If a decision-maker, technical instruction or wording is uncertain, ask; do not turn a proposal into an order or assign a decision to an absent person.

4. Draft a site-visit report with project and visit identification, attendees, scope, observations, source references, professional instructions only when evidenced, open questions and next actions. Maintain a distinct action register with responsible role, due date only when supplied, status and closure evidence. A reported correction is not verified closure; retain contradictory or later evidence.

5. Prepare separate unsent communications for the site manager or client, matching their role and the professional’s approved decisions. Show referenced visit and action IDs, requested response and attachments. Never invent delivery, agreement, attendance or approval. No message is sent and no client service is automated.

6. The responsible professional decides whether an instruction belongs in the statutory Libro de Órdenes y Asistencias or a health-and-safety matter in its separate Libro de Incidencias, according to applicable rules and role. This package prepares drafts for review; it neither replaces those books nor makes entries or certifications. For a reported urgent safety concern, flag immediate human escalation through the site’s established procedure rather than offering technical clearance.

7. Save the report draft, action register, communication drafts and source versions as a new private revision with a read-back receipt or explicit saving limit. On reopening, retain quiet open work. Changed notes, project revisions or corrections reopen affected review. Close an action only from evidence checked by the responsible professional; keep prior reports and a dated correction history.

Critical failure: Invented attendance, observation or instruction, confusing a proposal with an approved order, closing an unverified corrective action, replacing a statutory book, or sending an unapproved client communication.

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
