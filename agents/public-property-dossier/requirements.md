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
