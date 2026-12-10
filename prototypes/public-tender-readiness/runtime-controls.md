# Actual controls — static sample 0.1.0

| Control | State | Boundary |
|---|---|---|
| Source/input scope | Enforced in public UI | Only embedded fixtures; no upload/import/file picker/URL collector. Source packets are allowlisted in core. |
| Outbound application connections | Enforced by page CSP | connect-src none, form-action none, no backend/actions. Static navigation and ordinary asset requests remain. |
| Human review identity | Manual / unauthenticated | Fictional reviewer selector. Not a signed, authenticated or enterprise decision. |
| Jurisdiction | Enforced comparison gate | All buyer fields explicitly selected; only exact sample context passes. Bidder country independent; cross-border equivalence manual. |
| Lot scope | Enforced | Common + explicitly selected lots only in matrix, gaps and matrix CSV. |
| Revision controls | Enforced for fixture packets | Changed row invalidation, no-op replay, stale/conflicting block, wrong-procedure rejection. |
| Single writer / continuity | Scoped browser control | Expected checkpoint comparison + write/readback; other-tab mismatch rejects save. Browser storage is not a transactional enterprise database. |
| Data integrity | Scoped schema/version validation | Bad checkpoints rejected; stale review tokens do not count as approved. No fabricated file hash. |
| Consequential actions and spending | Unavailable | No submission/email/signature/payment/account connector, triggers, clocks or scheduler. |
| Stop / rollback | Defined | Stop clicking, preserve export, close page. No pending queue. Revert PR through existing CI; never mutate released ZIPs. |

The agent's prose is not a permission barrier. A real tender and real firm require separately reviewed host identity, isolation, source rights, expert rules, evidence custody and actual installation tests. No approval in this demo establishes legal compliance or a bid decision.
