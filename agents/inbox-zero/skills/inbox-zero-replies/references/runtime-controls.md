# Runtime control record
Complete privately before enabling routine execution. Every control needs an owner, observed result, evidence and status: enforced / manual / unavailable. A value written in config.json is an instruction until the actual executor enforces it.

| Control | Required check |
| --- | --- |
| Identity and isolation | Check the account and per-business store. Deny access outside the agreed scope. Never share credentials or private memory between businesses. |
| Effective tool permissions | Restrict connectors to necessary operations. Test prohibited operations safely. A prompt-level refusal cannot prove denial. |
| Work and spend limits | Record the runtime-enforced time, volume, retry, concurrency and spend limits. If no spend cap exists, retain supervised mode with owner cost review. |
| Recovery | Persist progress outside the transient execution, retain the previous verified state and inspect uncertain writes before retrying. |
| Scheduling | Record trigger IDs and actual later results. Use one state writer. Expose skipped, failed or partial runs. |
| Stop | Disable all workflow triggers, check active/queued runs, cancel dependent work where supported and verify there is no next run. Revoke connector access when required. Keep pending work for manual follow-up. |
| Resume | Recheck access and recovery, restore only the intended trigger and verify no duplicate schedule. |

Use the least complex mode that passes these controls. Self-scheduling and additional channels remain out of scope unless separately designed, authorised and tested.

## Inbox 0 pilot boundary
The person sends every reply. Sending, deletion, archiving, read-status changes, unsubscribing, payments and external commitments are outside this pilot. Prefer an email connector with read-only effective permissions. Optional mailbox draft creation must have a separate scoped grant. A broad connector that cannot enforce this separation requires supervised sessions and recorded manual control. Do not call it protected unattended execution.

Default suggested limits remain 50 threads, 15 minutes, one writer, one transient read retry and zero blind write retries. Confirm or change these with the owner and record what the runtime actually enforces. No webhook or self-scheduling implementation is included. Two daily batches remain an adjustable proposal until agreed and tested.


## Workflow improvement record1.0
Apply the case-specific workflow-improvements.md alongside this block. Preserve source/authority gates, original100 criteria and common procedure1.1. Guide first use, classify handoff/corrections, review actual evidence, declare/recheck environment, freeze independent evaluations, compare complete work and preserve failed/abandoned cases. Private observed first/repeated use and supported downstream receipt remain necessary; templates do not promote assurance.
