# Case Preparation 0.2.2

One common case for document intake and missing-document review. Country, property types, interests, purpose, source-backed requirements, originals, observations, decisions and open work travel together. English product UI; source documents retain their language. Configuration is not certification of local compliance.

## Two editions

- **Private local runtime:** Node.js 24+, loopback HTTP, SQLite with durable original bytes, authenticated roles, case membership, revision conflicts, atomic writes and restart recovery. This is a supervised local pilot, not a hosted multi-tenant service or a firm-validated installation.
- **Browser demonstration / Claude artifact:** same core and UI, personal IndexedDB with original-byte checks and atomic revision checks. Identity is simulated. Use fictional data. It supplies no enterprise access controls or automatic agent connection.

## Start the private application

Download the package, extract it, and open a terminal in `application/`:

```bash
node server.mjs init --data /absolute/private/case-preparation
node server.mjs serve --data /absolute/private/case-preparation --port 8894
```

Open http://127.0.0.1:8894. Read the initial user/password from the private `first-login-admin.txt` created in the data directory. Store the password securely and remove that file. No password is included in the public package. Stop with Ctrl+C; stopping ends active sessions. This release intentionally binds only to 127.0.0.1 and does not provide TLS or remote service exposure.

An OS-authorised administrator can create a reviewer or operator:

```bash
node server.mjs add-user --data /absolute/private/case-preparation --user reviewer1 --role reviewer
```

Sign in as the runtime administrator and grant that existing user case access from Overview. Administrators can access all cases; other users see only their case memberships. Operators can prepare records but cannot confirm the applicable checklist or accept a handoff. Revoke a user with `node server.mjs disable-user --data /absolute/private/case-preparation --user reviewer1`; active sessions recheck this flag on each request. Re-enable with `enable-user`. Password rotation and role changes are not exposed in this release. OS access to these administrator commands is the actual administrative boundary.

## Daily work

1. Create a case and its first property/interest; add more properties if needed.
2. Set the approved checklist source, version, country, property types and effective dates. Requirements can apply to the whole case or to each property. Unknown applicability blocks preparation; exclusions need reasons.
3. Add files or paste text. Download/check originals; resolve associations and select changed versions. Classify and map property-specific documents. Received, readable, reviewed and applicable are distinct.
4. Open Review & handoff. Resolve missing evidence, optionally add exact-quote observations or import an agent proposal, then explicitly review those observations.
5. A reviewer accepts administrative preparation. Read/download the handoff and unsent document-request draft. Signing, valuation and delivery remain separate.
6. Export a private case bundle with exact original bytes and history. Reopen the runtime to continue. Portable import retains earlier decisions as historical assertions and resets current reviews, checklist confirmation and acceptance.

## Agent/app exchange

Export one current case bundle, supply it privately to the installed agent, and request intake or missing-document review. The agent reads actual authorised files and the two procedural skills. It can prepare `tfi-case-proposals` observations with exact document IDs/hashes, source quotes/pages and the exported revision. In Review & handoff, choose **Import agent observations**. The app rejects stale/wrong-case/changed-source proposals and imports valid facts as unreviewed. This is an explicit manual exchange, not a live connector.

The older Intake 0.2.0 browser export does not contain retained binary originals. This release rejects that format rather than pretending it is a complete new bundle. Use its handoff as a reference and re-add the authorised originals, case details and checklist; prior acceptance is not migrated. Automatic legacy conversion remains pending.

## Limits, privacy and backup

50 cases, 30 properties per case, 100 documents per case, 5 MB per file, 30 MB total original store, up to 120 PDF pages and 150,000 extracted characters per document. Browser storage can impose a smaller quota. TXT/CSV are decoded from retained bytes; PDF text is extracted by PDF.js 4.10.38. Scans, protected or partially read PDFs need original inspection. No OCR is installed. No market data, mailbox, scheduler, bank interface or paid service is connected.

The private runtime verifies original SHA-256 and length, re-decodes text uploads itself and enforces case access, reviewer permissions, same-origin writes, a request token and optimistic concurrency. PDF reading is a browser-supplied extraction, not server-side verification of PDF meaning. Review remains necessary. The local OS owner can access the database; it is not encrypted by this app. Use an authorised protected disk and retention policy.

Normal changes are transactional and preserve 50 recent metadata revisions. Original versions are retained until an explicit future retention migration; no automatic deletion is supplied. Export the case through the app for a portable backup. For a full runtime backup, stop it and copy the entire private data directory, including SQLite/WAL files if present. Recovery from an unavailable/corrupt database requires a known-good backup; do not initialise over it. No self-repair or restore-from-hidden-history button is claimed.

PDF.js is loaded from cdnjs only when reading a PDF. The application does not send case content to cdnjs. The private runtime uses local brand/font assets. Public host/platform account, privacy and storage rules still apply. The model host receives only the data the person explicitly supplies to it.

## Evidence and licences

See the package's `tests/RESULTS.md`, `validation.json` and G0–G5 record. Engineering tests do not establish national compliance, valuation accuracy, a complete host installation, real-company acceptance or time savings. Original software MIT, original procedure and artwork CC BY 4.0, Average SIL OFL 1.1. PDF.js is not redistributed; Mozilla PDF.js Apache 2.0 attribution and dependency details are in `THIRD-PARTY-NOTICES.md`.

## Published Claude edition

[Open Case Preparation in Claude](https://claude.ai/artifact/Ji7TjMFRNTaBkQgdPB83Ji). This edition embeds the clock/font and offers private output as copyable text; Restore case text uses an explicit in-page confirmation. The shared core is unchanged. Normal binary downloads are available in the private/standalone edition. Public-link access is enabled; Explore inclusion is not established (the current account returned Page not found). Account plugin installation, complete model-host operation and a firm pilot remain separate evidence.

<!-- operations-v2 -->
# Daily operations in one case — 0.2.0

The existing intake and missing-document procedures are joined by eight independently run processes. Open Daily operations, select the process and exact property where required, enter settings and rows or import CSV. The original process methods and conservative checks are retained. The desk restricts delivery and billing registers to the current case. It does not merge unrelated properties or claim a portfolio integration.

Case/client fields are reused and locked. Property cross-check can explicitly reuse only reviewed facts assigned to that property from active, reviewed, current documents. The source effective date remains empty until checked; receivedAt is not the source's effective date. Replacing the draft observation table requires explicit confirmation. Unmapped/unreviewed facts are excluded from this reuse, not declared false or absent.

CSV: paste comma, semicolon or tab text, preview columns/first rows, map every field to a distinct source column and confirm append or table replacement. Bad widths/quotes, duplicate IDs, foreign case rows, unknown fields and row limits reject the change before persistence. Header-only CSV is an empty table and requires the same confirmation. Cells remain strings; decimal and date conventions are never inferred. CSV output uses saved records only, includes a UTF-8 BOM, quotes cells and prefixes formula-like cells with an apostrophe. This intentionally changes spreadsheet display/round-tripping for dangerous values; the case/JSON keeps exact source values. CSV does not retain original files. Keep those in Documents.

Save & check writes through the same revision-controlled SQLite or personal demo IndexedDB store. Runs with unchanged evidence/settings/rows add no duplicate revision. Actual server-side recomputation checks the imported records. Process-output review requires the authenticated reviewer/admin; an operator can prepare records. A reviewed output can contain open findings and is not professional sign-off, delivery or billing authority. Changes to documents, checklist, properties or facts clear process review and mark old results as needing refresh. Refresh means inspecting current originals and correcting the structured rows before running again; the app cannot re-extract an external spreadsheet automatically.

Copy agent work pack produces the selected method, exact field contract, scope, revision and existing rows. Transfer it and the authorised case bundle to the installed operations skill explicitly. The skill prepares source-linked CSVs; a person previews and saves them. No live model call or automatic agent connection is installed. Work packs do not contain original bytes. Client data must stay in the firm's authorised private locations, never in the public artifact or repository.

Limits: at most 48 saved process/property combinations and 1,000 process rows per case, 250 rows per process, 2,000 characters per cell and 1.5 MB per process input. Existing private metadata, file and workspace limits still apply. The private server enforces case membership, roles and expected revision. Demo identity remains simulated. Browser drafts are lost when switching case/property/process or reloading until saved.

Migration: a 0.1.0 workspace is validated and upgraded in memory without inventing operation records. Original bytes, existing review history and documentary decisions remain. The next actual write persists 0.2.0. Stop the old runtime and copy its private directory before upgrading. Portable imports, including old bundles, retain historical evidence and reset current trust. Older apps cannot read 0.2.0 exports; keep a pre-upgrade backup for rollback. New observation proposals must use version 0.2.0 and the latest exported revision.

Engineering checks and synthetic examples are not a firm pilot, measured saving, installed-host continuity or national compliance. G0: bounded reuse of existing procedures instead of replacing the legacy valuation engine; access/expert availability for a real firm pending. G1: engineering criteria fixed before checks; firm-specific thresholds not agreed. G2: deterministic, runtime and browser evaluation recorded in tests/RESULTS.md; customer-reserved cases pending. G3: isolated local controls/restart tested; live firm/host C01–C09 pending. G4: business pilot and cutover pending. G5: operational owner, maintenance and real-world incident thresholds pending. Preserve all 100 checklist criteria and complete the private owner records before promotion.

### Explicit agent input contract in 0.2.2
Work packs separate csvHeaders from allowedValues and specify nonempty unique local proposal IDs. Pipe descriptors are not CSV headers. Import never creates IDs. Source facts remain exact; a generated local work-item ID is identified as an administrative label. States from 0.1.0 and 0.2.0 migrate to 0.2.2; retain the stopped-runtime backup before upgrading.
