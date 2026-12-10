# Common case contract, schema 1 / application 0.5.0
The authoritative executable contract is application/source/core.mjs. A case bundle has format `tfi-case-bundle`, bundleVersion 1, workspace schema `tfi-case-preparation`, schemaVersion 1 and version 0.5.0. It contains exactly one case, its history and `originals` with byte-verified SHA-256/base64. Do not manufacture a complete bundle from an old text-only export.

Case: internal ID, external reference, client, country/region, purpose, instructionDate, valuationDate, members, assets, profile, documents, facts and administrative approval. Asset: ID, label, kind, interest, identifier and location. Profile: source/version, country/types, effective dates, requirements and a current human confirmation. Requirements: ID, label, document type, scope case/asset, applicability required/optional/unresolved/not-applicable, and exclusion reason.

Original-backed document: ID, name, hash, byte size, text/pages, coverage/method, reading status, proposed type/association, property scope, version status and review evidence. Facts retain source ID/hash, quote, page, value, unit/basis and separate review. No supplied proposal field can set review or approval.

Countries and custom property types are configurable. The application does not establish national legal compliance or interpret all property interests. PDF.js has no OCR; manual original review is required for unreadable/partial pages.

<!-- operations-v2 -->
## Daily operations extension — 0.2.0

Read [the operations contract](operations.md) from the plugin root (or `operations.md` within references). The same private case now contains eight process workspaces, property scopes, CSV preview/mapping, saved checks and separate reviewer decisions. Use `case-preparation-operations` for source-backed CSV preparation. Existing intake, gap review, original retention and professional boundaries continue. Migration from 0.1.0 is validated; portable imports reset current process trust. Four documentary blocks and all 100 original criteria are retained; firm installation/use remain pending.

Application 0.3.0 adds environment (declared host/mode/provider/model/version plus reviewer check), corrections (class/reason/source hash/proposal/decision/resolution), workLog (category/minutes/note/actor/time) and fact disposition (proposed/accepted/rejected). Changed/excluded originals invalidate dependent fact review. A rejected observation is retained, labelled and excluded from reliance. Current-case corrections block acceptance until rejected or resolved. Accepted proposals never mutate facts or procedure automatically. Work entries do not invalidate acceptance.

The validator accepts schema-1 application 0.1.0 workspaces, preserves prior acceptance as upgradeEvidence and reopens it. Portable imports preserve historical assertions and reset profile/document/fact, correction and environment trust. The CSV is a version-scoped review ledger with source hashes, quotes and unresolved status, not a live system connection. Spreadsheet formula-like cells are prefixed as literals; original values remain in the JSON bundle.

Current application version is 0.5.0; package version is 0.5.1. Compatible old workspaces from 0.1.0, 0.2.0, 0.2.2 and 0.3.0 are normalised without losing original bytes or daily-process rows. Prior administrative/process acceptance is historical upgrade evidence; process outputs need refresh and the declared environment needs a current check. Portable import additionally resets current document, fact, correction and environment trust.

Application0.5.0 also carries adoption plans/reviews/receipts and an adoptionRevision. Task packets are bounded selected-source context, not backups. Original-containing bundles retain the single linked work ledger. Imported plans/reviews/receipts become historical and cannot grant trust. See adoption.md. Proposal JSON must use the current application version0.5.0, not the package patch version. Process work-pack format0.3.0 remains its separate unchanged contract.
