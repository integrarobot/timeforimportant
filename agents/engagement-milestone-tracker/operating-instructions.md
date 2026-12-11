# 03 Operation

Use the skill to read authorised originals and prepare the team/deadline report and handoff. The optional helper reads a verified structured input; it does not read documents, select personnel, update calendars, send reminders or approve audit work.

## Optional Python helper
Python3.10+ standard library only. From the package directory:

```
python3 scripts/team_schedule.py examples/team-input.json --previous examples/planning-workspace.json --out /PRIVATE/NEW/team-workspace.json
python3 scripts/team_schedule.py /PRIVATE/current-team-input.json --previous /PRIVATE/team-workspace.json --out /PRIVATE/NEW/team-v2.json
python3 scripts/team_schedule.py /PRIVATE/team-v2.json --resume
```

Replace paths with authorised private locations, existing parent and new filename. Never put real client or staff data in this public package. `--previous` is optional for an explicitly incomplete initial draft; without planning, mapped planning refs must be null and missing plan is flagged. All included source texts, dates and people are fictional. Coverage/eligibility/progress fields are supplied assertions to verify, not authentication.

Input fields match examples/team-input.json. `as_of` is an explicit local ISO calendar date; `timezone` must be a recognised timezone. The helper does not consult the clock. Date-only deadlines are due today on that date and overdue the following local date; it assumes no weekends, holidays, workday length or legal rules. It does not detect clock-time appointment overlaps. A backwards as-of update is refused; use a separate clearly historical workspace. Advancing as_of recomputes findings without marking tasks complete.

Team IDs/role tags/eligibility are job-relevant supplied records; no private HR reasons. Availability is net hours per person/day after other commitments, with a current readable source. Missing/null/unread availability is unknown. A duplicate person/day capacity is refused. Allocations sum all supplied hours by person/day; past rows remain labelled historical. Comparing a future/as-of allocation sum with remaining_hours is a reconciliation check, not an estimate or guarantee. Existing rows cannot silently disappear: retain them and explain retirement/cancellation privately. The24-hour input ceiling is a data bound, never a lawful/approved shift.

Tasks link planning milestones, proposed owners/reviewers, supplied reviewer/separation requirements, baseline/current dates, dependencies, remaining estimate, reported status and evidence. An unknown required role or manager eligibility needs review; no autonomous assignment occurs. Completion/cancellation needs both current readable progress source IDs and a manager record for a supported report; even then it is only reported-closed-subject-to-review, not authenticated audit clearance. Unsupported closure stays pending/overdue. Supported predecessor reports can be shown as no unresolved prerequisite subject to manager review; the helper never starts dependent work. Baseline dates persist through changed dates so a delay cannot be erased by editing a due date.

The shared tfi.audit-workspace/1 state adds modules.audit-team-schedule and preserves upstream roll-forward/planning plus inert other modules. Bundled validators are unchanged planning0.1.0/roll-forward0.1.1. Stale planning must be fixed by the planning agent first. Changed planning invalidates schedule review and blocks normal --resume until rebuilt with current planning. Each new schedule stores its upstream snapshot/hash, original baselines and source-linked findings. Human notes are unverified/needs-review, never authenticated approval. All assignments remain proposed and ready_for_use false.

Save-new uses exclusive creation, flush and exact read-back. Existing paths are refused. An interrupted write may leave a partial new file; recover the preceding safe snapshot after validation, not by overwriting. One writer, firm-controlled private permissions/retention. If no file/Python tools exist, use the method/templates and provide a copyable or downloadable snapshot with saving unverified. No individual artifact/application exists.

Complete actual-host C01-C09 using the installation record, including new execution, quiet work, replay, interruption, inaccessible/corrupt state, changed sources and stopping. Component tests do not establish native model interpretation, source authenticity, operational installation or firm acceptance. Freeze firm criteria and reserved cases before a parallel pilot; count preparation/review/correction/transfer/upkeep, failed cases, setup and cost. Preserve negative savings. Corrections need evidence, owner decision, scope, versions, regression and rollback. Stop active host work and future manual invocations; no monitoring trigger, reminder or schedule is installed by this package.
