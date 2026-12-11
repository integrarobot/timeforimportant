# Runtime controls — supervised audit planning

| Boundary | Actual implementation and limit |
| --- | --- |
| Identity, authorised sources, retention | Manual in the host and firm storage. The skill grants no access. Helper rejects mismatched engagement/client/period and invalid references. |
| Documents and systems | No source-document reader, OCR, file copying/deletion, sending, booking, staff assignment, audit-software write, API or scheduler is implemented. Actual host tools need independent permission controls. |
| Professional judgements | Manual with the auditor. Helper only checks records, links and supplied arithmetic. All output remains a draft; no approval function, risk score, standard percentage, sample selection or audit sufficiency decision. |
| Upstream continuity | Bundled roll-forward0.1.1 validator checks prior module. Planning stores its dependency snapshot. Changed prior module blocks normal resume until planning is rebuilt; source changes require review. Other modules are preserved as inert data. |
| State integrity | Recompute deterministic findings from stored input/snapshot. This detects accidental corruption, not forged/authenticated human decisions. No signatures or access-control database supplied. |
| Private saves | Exclusive new-file creation, flush and exact read-back; existing paths refused. Interrupted writes can leave a partial new file: validate/recover the preceding safe revision, never overwrite. One writer, no shared locks/encryption. |
| Bounds |2 MiB per JSON input/workspace,250 records per section,4000 characters per string, nesting20. No network or third-party dependency. No automatic retries. |
| Costs | Helper has no API use; host subscriptions/model costs separate and manually monitored. No runtime-enforced model cap. |
| Stop | Stop active host work and do not manually invoke another batch. No trigger or persistent process exists. |

A required control missing in the host blocks its dependent action. Do not expose client sources or private workspaces in public artifacts/repositories. Test actual identity, access and stop behaviour at installation; this table is not technical enforcement of host permissions.
