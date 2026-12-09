# Public Property Dossier 0.1.1

Supervised prototype from **time for important ...**. Prepare England public planning and heritage context for a confirmed property point. All generated work is in English. A professional reviews the findings; no valuation or statutory search is produced.

## Start
1. Read `skills/public-property-dossier/SKILL.md`, `requirements.md` and `acceptance.md`.
2. Open the companion application: https://timeforimportant.com/assets/apps/public-property-dossier/index.html . Choose **Open real-property example**, or confirm an England point and collect live sources. A dated example is not a fresh query.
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
The England bounding-box input check is a coarse filter, not a country-boundary test: a person must confirm England scope and exact location. This prototype does not retrieve ownership, title, EPC, actual floor area, comparable sales or market value. It has no mailbox, payment, scheduled monitoring or cloud database. Host browsing may permit a supervised manual collection when the CLI is unavailable; never claim it ran.

Package availability, account upload, installation continuity and owner-validated use are separate. See `validation.json` and `procedure-gates.md`.
