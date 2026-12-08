# Optional audit helper

Python 3.9+ standard library only. Run from the package directory:

```sh
python3 scripts/audit_case.py examples/fictional-case.json
python3 scripts/audit_case.py examples/fictional-case.json --output /your/private/location/appendix.v001.md
python3 -m unittest discover -s tests -v
```

The first command audits without writing. --output creates a NEW file exclusively and refuses to replace an existing review. Use a private path. Exit code 0 means structural checks passed, with any warnings still requiring review. Exit code 2 means invalid input, blocked evidence relationships or a file error. The helper is an optional tool, not a workflow scheduler or database.

It checks person/company identity, period and cutoff, criterion effective dates, versions and supersession, metric denominators, claim references, declared evidence status, human agreement references and stale review fingerprints. It preserves disputes as warnings and rejects disputed material presented as factual support. A manager_review record needs reviewer, date, decision_source and case_sha256 from the exact audited revision.

It cannot verify source truth, detect every sensitive passage or evaluative judgement in free text, authenticate a reviewer, enforce file access or determine legal suitability. A claimed human decision remains a supplied assertion. The workflow and human review retain those responsibilities. The helper never computes an employee rating, ranking or employment decision and never contacts a network service.
