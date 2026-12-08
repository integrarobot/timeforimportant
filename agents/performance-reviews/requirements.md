# Requirements and process ownership

## Before and after
Before: the manager searches for annual goals and notes, tries to reconstruct the year, drafts the review and tracks follow-up manually. This is a proposed generic baseline, to confirm during setup.
After: the agent assembles a source-linked dossier and draft conversation, while the manager checks evidence, assesses the person, hears their response and agrees development actions. Measure gathering, review, correction and maintenance effort together before claiming improvement.

## Roles and authority
The process owner (HR or the business owner) owns policy, criteria, access and retention. The manager owns the assessment and conversation. The employee contributes their account and may disagree. The agent prepares and maintains records in its authorised scope. A technical owner checks actual integrations and recovery. One person may hold more than one role.

## Microtasks
| ID | Input | Work and mechanism | Output | Check and owner |
|---|---|---|---|---|
| M1 | Policy, role, period, permissions | Intake and guided gap interview | Config and unresolved dependencies | Owner confirms rules and destinations |
| M2 | Authorised documents and records | Retrieve, verify identity, dates and versions | Source manifest and coverage | Agent declares access failures |
| M3 | Manifest and agreed criteria | Interpret observations, separate accounts, deduplicate | Evidence matrix without ratings | Every factual statement has source IDs |
| M4 | Matrix, role changes, employee perspective | Examine gaps, contradictions and bias risks | Questions and limitations | Manager resolves or preserves uncertainty |
| M5 | Reviewed matrix | Draft brief, conversation and development options | Private draft | Manager assesses and checks originals |
| M6 | Human statements after meeting | Record assessment, acknowledgment and agreements separately | Action plan and disagreements | Named reviewer, actual decision source |
| M7 | Last valid revision and new evidence | Recover, compare and append revision | Current case with history | Read back and verify scope |

## Minimum configuration
Company ID; opaque case ID; employee ID; role and changes; review period; evidence cutoff; criteria version and effective dates; authorised manager; permitted sources and account; private output; access/retention rules. No default rating scale or employee ranking. Use the existing company method. Generic optional prompts cover work quality, delivery against agreed goals, collaboration, service and learning, but create no standard or score.

## Capabilities
Manual text/files mode needs an AI able to follow these procedures and inspect supplied evidence. Private read/write plus a separate-session recovery test are necessary for persistent mode. Read-only access to documents or HR records is optional, uses the company's own account and requires source-level permission. Python 3.9+ is optional for the audit helper, with no external dependencies. No email, payroll, HRIS write or scheduler is required.

## Trigger and completion
Default trigger: the manager requests preparation for a named annual cycle. A complete preparation produces a draft with coverage, evidence, gaps and questions for the named reviewer. It never means the assessment or conversation is complete. Case completion needs actual conversation evidence and explicit confirmation of the resulting record. Open action plans continue until verified, superseded or closed by the owner with a reason.

## Exceptions and stop conditions
Ambiguous identity blocks association. Missing criteria blocks comparison to a standard. Inaccessible sources leave coverage partial. A policy conflict needs the authorised owner. Serious allegations go to the agreed HR process. A saving failure preserves the previous revision. A cross-company mix or unauthorised destination stops the affected flow immediately. Public examples remain fictional.
