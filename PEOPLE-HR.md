# People & HR: ten supervised agents and applications

Agent packages: 0.2.1. Companion applications: 0.1.1. English product content. Original content CC BY 4.0; original software MIT.

These are manual, supervised procedural skills with separate deterministic browser applications. The applications check supplied structured records; they do not extract documents or call an LLM. The agent can help prepare those inputs using the actual authorised tools of its host. No HR-system connection, payroll write, messaging, provisioning or scheduler is bundled.

| Agent | Bounded responsibility | Application |
| --- | --- | --- |
| [Performance Reviews](https://timeforimportant.com/agents/performance-reviews/) | A sourced annual evidence brief, conversation guide and explicitly agreed development actions. | [Open](https://timeforimportant.com/assets/apps/performance-reviews/index.html) |
| [Variable Pay Goals](https://timeforimportant.com/agents/variable-pay-goals/) | Documented incentive goals and exact linear payout scenarios for human approval. | [Open](https://timeforimportant.com/assets/apps/variable-pay-goals/index.html) |
| [Onboarding Checklist](https://timeforimportant.com/agents/onboarding-checklist/) | A source-linked induction task board with owners, dates and evidenced completion. | [Open](https://timeforimportant.com/assets/apps/onboarding-checklist/index.html) |
| [Leave Coverage Planner](https://timeforimportant.com/agents/leave-coverage-planner/) | Leave scenarios compared with explicit role, shift and minimum-coverage rules. | [Open](https://timeforimportant.com/assets/apps/leave-coverage-planner/index.html) |
| [Training Needs Brief](https://timeforimportant.com/agents/training-needs-brief/) | Role requirement gaps and proposed learning actions, separated from competence certification. | [Open](https://timeforimportant.com/assets/apps/training-needs-brief/index.html) |
| [Recruitment Coordination](https://timeforimportant.com/agents/recruitment-coordination/) | A hiring logistics board with missing records, interview conflicts and unsent coordination drafts. | [Open](https://timeforimportant.com/assets/apps/recruitment-coordination/index.html) |
| [Offboarding Checklist](https://timeforimportant.com/agents/offboarding-checklist/) | An exit coordination board with asset, access and record handoff evidence. | [Open](https://timeforimportant.com/assets/apps/offboarding-checklist/index.html) |
| [HR Policy Navigator](https://timeforimportant.com/agents/hr-policy-navigator/) | Cited approved policy passages, applicability limits and unresolved questions for HR. | [Open](https://timeforimportant.com/assets/apps/hr-policy-navigator/index.html) |
| [People Records Check](https://timeforimportant.com/agents/people-records-check/) | A staff-record discrepancy register preserving original values and correction provenance. | [Open](https://timeforimportant.com/assets/apps/people-records-check/index.html) |
| [Payroll Change Pack](https://timeforimportant.com/agents/payroll-change-pack/) | An evidence register of payroll change requests, approval gaps and duplicate references. | [Open](https://timeforimportant.com/assets/apps/payroll-change-pack/index.html) |

## Evidence and limits

Every package includes the four documentary blocks, its own semantic workflow, 100-criterion template, G0–G5 records, runtime limits, continuity protocol, correction review, acceptance contract, measurement template and four runnable component tests. Performance Reviews preserves its supplemental original annual-case audit. The historical 0.1.0 ZIP is unchanged.

Checked: 78 HR component tests, 46 existing Node checks, 61 Python checks, 40 bundled package checks, the website build, archive members and SHA-256 checksums. Chrome synthetic flows cover all ten applications; replacement confirmation and copyable JSON support artifact hosts that block browser confirmations or downloads. These checks are development/distribution evidence.

Pending: full host C01–C09, effective controls in a real HR installation, agreed held-out business acceptance and a representative parallel pilot. No legal compliance, production compatibility, measured saving or employment outcome is claimed. Account uploads, account installations, public artifact access and Explore inclusion are recorded separately. No employee data or completed private business records belong in this repository.

## Rebuild and check

```sh
python3 tools/people_hr_suite.py
node --test tests/people-hr-suite.test.mjs
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 tools/build.py
```

Run each package’s `node --test tests/test_application.mjs` after unzipping. Release only after review using `python3 tools/people_hr_suite.py --release`; immutable archive differences require a new version.
