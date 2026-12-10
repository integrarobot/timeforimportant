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

## Mandatory evidence record for this version
Complete the private installation record and applicable C01-C09 continuity checks. Installation verification names the runtime, mode, version, reviewer, date and source scope. Scheduled mode must pass C08 and C09 with a real later run. A pending, failed or undocumented dependency prevents verification for that mode.

Use measurement.md to agree baseline, strata, units, thresholds and setup allocation before observation. Log source omissions, late actions, duplicates and accepted results, not just report quality. Zero unauthorised actions and zero false closures are critical pilot conditions. Any such incident pauses affected work. Passing them in a sample does not guarantee future safety. The metric helper never approves the installation or use.

Public validation.json stays pending for installation and use until reviewed, anonymised evidence supports an explicit scope. A private installation decision never implies platform-wide compatibility. A change to sources, model, procedures, permissions or runtime invalidates affected acceptance evidence until retested.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
