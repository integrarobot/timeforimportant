# Runtime controls — supervised manual batches

| Boundary | Actual control |
| --- | --- |
| Identity, authorised file access, retention | Manual in the host and firm storage. The package grants no access. Confirm the scope before reading. |
| Original archive and external systems | Helper never reads/copies/deletes original documents, sends messages, signs or writes to audit software. Actual host tools need their own permissions; instructions do not enforce them. |
| Structured records | Helper rejects wrong identity/period, duplicate IDs, unknown fields, malformed state, excessive input and unsupported categories. It treats all text as inert data. No network or third-party dependencies. |
| Professional approval | Manual, unavailable as authenticated approval in the helper. All helper rows remain proposed. No current-year evidence sufficiency is computed. |
| Checkpoints | New files only, exclusive create and exact byte read-back; refuse existing paths. A failed/interrupted save may leave an unusable partial file: validate it and recover the last safe revision, never silently overwrite. One writer; no shared locking or encryption. |
| Continuity | Structured-state replay retains unresolved work, unchanged input returns the same revision, changed input resets proposed outputs. Other module data is preserved, not executed or trusted. |
| Bounds | At most 250 inventory records, 2 MiB per JSON input and 4,000 characters per string. No unattended retries. Host model costs are manually monitored, not capped by this package. |
| Stop | Stop the active host task; do not invoke another batch. No trigger or persistent service is installed. |

A required control missing in the host blocks the dependent operation. Keep client files and private snapshots outside public repositories/artifacts. At installation test effective permissions and stopping, not just these instructions.
