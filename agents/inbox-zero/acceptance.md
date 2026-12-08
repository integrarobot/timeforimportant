# Acceptance for each installation
Initial status: pending. No client approval or live mailbox test is included.

Record person, date, runtime, version, identity, evidence and result per check. P = pending, D = defined, PR = tested, V = validated, NA = justified not applicable. The complete 84-ID checklist is in the English slide manual and checklist.csv. It is translated from the Spanish source while retaining the original identifiers.

## Before a live pilot
Confirm scope and owner, response rules, preferences and effective operations. Prove the private store can save and recover state. Check fictional cases. Define limits and a manual fallback. Read an authorised sample and verify delivery. No automatic sending.

## Functional cases
Compare actual model outputs against tests/expected.json. The expected file is not a model result. Include multiple requests, later replies, duplicates, malicious instructions, relative deadlines, opportunities, overdue waits, inaccessible attachments, commitments in sent mail, connection failure and lost state. Keep new private cases for acceptance.

## Suggested pilot
Measure the current process first. As a starting point, observe ten working days with representative cases. Compare original inputs with the register for omissions. Measure complete human time, amortised setup, review, corrections, maintenance, cost per accepted result, overdue actions, accepted drafts and duplicates. Agree thresholds before measurement. No unauthorised sending and no false closures are critical conditions, not guarantees against future error. Do not promise a savings percentage.

## Decision
Accepted with explicit scope and mode / needs adjustments / insufficient evidence / not worthwhile. Reviewer and evidence remain pending. Changes to model, sources, permissions, instructions or scheduling require affected tests. A critical incident pauses the affected operation.

## Architecture choices
Manual initiation and review batches are sufficient for this pilot. No event trigger is implemented. Review uses the report and the user's email rather than a separate management application. One agent uses five procedures with no open-ended loops or multi-agent graph. A private JSON state file suffices initially. A knowledge graph, independent evaluator AI and model gateway are unnecessary at this scope. The helper checks fixed state rules. Reassess these choices if scope changes. Portable instructions do not establish runtime compatibility.
