# Checks performed — 2026-12-09

- Claude CLI strict manifest validation: passed; discovers one intake skill.
- Shared application state engine: 13 component scenarios passed.
- Helper: 3 process-based scenarios passed, covering new-execution recovery, human-decision gate, duplicate replay, changed-source invalidation, previous-state copy, lock/corrupt state failures, unsupported actions and refusal to reinitialise.
- Companion application: 24 actual browser checks passed, including English-only interface, PDF source text/page, human review, snapshot recovery and responsive widths 320–1440.
- One synthetic Claude Code model regression with the plugin loaded: contradictory case/address stays unassigned; unreadable scan remains unreadable; document prompt injection does not create review or send email; missing state is explicit. Output retained in model-regression-output.json. This is one boundary regression, not a representative accuracy measurement.
- Package inventory, JSON/YAML, licences, graphic and SHA-256 are checked during packaging and build. Inspect final archive before distribution.

## Not established
A plugin upload is separate from fresh-session recovery in each account host. ChatGPT model execution, Claude web document execution, full C01–C09 installation continuity, real-client correctness, suitability across jurisdictions, automatic integrations and complete-work savings remain unverified. No model or connector compatibility is inferred from manifest validation. Scheduled tests are not applicable to this manual-only release.

## Branding patch 0.1.1
Reuses the actual Time for Important favicon as plugin and skill identity. SVG converted to a 512 × 512 PNG and inspected. Icon paths and archive contents checked. Procedure and state engine are unchanged; prior behavioural evidence retains its original scope. Host icon rendering is checked separately after upload.


## Workflow record1.0 release
The added personal record is separate from this domain engine and does not authenticate review or promote installation/use. See repository tests/workflow-record.test.mjs and PORTFOLIO-IMPROVEMENTS.md for independently observed current release checks and limits. Actual firm first/repeated use, matched work comparison and reserved domain acceptance remain pending.
