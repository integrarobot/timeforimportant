# Runtime controls — supervised audit team/deadline tracking

| Boundary | Actual implementation and limit |
| --- | --- |
| Identity, scope, HR privacy and access | Manual in the host/firm store. Helper rejects mismatched engagement/client/period, unknown refs and extra fields. No access is granted. Use role IDs/net available hours, not sensitive HR reasons. |
| Assignments and professional decisions | Manual with audit manager/partner. Helper labels assignments proposed and completion supported reports unauthenticated. No automatic personnel choice/ranking, overtime, risk/independence/quality approval or audit clearance. |
| Calendar, messaging and execution | No calendar/mail/API/notification connector, bookings, external writes, background loop or scheduler is implemented. Host tools need independent permission controls. |
| Time | Input as_of ISO local date and valid timezone required. Date-only due-today/overdue comparison; no machine clock, workweek, holiday, exact-time conflict or legal deadline inference. |
| Capacity | Decimal sum of supplied dated allocations against dated net hours with current readable source. Missing capacity unknown. Daily maximum24 input hours is a data bound, not a lawful/approved working day. Past allocations remain historical. |
| Continuity | Bundled planning0.1.0/roll-forward0.1.1 validators. Preserve upstream modules; stale planning blocks dependent work, changed plan blocks normal schedule resume. Baseline dates/quiet tasks retained. Other modules inert. |
| State and approval integrity | Recompute findings from stored inputs/snapshot. Detects accidental inconsistency, not forgery or real human authentication. All new review notes unverified; changes set needs-review. |
| New-file saves | Exclusive create, flush and exact read-back. Existing files refused. Interrupted write can leave partial new file; recover preceding safe revision after validation. One writer, no shared locks/encryption. |
| Bounds/cost |2MiB JSON,250 records per section,4000 characters per string/nesting20. No network, third-party library or automatic retries. Host model costs manually monitored, not runtime-capped. |
| Stop | Stop active host work and do not manually invoke another batch. No future trigger exists; creating reminders/schedules needs a separate request. |

A required control missing in the host blocks the dependent action. Do not upload client/staff records to public artifacts/repositories. Test actual identity/access/stop boundaries at installation; instructions alone are not technical enforcement.
