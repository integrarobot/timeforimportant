# Payroll Change Pack — method 0.1.0

1. Confirm payroll period, cutoff, authorised employees, currency, current request versions, supporting evidence and approval authority. Exclude bank details from the public template; do not infer pay entitlement.

2. Match stable change references, employee IDs, recurring versus one-off treatment and effective dates. Detect duplicate references before any candidate handoff; flag off-period or after-cutoff requests for the administrator.

3. Check explicit current-version approval, approver, decision provenance, amount precision and supporting source. Approval of an old version is stale. Never invent tax, proration, deduction or net-pay rules; preserve negative corrections as signed amounts without applying them.

4. Assemble a review-only pack with candidate records and blocked exceptions. The payroll administrator checks original approvals and executes authorised changes in payroll. A prepared pack is neither a payroll import nor payment evidence; no aggregate payable total is issued.

Critical failure: Passing duplicate or stale-approved changes as ready, calculating unsupplied payroll rules, or claiming payroll/payment executed.

All conclusions remain within the reviewed source coverage.
