# Runtime controls — supervised prototype

| Control | Implemented boundary | Remaining limitation |
| --- | --- | --- |
| Network | Browser/CLI collector permits HTTPS only to three named official hosts; no supplied arbitrary fetch URLs | Host agent browsing permissions are not controlled by the skill |
| Work | Six sources, one property; 18 second timeout per request; 2 MB response/snapshot limit; up to 50 displayed records/source | No provider-usage billing or host LLM spend cap; no unattended mode |
| Persistence | CLI validates existing checkpoint, writes temp, reads it, preserves previous and renames; browser writes/read-backs localStorage | Device/origin storage is not a business ACL or shared archive; downloads and host attachments need verification |
| Input | Coordinates require confirmation; coarse England bounds and optional seven-digit reference validation | Person must confirm actual country, point and property/reference association |
| Output | No email, filing, signing, payments, case-system mutation or scheduler in the collector | Other tools available to a host model remain governed by host controls |
| Stop | Manual collection ends after the batch; no persistent trigger exists | Active requests finish or time out; closing the tab stops its browser execution |

Permissions and a written prohibition are different. Installation must test actual boundaries. Public example data may be distributed; private firm adaptations, reviewer names and cases must stay private.


## Market evidence extension — 10 December 2026
Market-only cases can start from public street/postcode listing evidence while the exact house number remains unknown. No parcel-specific planning result is attached in that mode. Keep asking, Sold STC and registered transfers separate; declare filters and preserve rejected rows. Identify missing sale-specific area, bedrooms and condition. Do not calculate sale £/m² using the subject area, infer independent comparables without checking identity, remove low-priced observations to support an asking price, or present raw ranges as market value. Registry refresh resets review, preserves open work and does not refresh listing observations.

Actual collector sources now include `landregistry.data.gov.uk` over read-only HTTPS. The source query returns at most 200 rows with a 2 MB response/snapshot limit; truncation stays explicit. No bulk portal crawler, commercial feed, paid API, scheduler or property pricing decision is installed. Manual public listing facts may come from cached pages and require freshness checks.


## Spain extension — 0.3.0, 10 December 2026

Spain is supported as a supervised manual evidence workspace with source observations, dated Toledo case, optional individual completion-evidence review, reports and JSON continuity. England automatic sources remain England-only; no Spanish source API, geocoding, cadastral/registry query or planning/flood collection is installed. Distinguish asking-price, notarial-statistic and individual-completed-sale evidence. A reported aggregate counter is not individual comparables or necessarily the price denominator. No pooled mean, inferred value or automatic adjustment.

Individually verified evidence requires a named human, source reference, identity/price/completion checks and unchanged record fingerprint; these are attributed assertions, not software truth certification or professional comparable acceptance. Pending/rejected/changed claims do not count as verified. Retain measurement bases, source dates, gaps and rejection reasons. Any actual evidence update resets context review, carries unresolved notes and changes only the relevant source observation. Opening a source link or a snapshot never refreshes its data.

The Toledo example has four asking candidates, one dated notarial aggregate and zero individual verified sales. It contains no seller identity, image, floor plan, private document or fabricated individual sale. Full runtime C01–C09, valuer acceptance and complete-work benefit measurement remain pending. See skills/public-property-dossier/references/spain.md and tests/RESULTS.md.

Spain boundaries enforced in code: country gate refuses England collection; typed lists and required source metadata; individual-sale qualification checks; evidence-change detection; duplicate-ID refusal; schema limits; human-attributed verification; source updates reset review. Browser/agent source truth, professional judgement and private-document access remain human/host controls. No spending, API credentials or new permissions are added.
