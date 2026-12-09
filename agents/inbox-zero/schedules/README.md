# Scheduling and review times
Downloading the package does not create tasks. Register them only after agreeing permissions, time zone and times and proving manual execution plus recovery in a fresh session. Do not activate the same workflow in three providers at once.

## Adjustable starting point
Two working-day batches, for example 09:00 and 16:00 in the agreed local zone, and a Friday review at 16:30. These are examples, not agreements. Define holidays, absences, ownership and an emergency channel. Use one state writer. If executions overlap, skip the later one and record why.

## Batch prompt
“Run Inbox 0 v0.2.0 with the agreed private configuration. Recover state and the resources you can actually read. Review incoming and sent mail in scope from the cursor with overlap, page through results and deduplicate. Also review open actions that are due. Read the latest thread. Apply the five skills. Deliver sourced priorities, drafts, waiting items and opportunities. Do not send, archive or mark read. Save state and the execution record, verify readback and declare coverage and failures. If state cannot be recovered or saved, stop mutations and report the problem. An empty result is not proof of full success.”

## Weekly prompt
“Recover all open Inbox 0 cases. Review your commitments, delegated work, waiting items and opportunities, and inspect sent mail within scope for omissions. Re-read current threads. Flag overdue items, missing review dates and differences between the sources and register. Propose next steps. Do not send messages. Save and verify state.”

## Registration evidence
Record the real task ID, provider, instructions, recurrence, IANA zone, next run, destination, authorised resources and status. Read back the scheduler. Verify a later execution and its output and saved state. A time inside a prompt or a promise to run is not registration. Record or notify failures, skipped runs and partial coverage. A daily manual check can detect missing executions.

## Stop and restart
Pause or delete the task by ID in the provider's panel. Check there is no active next run. Retain open cases for manual follow-up. Before restarting, test access and avoid creating a duplicate task.

## Continuity and stop evidence
Use validation/continuity-test.md C08-C09 and templates/installation-record.md. Record actual instructions and version, state revision before/after, destination receipt, completion/failure and the next registered run. Detect missing executions explicitly. A configured task alone cannot promote installation status. Stop future triggers and inspect active/queued runs in the actual scheduler before declaring the workflow paused. On restart recover pending work and verify there is exactly one intended schedule. No self-scheduling or event trigger is included.
