# Case Preparation 0.2.0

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
4. Follow Pending decisions. Each item states why a person is needed, its source/impact and a route to the relevant record. Confirm or reject observations; superseded or excluded sources cannot leave an old observation ready.
5. In Progress & corrections record the actual workspace/assistant, visible model details (or unknown) and a reviewer check. A changed environment reopens acceptance. Record corrections as proposals, separately decide them and record a resolution after changing/rechecking the case. A preference cannot overwrite a requirement.
6. A reviewer accepts administrative preparation. Read/download the handoff, safe review-ledger CSV and unsent document-request draft. A download is not receipt by a firm system; inspect the target fields and record actual transfer work separately. Signing, valuation and delivery remain separate.
7. Export a private case bundle with exact original bytes and history. Reopen the runtime to continue. Portable import retains earlier decisions as historical assertions and resets current reviews, checklist confirmation and acceptance.

## Guided examples and complete-work records

Choose **How this works** for the entry route. In a fresh demonstration, **Try fictional examples** loads a Spanish residential example with three retained text originals and a UK industrial example with deliberately unresolved applicability/missing evidence. Neither example is approved. Existing cases are preserved; an old example is not silently rewritten with new documents. The guide marks recorded steps, not professional or legal acceptance.

Progress & corrections keeps factual errors, missing evidence, preferences and procedure changes distinct. A current-case issue remains blocking while proposed or accepted for follow-up; only a reviewer can reject it or record a resolution. The app does not apply the proposed rule or make a model learn. The reviewer must change and recheck actual evidence separately. A procedure change still requires a reviewed package revision and regression.

The complete-work log is private and self-reported: setup, preparation, waiting, review, correction, transfer and maintenance. Include unsuccessful work. Totals have no inferred baseline, saving or observed adoption rate. Exported bundles retain the log and correction evidence; portable import resets current correction decisions/environment checks and retains earlier decisions as history.

## Upgrade and rollback

Application 0.1.0 schema-1 cases remain readable. The application preserves original bytes, inventory, quotes and history while moving the version to 0.2.0. Earlier administrative acceptance is retained as upgrade evidence and reopened; a current environment check is required. Back up the stopped private runtime before upgrading. Keep the 0.1.0 package and that backup for rollback; do not open a newly saved 0.2.0 workspace in the old binary. New agent proposals must use the current exported version/revision.

Environment details are explicitly declared, not automatically detected. Model routing can be hidden: record unknown rather than invent a version. Repeat representative reserved cases after a known/suspected material model, host, tool or procedure change. This record is a reviewer attestation, not automatic host-wide compatibility evidence.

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
