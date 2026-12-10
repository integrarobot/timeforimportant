# Procedure 1.1 gates
Common procedure: https://docs.google.com/document/d/1Eyygzqc6daPfbeg__yvQIBzojoYcvReVwrYcYBf4_nE/edit?usp=drivesdk

| Gate | Decision / evidence / owner / date |
| --- | --- |
| G0 | Build a limited supervised prototype from public sources; England APIs available; Spain public-browser facts support a manual workspace, with no private manuals required. Specialist acceptance pending. Prototype author, 2026-12-09. |
| G1 | Prototype criteria in acceptance.md, including strict Spain evidence separation and review controls; held-out enterprise population, thresholds and approver not agreed. Process owner pending. |
| G2 | Package review depends on tests/RESULTS.md, build, archive and UI checks. Package author, 2026-12-10. |
| G3 | Account upload and actual execution scope recorded separately. Complete host C01–C09 and controls remain pending until observed. |
| G4 | No firm pilot, comparative work measurement or production acceptance. Not authorised for unattended adoption. |
| G5 | Procedure changes require evidence, owner decision, version, regression and rollback. No scheduled operation configured. |

A limited prototype can be published while G3–G5 remain pending. A gate does not promote installation or use by itself.

0.3.0 scope decision (G0): retain separate England and Spain modes rather than invent a Spanish individual-sale feed. G1 development checks are frozen in tests/spain.test.mjs before model/UI evaluation. Reserved enterprise acceptance is not agreed; synthetic verification fixtures remain clearly labelled and separate from the Toledo public example. G2 results are recorded in tests/RESULTS.md. G3–G5 stay pending as above. Roll back to immutable0.2.0 archive/source if this extension is rejected.


0.4.0 G0: limited public Pisos.com and anonymous Notariado map access observed; direct CLI real case3/1/0. G1: development criteria are in tests/spain-collector.test.mjs and repository tests/property-spain.test.mjs before hosted/browser checks. Reserved enterprise acceptance is not agreed. G2: build, package, live source, API and model/UI checks are recorded in tests/RESULTS.md and the delivery receipts. G3–G5 stay pending as above. Route stop switch and immutable0.3.0 rollback are documented; no scheduled service or new paid subscription.
