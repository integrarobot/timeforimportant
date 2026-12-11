# Runtime controls — actual implementation

| Boundary | Implementation and limit |
| --- | --- |
| Access and identity | Host and firm controls required; manually confirm client/period/transaction and authorised paths. No permissions are granted by this package. |
| Source reading | Actual host tools only; coverage and source versions recorded. No bundled OCR, parser or ingestion connector. |
| Decisions | Instructions require human review; no authentication/sign-off engine. Reported approvals remain attributable claims. |
| Writes and external actions | No API, email, calendar, archive or transaction execution bundled. Host permissions must independently prevent unauthorised actions. |
| Continuity | Manual handoff and source comparison; no automatic schema, hash, lock or merge implementation. Preserve upstream modules; separate supplement if safe merge unavailable. |
| Saving | New private copy, actual read-back receipt or explicitly unverified. One writer, last safe copy retained; firm encryption/retention required. |
| Time/volume/cost | Explicit as-of date/timezone. Agree batch size and spend before work; no technical cap or automatic retries. Stop unread/unverifiable portions. |
| Stop | End current manual run; no background loop, trigger or scheduler exists. |

A required missing control blocks the dependent action. Instructions are not technical enforcement. No customer data belongs in public packages.
