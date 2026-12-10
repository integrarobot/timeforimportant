# Effective runtime controls
| Control | Private local runtime | Browser demo / skills |
| --- | --- | --- |
| Identity / access | Password-hashed users; server role and case membership checks; disabled users lose access on next request. OS administrator remains privileged. | Demo identity simulated. Skills inherit actual host permissions; no account identity is created. |
| Operations | Only declared case actions; operators cannot confirm requirements or accept handoff; no external sending/signing/submission endpoint. | Same case rules; demo is not enterprise authorisation. Skills prepare proposals. |
| Concurrency / writes | SQLite transaction + expected revision; conflicting change rejected; original-byte verification before commit. | IndexedDB atomic revision check; storage quota failure preserves last saved case. |
| Bounds | Loopback only; 5 MB/file, 30 MB originals, 50 cases, 100 docs/case, 30 properties/case; metadata/request bounds. | Browser may impose smaller quota. Model-host usage limits belong to the actual host. |
| Continuity | Durable originals/state; fresh-process recovery; 50 metadata revisions; explicit full-directory or case-bundle backup. | Personal IndexedDB plus explicit case export. Skills have no live connector or writable store by default. |
| Stop / retry | Ctrl+C ends listener/sessions. No triggers. After uncertain response reload before retry; replay is deduplicated. | Stop the manual batch. A stopped chat does not stop a separately running local server. |
| Privacy | Data directory protected by OS; DB not app-encrypted. PDF reader is CDN-loaded; no case content sent by app to CDN. | Public demonstrations use fictional data. User explicitly supplies any model-host files. |
No hosted service, multi-tenant isolation, independent security audit or jurisdictional compliance certification is claimed.

<!-- operations-v2 -->
## Daily operations extension — 0.2.0

Read [the operations contract](references/operations.md) from the plugin root (or `operations.md` within references). The same private case now contains eight process workspaces, property scopes, CSV preview/mapping, saved checks and separate reviewer decisions. Use `case-preparation-operations` for source-backed CSV preparation. Existing intake, gap review, original retention and professional boundaries continue. Migration from 0.1.0 is validated; portable imports reset current process trust. Four documentary blocks and all 100 original criteria are retained; firm installation/use remain pending.

## Priority controls in 0.3.0
The engine rejects operator environment confirmation and correction decisions/resolutions. Current-case correction proposals stay blocking until rejected or resolved; proposal acceptance is not implementation. Explicit fact rejection is retained and cannot seed reviewed property observations. Changed/excluded originals clear dependent fact review and saved process review. Environment changes reopen administrative acceptance and process review. Model/provider/version fields are declarations, not automatically detected identity. A typed reviewer check does not establish an installation with a firm.

Work records are attributed self-reports, not automatic time tracking or savings. CSV handoff is local output with status, hashes and literal spreadsheet cells; no downstream receipt, sending or import connector is installed. Portable imports reset correction/environment trust. A software upgrade retains old decisions as upgrade evidence and reopens current administrative/process review.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.


## Native setup, context and case evidence0.5.0
Read [the scoped adoption procedure](references/adoption.md). Start & evidence, task packets, frozen comparison plans, linked work, reviewed trials and receipt reports are in the same private case backup. This replaces the separate adjunct in the normal Case Preparation route. All domain review/authority gates remain; installation, real use and savings remain pending.
