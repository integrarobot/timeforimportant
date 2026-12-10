# Case Preparation 0.2.0
Read AGENTS.md. Use **case-preparation-intake** to scope and inventory selected sources, then **case-preparation-document-review** to check requirements and prepare the handoff. Both use the same exported case bundle, never separate case ledgers.

For the application, read application/README.md. The private runtime uses Node.js 24+ and authorised local storage. The browser demonstration uses fictional data and simulated identity. No connection is installed by loading these skills.

Recover the latest authorised private bundle; verify its schema, case scope, original integrity, sources and open work. Run `node scripts/case.mjs inspect /absolute/private/case.json` where an actual Node tool is available. The tool is read-only and treats exported decisions as supplied assertions, not live authorisation.

Use the source-linked method in references/method.md. Never approve for a person, send, sign, value property, change legal records or schedule work. Installation and use remain pending in validation.json. Product standard 1.0, procedure 1.1 and specification 0.4 apply. Common procedure: https://docs.google.com/document/d/1Eyygzqc6daPfbeg__yvQIBzojoYcvReVwrYcYBf4_nE/edit .

Created by [time for important ...](https://timeforimportant.com).

For a first application run choose **How this works**, then a fictional example in the browser edition or a new authorised case in the private edition. Follow Pending decisions; record working environment/reviewer check in Progress & corrections. Export a handoff, review-ledger CSV and private case backup. Reload before treating persistence as complete. See references/first-use-examples.md for correct and blocked outcomes.
