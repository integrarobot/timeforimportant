# Common case contract, schema 1 / application 0.2.0
The authoritative executable contract is application/source/core.mjs. A case bundle has format `tfi-case-bundle`, bundleVersion 1, workspace schema `tfi-case-preparation`, schemaVersion 1 and version 0.2.0. It contains exactly one case, its history and `originals` with byte-verified SHA-256/base64. Do not manufacture a complete bundle from an old text-only export.

Case: internal ID, external reference, client, country/region, purpose, instructionDate, valuationDate, members, assets, profile, documents, facts and administrative approval. Asset: ID, label, kind, interest, identifier and location. Profile: source/version, country/types, effective dates, requirements and a current human confirmation. Requirements: ID, label, document type, scope case/asset, applicability required/optional/unresolved/not-applicable, and exclusion reason.

Original-backed document: ID, name, hash, byte size, text/pages, coverage/method, reading status, proposed type/association, property scope, version status and review evidence. Facts retain source ID/hash, quote, page, value, unit/basis and separate review. No supplied proposal field can set review or approval.

Countries and custom property types are configurable. The application does not establish national legal compliance or interpret all property interests. PDF.js has no OCR; manual original review is required for unreadable/partial pages.

<!-- operations-v2 -->
## Daily operations extension — 0.2.0

Read [the operations contract](operations.md) from the plugin root (or `operations.md` within references). The same private case now contains eight process workspaces, property scopes, CSV preview/mapping, saved checks and separate reviewer decisions. Use `case-preparation-operations` for source-backed CSV preparation. Existing intake, gap review, original retention and professional boundaries continue. Migration from 0.1.0 is validated; portable imports reset current process trust. Four documentary blocks and all 100 original criteria are retained; firm installation/use remain pending.
