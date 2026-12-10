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
