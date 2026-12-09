# Agent delivery standard
Version 1.0, adopted 9 December 2026 by Javier Martín for Inbox 0 and every future package or release.

## Responsibility and outcome
Define one bounded business responsibility, its owner and a measurable outcome. Document the current process, the proposed process and the work shifted to people or other systems. Select the least complex execution mode that meets the need. Manual batches are a valid starting mode. Self-scheduling, event triggers, multiple agents and additional channels require a demonstrated need and a separate test. Listing-only directory concepts remain exempt until package development begins.

## Three independent evidence stages
1. Package available: a reviewed, versioned bundle exists and its contents, documentation, download and checksum have been checked. This establishes distribution only.
2. Installation verified: a named version works in a specific runtime, account scope, model and mode. A fresh execution recovers and updates private state, handles replay without duplicate actions and reaches its intended destination. Scheduled mode also requires a later scheduled execution. Evidence includes date, reviewer and resource scope. Keep personal details and raw evidence private.
3. Use validated: the process owner accepts a representative pilot against criteria agreed before observation. Include baseline workload, omissions, total human time, corrections, upkeep and service cost. An installation test alone cannot establish this stage.

Use validation.json in each package to record these stages. Pending or failed stages stay visible. Public evidence must be anonymised and reviewed. Local installation records never promote the public package automatically. The website displays the recorded stage and scope, and defaults to unverified when evidence is absent. Available is a download status, never a production guarantee.

## Continuity acceptance
Supply a reproducible installation protocol based on standards/agent-v1/continuity-test.md. Test one completed run, a closed session and a fresh execution, an unresolved item with no new input, repeated input, an interrupted save, an unavailable or corrupt store and a source changed after a draft or approval. Check actual sources and destinations. Record expected and observed behaviour, receipts and failure points. Passing deterministic file tests does not establish model, connector or scheduler compatibility.

## Memory and corrections
Separate configuration, confirmed knowledge, case state and execution records. Store only necessary information with provenance, date, scope, retention and a responsible writer. A correction starts as a proposal. Record the original issue, proposed change, evidence, scope, owner decision, affected versions, regression results and rollback. A confirmed personal preference may update that person's knowledge. Workflow or instruction changes require a versioned revision and affected tests before adoption. Never learn across customers using private content. Do not autonomously expand authority or change success criteria.

## Measure complete work
Agree the unit and workload strata before the pilot. Measure human execution, review, correction, upkeep and setup, with an explicit amortisation horizon. Compare like work and expose unmatched or partial coverage. Include quality and incident counts and cost per accepted result. A negative saving remains visible. Report measurements as observations, with their population and period. Do not infer causation or promise a percentage from an uncontrolled pilot. The person decides accepted / adjust / insufficient evidence / not worthwhile.

## Runtime controls
Separate reasoning from execution infrastructure. Declare the actual identity, data access, permitted operations, queue or single-writer rule, limits, retries, recovery and stop mechanism. Enforce consequential permissions and spending limits in the connector, runtime or gateway where possible. Instructions and JSON settings alone are not enforcement. Record each control as enforced, manual or unavailable and test its boundary. If a necessary control is unavailable, limit the mode to supervised work or block the dependent operation. Keep secrets outside prompts and public files. Stopping must disable future triggers and address active work, not just close a chat.

## Release gate
Every future available package must include START.md, AGENTS.md, validation.json, acceptance.md, runtime-controls.md, templates/installation-record.md, templates/feedback.json, templates/pilot-log.csv, validation/continuity-test.md and tests/RESULTS.md, plus its process-specific resources and the existing four-part manual and reviewed diagram requirements. Declare standardVersion and assuranceFile in catalogue package metadata. Tests/RESULTS distinguishes checks performed from pending model and live tests. Keep all private acceptance fields pending in the public template. Record changes in CHANGELOG.md, update the manual and website, run affected regression checks, build and inspect the download. Keep released ZIPs immutable.

Build validation enforces these requirements for future releases. The exact existing Inbox 0 0.2.0, Taleb Decision Coach 0.1.1 and Performance Reviews 0.1.0 releases remain historical exceptions until their next revision. This grants no validation status and exempts no later version.

## Basis
The owner adopted this standard after reviewing [LangChain's Building Persistent Agents](https://www.langchain.com/blog/building-persistent-agents). This is a product requirement and test protocol, not an endorsement of a vendor or an obligation to adopt LangSmith. It extends the existing requirements, checklist, operating template and workflow diagram. No hosting or paid execution service is introduced.
