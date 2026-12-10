# Valuation File Intake · agent 0.1.1

**time for important ...** — more time for professional judgement.

This is the supervised agent plugin for receiving and preparing valuation case documentation. The companion browser application is separate. All product materials and generated outputs are in English. Original quoted documents can retain their own language.

1. Install this plugin using the host's supported plugin upload. Claude reads `.claude-plugin/plugin.json`; ChatGPT reads root `plugin.json`. Each discovers `skills/valuation-file-intake/SKILL.md`.
2. Start: **Prepare this valuation case file. Read the intake skill, recover my latest private snapshot, and show sources, missing documents, uncertainties and proposed next steps. Do not send anything or approve documents on my behalf.**
3. Supply the case register, approved checklist with source/version, selected documents and current snapshot. Use the fictional example before a real client case. Check your firm's permissions and data handling before supplying client records.
4. Review the agent's proposals. Confirm case associations, applicable requirements, version decisions and original-document reviews explicitly. The agent records your decision; it does not replace the valuer.
5. Retain the handoff and a private workspace snapshot. Reopen in a fresh execution and run the applicable continuity tests. Installation does not establish validated use or savings.

## Optional deterministic helper
Requires Node.js 22+ and explicit access to a private directory. No dependency installation, network access or connectors are required. The helper is an optional component, not a tool automatically provided by installing the skill.

`node scripts/intake.mjs --state /absolute/private/workspace.json --request /absolute/private/request.json`

A request is JSON with `action` and `input`. Actions: `init` (new path only), `create-case`, `requirements`, `receive-text`, `inspect`, `review-document`, `choose-version`, `exclude-document`, `prepare`. Use returned IDs, never guess them. Requests that record human decisions require `humanDecision` with the person's `reviewer`, exact `decisionSource`, and `confirmed: true`. That is a recorded assertion, not identity verification or a permission boundary. For live originals use the agent's source register; the helper only imports supplied UTF-8 text strings and does not extract PDFs. Use the browser application for supported text PDFs or the host's real document-reading tools with coverage stated.

See `examples/requests.json`, `requirements.md`, `checklist.csv`, `operating-instructions.md`, `runtime-controls.md`, `validation/continuity-test.md` and `Valuation-File-Intake-workflow.svg`. No automatic email, original-file archive, shared database, background process, scheduler or property-value calculation is installed.

Created by [time for important ...](https://timeforimportant.com).


## Guided first use and improvement records
Read [the case-specific workflow improvement procedure](workflow-improvements.md). Use the companion record with the existing domain application; save/export both separately. The record does not execute the agent or authenticate review. Real pilot acceptance remains pending.
