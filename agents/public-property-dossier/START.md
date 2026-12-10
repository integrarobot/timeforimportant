# Public Property Dossier 0.3.0

Prepare supervised Spain or England property evidence in English. Open the companion application: https://timeforimportant.com/assets/apps/public-property-dossier/index.html . Use **Open Toledo example** for the dated Spain case, or select **Spain** and **Start Spain dossier**. Keep the three evidence classes separate.

Spain: record or update subject facts, asking-price observations and notarial aggregates through the forms, with actual source dates and observer. Add an individual completion record only with its own source; pending claims are not verified. Human evidence verification is not comparable acceptance. No automatic Spanish fetch or refresh exists. JSON transfer to/from agents is explicit. Use Show copyable JSON / Paste JSON snapshot when the host blocks downloads. Never upload private customer evidence to public examples.

Optional Node report from a saved Spain snapshot (no network):
```sh
node scripts/dossier.mjs report --input /authorised/toledo.json --out /authorised/report.md
```

England modes, limits and collector commands follow below. `market` refresh is England-only. New observations reset context review and retain open questions. Export/read back state before moving hosts; full installation and enterprise usefulness remain pending.

---

# Public Property Dossier 0.3.0

Supervised prototype from **time for important ...**. Prepare England public planning and heritage context for a confirmed property point. All generated work is in English. A professional reviews the findings; no valuation or statutory search is produced.

## Start
1. Read `skills/public-property-dossier/SKILL.md`, `requirements.md` and `acceptance.md`.
2. Open the companion application: https://timeforimportant.com/assets/apps/public-property-dossier/index.html . Choose **Open home-for-sale example** for market evidence, **Open real-property example** for the public heritage case, or confirm an England point and collect live sources. A dated example is not a fresh query.
3. Export its JSON snapshot to supply to the agent. The application and chat do not synchronise automatically.
4. Review the dossier, return corrections explicitly and retain the new JSON checkpoint. Browser storage is personal to the origin and device; it is not a shared case archive.

## Optional local collector
Requires Node.js 22+ and authorised local file/network access. No npm dependencies or API keys.

```sh
node scripts/dossier.mjs collect --label '2 Willow Road, London NW3 1TH' --lat 51.557161 --lon -0.16915 --reference 1379196 --confirm-point yes --out /authorised/private/dossier.json
node scripts/dossier.mjs report --input /authorised/private/dossier.json --out /authorised/private/dossier.md
```

The listed reference is supplied, not discovered or automatically associated. Confirm it belongs to the intended property. A missing reference leaves that source unchecked. Existing malformed checkpoints block overwriting; valid prior checkpoints are retained as `.previous.json`. Collection replaces the dossier and resets review, including when a source fails. Old manually checked evidence is not silently carried into a fresh collection.

## Boundaries
The England bounding-box input check is a coarse filter, not a country-boundary test: a person must confirm England scope and exact location. This prototype does not independently verify ownership, title, EPC or measured floor area and does not issue market value. Public transaction candidates and advertised listing facts are available as separate evidence types. It has no mailbox, payment, scheduled monitoring or cloud database. Host browsing may permit a supervised manual collection when the CLI is unavailable; never claim it ran.

Package availability, account upload, installation continuity and owner-validated use are separate. See `validation.json` and `procedure-gates.md`.

## Refresh the public market case
```sh
node scripts/dossier.mjs market --input examples/churchill-road-market.json --out /authorised/private/refreshed-market-dossier.json
```
This queries HM Land Registry and preserves the listing observations' original dates. Subject identity, bedroom count and areas of recorded-sale candidates remain unverified. Read `skills/public-property-dossier/references/market-evidence.md` before using the comparison.

Created by [time for important ...](https://timeforimportant.com).
