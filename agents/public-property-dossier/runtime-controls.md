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


## Spain automatic collection — 0.4.0, 10 December 2026

A supervised, manually triggered batch now collects supported public sources: one Pisos.com results page, at most six candidate detail pages, one subject and the public Notariado ArcGIS postcode aggregate for second-hand flats (construction9, class14). It obeys provider robots rules, uses no cookies/keys, stops on HTTP blocks and preserves failures. It does not search every portal or paginate. Confirm the subject postcode and selected public search area; a URL postcode is not independent cadastral identity.

The hosted application sends only public source URLs, postcode and bedroom/area/limit filters to `/api/property/spain`. Its read-only server shares the Node collector, uses fixed hosts/paths, 12-second upstream timeouts, 1 MB streamed source caps and a five-minute public-result cache. Returned source dates survive cache reuse. It receives no case notes, private documents, reviewer or individual-sale ledger. The source endpoint is an observed map implementation, not a contracted stable API. Provider blocks/CORS/host restrictions stay visible; manual observations and CLI are separate fallbacks, not a claimed successful automatic run.

The original Toledo case remains dated4/1/0. A new Santa Bárbara example was actually collected: EUR195,000 subject, three bedrooms,80 m² advertised constructed area; three asking candidates and one45006 notarial aggregate, zero verified individual sales. Counter121 and raw total_informados113 are distinct; exact months and price denominator remain unknown. Estimated service values are labelled. Candidate filtering is mechanical and needs a valuer's review; no raw mean across classes or valuation.

Successful observations replace matching source IDs; failed checks preserve prior evidence and its date. Never silently remove a missing advert or infer a completed transfer. Evidence changes reset context review while retaining open work. Automatic batches cannot import or alter individual-sale verification. Read `skills/public-property-dossier/references/spain-collection.md` for source mappings, CLI and limits. Full C01–C09 per host, enterprise held-out evaluation, acceptance, pilot and whole-work savings remain pending.

Network distinction: England limits above remain unchanged. Spain CLI/hosted route enforce fixed provider URLs, robots, max6 candidate pages,1 MB streamed responses and12-second timeouts. App collection budget95 seconds; no retry/bypass. Cache expiry is not a provider SLA or an overall spend cap. Agent browsing permissions remain enforced only by the actual host. Stop the hosted route with SPAIN_SEARCH_ENABLED=false; roll back the source/package if needed.

Spain batch scheduling stops starting further upstream requests after65 seconds; an active request is capped at12 seconds. This is a per-batch technical bound, not a financial or concurrency guarantee.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
