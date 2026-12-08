# Optional private journal helper

Python 3.9+; no dependencies. Run the tests first. The helper validates event structure, preserves original events, rejects conflicting IDs, reads back saves and refuses declared execution with unresolved terminal exposure. It does not assess truth, enforce external permissions, authenticate the human actor or establish the quality of containment evidence.

Copy templates/analysis-event.json to an event file in the user's authorised private workspace. Replace every placeholder with actual values. Keep missing loss bounds as null. Use the actual timestamp with timezone. Add sources and a supported rationale; do not change unknown to contained just to pass validation.

```sh
python 3 scripts/journal.py append --state /private/path/decisions.json --event /private/path/event.json
python 3 scripts/journal.py show --state /private/path/decisions.json --decision DECISION-ID
python 3 -m unittest discover -s tests -p 'test_*.py' -v
```

The first append creates the journal. Identical repeated event IDs are no-ops; conflicting versions require a new event ID. Human decisions are separate events with actor `human:<owner>`, a statement and its real source. The tool checks the record format, not whether that statement is genuine. Outcome and review events require sources and an existing decision.

Writes use an exclusive lock, a previous-state copy and replacement through a temporary file in the destination directory. A crash or failed save requires checking the current and .previous copies; choose a valid recovery deliberately and retain evidence. Do not remove a lock while another writer may be active. Unsupported or corrupt state is never silently reinitialised.

To move platforms, export the latest private journal and configuration through an authorised channel. Verify a new session can recover them. If Python is unavailable, preserve the same event distinctions in Markdown or JSON and label continuity manual. The public package is never the private state location.
