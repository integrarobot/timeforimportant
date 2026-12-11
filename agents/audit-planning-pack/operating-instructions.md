# 03 Operation

Read the skill and inspect authorised originals with actual host file tools. Produce a source-linked draft using the strategy/plan and handoff templates. The helper is optional: it takes a person-verified structured input and does not read documents, classify audit risk, assess evidence sufficiency or approve a plan.

## Optional Python helper
Python3.10+ standard library only. From the package directory:

```
python3 scripts/planning.py examples/planning-input.json --previous examples/roll-forward-workspace.json --out /PRIVATE/NEW/planning-workspace.json
python3 scripts/planning.py /PRIVATE/current-planning-input.json --previous /PRIVATE/planning-workspace.json --out /PRIVATE/NEW/planning-v2.json
python3 scripts/planning.py /PRIVATE/planning-v2.json --resume
```

Use actual authorised private paths with an existing parent directory and new output filename; never place real client data inside a public package. `--previous` is optional for an initial planning draft. If absent, the helper reports the missing roll-forward, not an absence of prior issues. The examples and included texts are wholly fictional. Source `read` fields are recorded assertions; verify them against the actual originals.

The input contract has exactly the fields in examples/planning-input.json. Use null for unknown optional values, empty arrays for no supplied records, source IDs/versions/locators for traceability and complete inventories on updates. Engagement identity is the same as the prior agent. Current sources must match the current reporting period; historical sources stay historical. Prior-document references must resolve against the supplied roll-forward. A coverage or acceptance field does not authenticate approval. Do not treat unknown risk assessment or unavailable staff as complete. Risk/procedure links, missing nature/timing/extent/owner, milestone dependencies, source coverage, preliminary conditions and materiality arithmetic are preparation checks, not audit decisions. Materiality only recomputes an expressly supplied benchmark and percentage; there is no default benchmark, percentage, risk score, sample size or approval. A different supplied amount is a question for the auditor, not automatically replaced.

State uses tfi.audit-workspace/1, shared engagement identity/revision and modules.audit-planning. The prior modules.roll-forward is validated by the unchanged bundled roll-forward0.1.1 helper and preserved; other modules remain inert. The planning module stores its upstream snapshot/hash so a changed prior file blocks normal resume. Rebuild with the actual updated prior module; prior planning notes become needs-review. Changes invalidate affected review; every helper output remains proposed and ready_for_use false. Existing planning source/context/risk/procedure/resource/milestone records cannot silently disappear in an update; retain them and explain retirement/exclusion proposals in human notes. The helper does not implement authenticated review or close findings.

New saves use exclusive creation, flush and exact read-back. Existing paths are refused. An interrupted write may leave an unusable partial new file; preserve the preceding safe version, validate before recovery and never overwrite on retry. One writer, private storage permissions/retention controlled by the firm. If the host cannot use Python/files, provide a copyable/downloadable snapshot and explain that saving/read-back is unverified. No connector, scheduler or individual application is bundled.

Use the installation record and full C01-C09 in the actual host, including fresh execution, quiet open work, replay, interruption, inaccessible/corrupt state, changed sources and stopping. Development synthetic checks do not prove model interpretation, connector permissions, complete host installation or real-firm acceptance. Before a pilot agree the acceptance contract; record complete preparation/review/correction/transfer/maintenance and cost, including negative savings. Maintain corrections as evidence-backed proposals with owner decision, versions, regression and rollback. Stopping means stopping active host work and future manual invocations; no background trigger exists here.
