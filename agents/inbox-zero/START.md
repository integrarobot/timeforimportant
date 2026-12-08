# Inbox 0
Version 0.2.0, 8 December 2026. A package for supervised setup and evaluation. Operational compatibility with ChatGPT, Claude and Gemini has not yet been verified.

## The outcome
An actionable email report, reviewable reply drafts and a recoverable register of commitments, waiting items and opportunities. Reading or archiving a message must not make unfinished work disappear.

## Give your AI this instruction
Read START.md from the Inbox 0 package and help me set it up. First reuse current, authorised information about my work. Ask one question at a time only for the gaps that matter. Check what this environment can read, save and schedule. Create a private Inbox-0 folder for configuration, skills and persistent state without overwriting existing files. If you cannot write files, explain the limit and give me the files to save. Install the five skills using my platform's real mechanism, or load them as procedures and say which you did. Begin with fictional cases, then review a batch of email I authorise and prepare the report and drafts. Do not send email. Before scheduling, prove that a new execution can recover and update the state and access the same sources. Register tasks only with the agreed times, time zone and permissions, then check a later execution. Do not claim a capability is installed or running without evidence.

## Guided setup
1. Read AGENTS.md, references/method.md and adapters/platforms.md. Check actual capabilities rather than assuming them from a product name.
2. Reuse relevant, current information from authorised sources for this person or business only. Record source, date and uncertainty. Use config.example.json to identify gaps. Ask one unresolved dependency at a time: accounts and scope, owner, response rules, priorities, schedule and private destination. Reuse answers that cover later questions. Never request credentials in chat.
3. If file access is available, agree a private Inbox-0 location and create it without overwriting existing files. Copy package resources, create config.json from its example, and initialise state/state.json from state/example.json. Separate configuration, reference knowledge, case state and execution logs. With a remote store, verify read/write from the actual executor. Without writing, offer manual state import/export and disclose that continuity is not automatic.
4. Load the five skills through a supported native skill mechanism. Otherwise attach or load the SKILL.md files as explicit procedures and identify that mode accurately. Files existing on disk do not prove native installation.
5. Test the fictional cases in tests/cases.json against tests/expected.json. If Python 3 is available, run scripts/state.py selftest. Record whether an AI model actually ran or only the deterministic helper was checked.
6. With permission, read a real sample within the agreed account, folders and period. Verify that the report reaches its private destination and state can be saved and read back. Mailbox draft creation needs separate effective permission. Read-only mode delivers drafts in the report. Do not send, archive or change read flags in this pilot.
7. Open a new session and recover configuration and open cases. Verify the scheduled executor's resources separately, including state read/write. Keep manual mode if it cannot recover state or avoid duplicates.
8. Agree actual review times, IANA time zone, working days and notifications. Use schedules/README.md to create tasks only after the manual and recovery tests work. Read back real task IDs, recurrence and next execution. Verify a later scheduled run and its saved output. Call a reminder a reminder.
9. Complete acceptance.md. A first successful example is not operational acceptance. The process owner reviews original inputs as well as outputs and decides whether the workflow justifies routine use.

## Daily request
“Process the authorised batch using config.json. Recover state/state.json first. Review incoming and sent threads within scope and open items due for review. Deliver the report, drafts and updated state. Declare coverage and inaccessible sources. Do not send email.”

## Pause and recovery
Pause the tasks in the provider's scheduler. Retain the latest verified state and previous copy, revoke access where appropriate and follow the action list manually. On return, recover from the last safe checkpoint. A proposed operation is never evidence that it happened.

## Files and licences
The English slide manual, detailed workflow and five procedures are included. Content is CC BY 4.0, original code is MIT. See LICENSE.md and LICENSES/. Average is provided under its included OFL licence. No Times New Roman font file is distributed.
