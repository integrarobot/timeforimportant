# 03 Operating instructions

Common procedure: https://docs.google.com/document/d/1Eyygzqc6daPfbeg__yvQIBzojoYcvReVwrYcYBf4_nE/edit?usp=drivesdk

Read `skills/public-property-dossier/SKILL.md` for the detailed procedure. Start or recover the latest JSON snapshot; confirm location; collect official records; classify source checks; prepare sourced findings and questions; obtain a person's review; save and read back a new checkpoint. The application and collector share `scripts/core.js` with the public application source.

**Four blocks:** `requirements.md`, `checklist.csv`, this method/skill and `Public-Property-Dossier-workflow.svg`. The checklist preserves all 100 source criteria as original-language quotations, with separate English status fields; it is not a claim that they passed.

## Sources and interpretation
Planning Data: supplied listed reference, conservation area, Article 4 area, tree preservation zone and planning flood zone. Environment Agency: nearby current flood warnings/alerts, not long-term risk. Each query retains provider, URL, retrieval time, source dates, count and coverage. Truncation is partial, HTTP/parsing failure is failed, no result is no-match, and a missing heritage reference is not-requested. None means the site is free of a restriction.

## Continuity
Recover the latest authorised JSON, verify schema and source dates, and retain unresolved questions even when no new input arrives. Repeated input does not justify duplicate cases or a second external action. A fresh collection replaces prior findings and review; reconcile old questions before discarding them. The browser asks before replacement. The CLI keeps the prior snapshot, blocks malformed existing state and writes/read-backs an atomic replacement. If no real file store exists, provide a new versioned attachment and report persistence pending until the person retains and reopens it.

## Corrections
Treat source discrepancies and procedure changes as proposals. Record evidence, affected cases/versions, owner decision, regression and rollback. Never infer that a technical context review approves a valuation, consent or legal sufficiency. Scheduling and automatic client communications remain out of scope.


## Market evidence extension — 10 December 2026
Market-only cases can start from public street/postcode listing evidence while the exact house number remains unknown. No parcel-specific planning result is attached in that mode. Keep asking, Sold STC and registered transfers separate; declare filters and preserve rejected rows. Identify missing sale-specific area, bedrooms and condition. Do not calculate sale £/m² using the subject area, infer independent comparables without checking identity, remove low-priced observations to support an asking price, or present raw ranges as market value. Registry refresh resets review, preserves open work and does not refresh listing observations.

Actual collector sources now include `landregistry.data.gov.uk` over read-only HTTPS. The source query returns at most 200 rows with a 2 MB response/snapshot limit; truncation stays explicit. No bulk portal crawler, commercial feed, paid API, scheduler or property pricing decision is installed. Manual public listing facts may come from cached pages and require freshness checks.


## Spain extension — 0.3.0, 10 December 2026

Spain is supported as a supervised manual evidence workspace with source observations, dated Toledo case, optional individual completion-evidence review, reports and JSON continuity. England automatic sources remain England-only; no Spanish source API, geocoding, cadastral/registry query or planning/flood collection is installed. Distinguish asking-price, notarial-statistic and individual-completed-sale evidence. A reported aggregate counter is not individual comparables or necessarily the price denominator. No pooled mean, inferred value or automatic adjustment.

Individually verified evidence requires a named human, source reference, identity/price/completion checks and unchanged record fingerprint; these are attributed assertions, not software truth certification or professional comparable acceptance. Pending/rejected/changed claims do not count as verified. Retain measurement bases, source dates, gaps and rejection reasons. Any actual evidence update resets context review, carries unresolved notes and changes only the relevant source observation. Opening a source link or a snapshot never refreshes its data.

The Toledo example has four asking candidates, one dated notarial aggregate and zero individual verified sales. It contains no seller identity, image, floor plan, private document or fabricated individual sale. Full runtime C01–C09, valuer acceptance and complete-work benefit measurement remain pending. See skills/public-property-dossier/references/spain.md and tests/RESULTS.md.
