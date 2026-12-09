# State helper

Requires Python 3.9+. Run `python3 scripts/state.py selftest` for deterministic tests only. It does not evaluate an AI model or connect to email.

Use `validate --state PATH` to validate a state file. Use `apply --state PATH --batch BATCH.json` to merge a normalized batch the AI has prepared and reviewed. The batch includes `base_revision`, `account`, `cases`, `operations`, `coverage`, and `cursor`. A case requires id, account, thread_id, action, owner, source, last_message_id, message_at, state, next_action and review_at. Closed cases need resolution_evidence. A changed interpretation of the same message requires correction_reason. message_at uses normalized UTC ISO timestamps.

The helper uses a lock, revision check, temporary file, backup and atomic replacement on a local filesystem. Do not claim these mechanics for Drive or another remote store without an equivalent implementation and test. A lock left after a crash must be inspected before removal. The connector or agent remains responsible for complete paging, correct classification, authentic receipts, meaningful dates and permissions. These checks cannot prove the truth of content supplied by a model.

# Continuity and measurement components
Run `python3 -m unittest discover -s tests -p 'test_components.py' -v` from the package root. The continuity test starts separate Python processes and uses only disposable fictional state. It does not test the actual email, model or scheduler installation. Complete validation/continuity-test.md for that purpose.

Use `python3 scripts/measure.py PRIVATE_LOG.csv --setup-minutes N --amortisation-workdays D` for private observations. Read measurement.md first. The helper computes descriptive workload comparisons and exposes missing data or critical incidents. It never accepts a workflow for routine use.
