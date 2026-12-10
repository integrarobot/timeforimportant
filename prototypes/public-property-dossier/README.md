# Public Property Dossier 0.3.0

English companion application for Spain and England. Build: `python3 prototypes/public-property-dossier/build.py`. Self-contained HTML is copied to `src/assets/apps/public-property-dossier/index.html`; a readable Claude artifact edition is also generated. No JavaScript dependency, Spanish API or paid source service is introduced.

Spain: choose the jurisdiction to start a dossier, or open the dated Toledo case. Record subject facts, asking observations and notarial statistics with source dates. Keep individual completion evidence separate; pending/rejected/changed records do not count as verified. Verification is a named human assertion and a structural/change check, not source authentication, legal sufficiency or acceptance as a professional comparable. Source updates reset review and preserve open work; opening links is not refreshing data. Export/import JSON and download a report. Toledo starts with four adverts, one aggregate and zero individual verified sales.

England: preserve 2 Willow Road official public context and Churchill Road asking/registered-sale evidence, supported read-only point/registry collectors and explicit failure/partial states. Confirm an England point before spatial checks. No-match is not clearance.

`spain.js` is shared byte-for-byte by app and optional Node report helper. Snapshot schema remains `tfi.public-property-dossier/1`, with explicit Spain mode and old England compatibility. Earlier `tfi.public-market-research/1` Spain snapshots can be imported and converted without creating verified sales.

Standalone web supports downloads and live England queries, subject to provider access. Claude's sandbox has restricted direct source requests and download/print; use the web edition for those operations. Spain supports manual evidence entries in either edition. Show copyable JSON / Paste JSON snapshot provides an in-page transfer path where file downloads are blocked. Full host continuity and firm benefit remain pending.

Original software MIT; original content CC BY4.0. Preserve Average font licence and publisher rights. No private documents, portal media or full third-party method PDFs are bundled.
