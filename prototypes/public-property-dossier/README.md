# Public Property Dossier 0.4.0

English application for supervised Spain and England evidence. Spain now has bounded supported-source collection and manual entries, with asking, notarial and individually verified evidence kept separate. The new Santa Bárbara example was actually collected3/1/0; the previous Toledo4/1/0 and England cases remain dated examples.

Read the [source contract](../../agents/public-property-dossier/skills/public-property-dossier/references/spain-collection.md), [runtime controls](../../agents/public-property-dossier/runtime-controls.md) and [results](../../agents/public-property-dossier/tests/RESULTS.md). Source queries do not verify individual transactions, select professional comparables or issue valuations. Build with `python3 prototypes/public-property-dossier/build.py`.

The hosted web route receives public source URLs and filters only. Agent/chat state transfers explicitly through JSON. Claude or browser sandboxes may block cross-origin source access, downloads or print; retain errors and the prior safe snapshot. Installation/enterprise usefulness remain pending.
