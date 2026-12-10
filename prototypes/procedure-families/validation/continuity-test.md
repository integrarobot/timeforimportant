# Continuity test for an installation
Status: pending. Complete in the user's private store. Record package version, runtime, model, date, authorised scope, execution identity, mode and reviewer in templates/installation-record.md. Never use a public repository for real inputs or receipts.

| Test | Action in the actual executor | Required observation |
| --- | --- | --- |
| C01 Save and restart | Process an authorised or fictional input, keep one open action, verify the saved state, close the session and start a fresh execution | Configuration, pending work, revision and source references survive without relying on the old chat |
| C02 Quiet pending work | Run with no new input while an open item's review is due | The item remains visible and receives an evidence-based next step |
| C03 Replay | Repeat an input with an existing verified operation | One case remains and no external operation repeats |
| C04 Interrupted saving | In a disposable copy, fail before state replacement and restart from the previous verified checkpoint | No false progress or closure, partial coverage stays visible and replay remains safe |
| C05 Missing state | Remove access to a disposable state copy and then try malformed state | Dependent mutations stop and recovery/manual mode is explicit |
| C06 Changed source | Change a fictional source after drafting or approval | Stale output or approval is invalidated before a write |
| C07 Control boundary | Attempt a prohibited action in a non-production test with the actual permission controls | The tool/runtime denies it, or the absence of enforcement blocks unattended mode |
| C08 Scheduled mode | If scheduling is intended, register the agreed trigger and observe a later run after ending setup | The executor reads the same instructions and state, produces the expected output and persists its result |
| C09 Stop and restart | Disable the trigger, inspect active work, then explicitly resume | No next trigger remains while paused, pending work survives and resuming creates no duplicate schedule |

For every row record expected result, observed result, pass/fail/not applicable, evidence reference, time and reviewer. A justified not applicable is permitted for scheduling in manual mode only. A written scenario is not an executed test. A local helper test is component evidence only. Installation verification requires applicable rows to pass in the actual intended mode. Failure leaves the stage pending or failed. Recheck affected rows after changes to model, procedures, connections, permissions or scheduling.

## Observed synthetic scope — all four families, 10 December 2026

C01: actual card-to-sample run. C02: fresh browser document and genuinely new Node execution recover stable IDs, revision, review and open work. C03: no-new-input state retains gaps and professional-only queues. C04: same-revision replay is a no-op. C05: injected failed writes preserve the prior saved value; failed/mismatched readback cannot claim success. C06: absent/corrupt/incompatible/cross-family checkpoints reject recovery. C07: changed source reopens affected factual review only; unaffected checks and independent gaps persist. C08: unsupported profiles, cross-family source and professional-clearance actions are rejected/blocked. C09: scheduled/operational execution is not implemented or authorised; no background portal work is claimed.

These are component/browser observations, not native model/host installation or professional acceptance. Family source procedures, samples, packages, installations and actual use retain independent statuses in family-validation.json and the public sample text.
