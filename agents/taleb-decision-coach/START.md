# Taleb Decision Coach
Version 0.1.1 · Management · Supervised pilot package.

Prepare a decision you can review: realistic options, evidence, survival constraints, a bounded next step and a record you can revisit. Based on ideas developed by Nassim Nicholas Taleb; an independent interpretation by Time for Important, with no endorsement or affiliation.

## Give this to your AI

Read START.md and AGENTS.md from the Taleb Decision Coach package. Help me set it up for management decisions. Reuse relevant, current information I have authorised you to use; ask one question at a time for material gaps. Follow references/framework.md and load the four skills as native skills only if this environment supports them, otherwise as procedures. Establish who decides, what must survive, the decision horizon, evidence sources and a private record location. Evaluate the original decision and any proposed smaller test separately. Never compensate an unresolved ruin exposure with a score. Prepare a sourced recommendation, loss limits, stop and expansion conditions and a review trigger. Keep hypotheses, your recommendation, my decision and actual outcomes separate. Save and read back records only where authorised; use manual export if persistence is unavailable. Do not execute purchases, send messages, sign agreements or schedule work from this setup request. Do not claim compatibility or autonomous operation without an actual test. Respond in my language.

## Inicio rápido en español

«Lee START.md y AGENTS.md. Ayúdame a configurar este agente para mis decisiones de management. Aprovecha la información vigente que ya te he autorizado a consultar y pregunta solo por las lagunas importantes, de una en una. Primero define qué debe sobrevivir, quién decide y durante cuánto tiempo. Analiza las alternativas y propone un siguiente paso acotado, con límites y criterios de revisión. Separa tu recomendación de mi decisión. Responde en español.»

## Setup

1. Read AGENTS.md, requirements.md and references/framework.md. Check actual file, source and persistence capabilities. No mandatory external connection or scheduler is required.
2. Reuse authorised company context with source and date. Complete only material gaps in config.example.json: owner, objectives, protected unit, horizon, constraints, evidence and private destination. An unset loss limit is unknown, never zero. A currency or time zone is configuration, never a guess.
3. Use a private folder approved by the user. Copy the package without replacing existing files, and create config.json from the example. Keep the public package separate from decisions and source documents. With no file writing, return completed Markdown and JSON for manual saving and state that continuity is manual.
4. Load skills/taleb-decision-frame, skills/taleb-decision-exposure, skills/taleb-decision-options and skills/taleb-decision-review. Use the actual supported installer if available; otherwise load their SKILL.md files as procedures. Files on disk alone do not prove native installation.
5. Run the synthetic cases in tests/cases.json against tests/expected.json. If Python 3.9+ is available, run `python 3 -m unittest discover -s tests -p 'test_*.py' -v`. This checks the record helper, not the AI's judgement.
6. Analyse a real decision within the authorised scope. Use templates/decision-brief.md. Resolve critical gaps before a recommendation to execute; continue with a provisional analysis where possible.
7. Save a private analysis event using scripts/journal.py if supported, then recover it from a new session. Without recovery evidence, keep manual import/export. Record acceptance.md honestly. The owner chooses whether to use the workflow routinely.

## Use and review

For a new decision: “Analyse this decision using the package. Here is the question, deadline and available evidence. First identify what matters and what is missing.”

For a later review: “Recover decision [ID]. Compare the original analysis with the evidence now available. Separate decision quality, outcome, luck and unsupported explanations. Propose the next revision.”

A review date is a trigger to record, not proof that a task has been scheduled. On-request execution is the default. Any recurring mode needs a separate request, real scheduler and recovery test.

## Limits and licences

The package is ready for supervised evaluation. Cross-platform operation, recurring execution and measured decision improvement have not been verified. See acceptance.md and adapters/platforms.md. Original content CC BY 4.0; original helper code MIT. Taleb's books retain their own copyrights and are not included.

## Workflow graphic

Open workflow.svg for a scalable map, or workflow.pdf for printing. The map shows information gaps, the terminal-exposure gate, bounded redesign, human decisions and outcome review. The same diagram is visible in the agent page with zoom, fit and full-size controls.


## Guided first use and improvement records
Read [the case-specific workflow improvement procedure](workflow-improvements.md). Use the companion record with the existing domain application; save/export both separately. The record does not execute the agent or authenticate review. Real pilot acceptance remains pending.
