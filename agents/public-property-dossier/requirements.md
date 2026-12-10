# 01 Requirements — prototype scope

Common procedure: https://docs.google.com/document/d/1Eyygzqc6daPfbeg__yvQIBzojoYcvReVwrYcYBf4_nE/edit?usp=drivesdk

**Responsibility:** prepare a traceable public-data context dossier for one confirmed England property point, leaving coverage gaps and professional decisions explicit.

**Users:** valuation, survey and inspection professionals; the named process owner remains to be appointed for an enterprise pilot. **Mode:** supervised, manually triggered, one property per run.

Confirm property label, country, exact coordinates, point provenance, intended use, reviewer and private output destination. Optional Historic England reference must be checked against the asset; a terrace listing does not identify a single title. Reuse supplied facts and ask only unresolved questions that affect the work. Location data is sent to Planning Data and Environment Agency; owner identity and private manuals are unnecessary.

| Microtask | Input | Mechanism | Output / owner |
| --- | --- | --- | --- |
| Confirm scope | Address, point, reference | Person + agent | Confirmed inputs; person owns association |
| Collect | Confirmed inputs | Allowlisted read-only HTTPS requests | Dated source checks; collector |
| Normalise | Source JSON | Deterministic shared engine | Compact records, coverage and findings |
| Interpret | Records and scope | Agent with cited sources | Questions and explicitly labelled inferences |
| Review | Context dossier | Named professional | Recorded decisions; unresolved work retained |
| Continue | JSON checkpoint | Browser storage or local atomic write | Read-back receipt, export and prior version |

**Alternative:** a well-configured general agent can query the same free APIs directly. The prototype tests whether one structured, maintained procedure improves reproducibility and review. No demand, net savings or willingness to pay is established.

Success criteria for prototype testing are in `acceptance.md`. Professional adoption requires an independently agreed representative pilot, including total human work and specialist review. No owner acceptance is presumed.


## Market evidence extension — 10 December 2026
Market-only cases can start from public street/postcode listing evidence while the exact house number remains unknown. No parcel-specific planning result is attached in that mode. Keep asking, Sold STC and registered transfers separate; declare filters and preserve rejected rows. Identify missing sale-specific area, bedrooms and condition. Do not calculate sale £/m² using the subject area, infer independent comparables without checking identity, remove low-priced observations to support an asking price, or present raw ranges as market value. Registry refresh resets review, preserves open work and does not refresh listing observations.

Actual collector sources now include `landregistry.data.gov.uk` over read-only HTTPS. The source query returns at most 200 rows with a 2 MB response/snapshot limit; truncation stays explicit. No bulk portal crawler, commercial feed, paid API, scheduler or property pricing decision is installed. Manual public listing facts may come from cached pages and require freshness checks.

## Spain automatic collection — 0.4.0, 10 December 2026

A supervised, manually triggered batch now collects supported public sources: one Pisos.com results page, at most six candidate detail pages, one subject and the public Notariado ArcGIS postcode aggregate for second-hand flats (construction9, class14). It obeys provider robots rules, uses no cookies/keys, stops on HTTP blocks and preserves failures. It does not search every portal or paginate. Confirm the subject postcode and selected public search area; a URL postcode is not independent cadastral identity.

The hosted application sends only public source URLs, postcode and bedroom/area/limit filters to `/api/property/spain`. Its read-only server shares the Node collector, uses fixed hosts/paths, 12-second upstream timeouts, 1 MB streamed source caps and a five-minute public-result cache. Returned source dates survive cache reuse. It receives no case notes, private documents, reviewer or individual-sale ledger. The source endpoint is an observed map implementation, not a contracted stable API. Provider blocks/CORS/host restrictions stay visible; manual observations and CLI are separate fallbacks, not a claimed successful automatic run.

The original Toledo case remains dated4/1/0. A new Santa Bárbara example was actually collected: EUR195,000 subject, three bedrooms,80 m² advertised constructed area; three asking candidates and one45006 notarial aggregate, zero verified individual sales. Counter121 and raw total_informados113 are distinct; exact months and price denominator remain unknown. Estimated service values are labelled. Candidate filtering is mechanical and needs a valuer's review; no raw mean across classes or valuation.

Successful observations replace matching source IDs; failed checks preserve prior evidence and its date. Never silently remove a missing advert or infer a completed transfer. Evidence changes reset context review while retaining open work. Automatic batches cannot import or alter individual-sale verification. Read `skills/public-property-dossier/references/spain-collection.md` for source mappings, CLI and limits. Full C01–C09 per host, enterprise held-out evaluation, acceptance, pilot and whole-work savings remain pending.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
