# Runtime controls — supervised prototype

| Control | Implemented boundary | Remaining limitation |
| --- | --- | --- |
| Network | Browser/CLI collector permits HTTPS only to two named official hosts; no supplied arbitrary fetch URLs | Host agent browsing permissions are not controlled by the skill |
| Work | Six sources, one property; 18 second timeout per request; 2 MB response/snapshot limit; up to 50 displayed records/source | No provider-usage billing or host LLM spend cap; no unattended mode |
| Persistence | CLI validates existing checkpoint, writes temp, reads it, preserves previous and renames; browser writes/read-backs localStorage | Device/origin storage is not a business ACL or shared archive; downloads and host attachments need verification |
| Input | Coordinates require confirmation; coarse England bounds and optional seven-digit reference validation | Person must confirm actual country, point and property/reference association |
| Output | No email, filing, signing, payments, case-system mutation or scheduler in the collector | Other tools available to a host model remain governed by host controls |
| Stop | Manual collection ends after the batch; no persistent trigger exists | Active requests finish or time out; closing the tab stops its browser execution |

Permissions and a written prohibition are different. Installation must test actual boundaries. Public example data may be distributed; private firm adaptations, reviewer names and cases must stay private.


## Market evidence extension — 10 December 2026
Market-only cases can start from public street/postcode listing evidence while the exact house number remains unknown. No parcel-specific planning result is attached in that mode. Keep asking, Sold STC and registered transfers separate; declare filters and preserve rejected rows. Identify missing sale-specific area, bedrooms and condition. Do not calculate sale £/m² using the subject area, infer independent comparables without checking identity, remove low-priced observations to support an asking price, or present raw ranges as market value. Registry refresh resets review, preserves open work and does not refresh listing observations.

Actual collector sources now include `landregistry.data.gov.uk` over read-only HTTPS. The source query returns at most 200 rows with a 2 MB response/snapshot limit; truncation stays explicit. No bulk portal crawler, commercial feed, paid API, scheduler or property pricing decision is installed. Manual public listing facts may come from cached pages and require freshness checks.
