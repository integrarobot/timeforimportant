# Public Property Dossier 0.4.0

Created by [time for important ...](https://timeforimportant.com).

Open https://timeforimportant.com/assets/apps/public-property-dossier/ . Select **Open automatic Toledo case** for the dated Santa Bárbara result (3 asking adverts,1 notarial aggregate,0 individually verified sales). The original **Open Toledo example** remains4/1/0.

To collect again, expand **Collect Spanish adverts and notarial statistics**, check the public subject/search URLs and postcode, choose numeric filters, confirm scope and run the bounded batch. Review source coverage and all differences. Another property needs a separate Spain dossier. Failed sources retain older observations and dates; a missing advert never proves completion. Individual completion evidence is reviewed separately by a person.

The web sends only public URLs and filters to the read-only collector. No case notes, private records or individual-sale ledger are transmitted. No paid search, account creation, advertiser contact or background service is installed. JSON chat transfer is explicit; use Show copyable JSON / Paste JSON snapshot when downloads are restricted. See `skills/public-property-dossier/references/spain-collection.md` for the optional direct Node command and source limits.

England modes, limits and collector commands follow below. `market` refresh is England-only. New observations reset context review and retain open questions. Export/read back state before moving hosts; full installation and enterprise usefulness remain pending.

---

# England collector and continuity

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
The England bounding-box input check is a coarse filter, not a country-boundary test: a person must confirm England scope and exact location. This prototype does not independently verify ownership, title, EPC or measured floor area and does not issue market value. Public transaction candidates and advertised listing facts are available as separate evidence types. It has no mailbox, payment or scheduled monitoring. The Spain hosted collector caches public source results for up to five minutes; it stores no private case archive. Host browsing may permit a supervised manual collection when the CLI is unavailable; never claim it ran.

Package availability, account upload, installation continuity and owner-validated use are separate. See `validation.json` and `procedure-gates.md`.

## Refresh the public market case
```sh
node scripts/dossier.mjs market --input examples/churchill-road-market.json --out /authorised/private/refreshed-market-dossier.json
```
This queries HM Land Registry and preserves the listing observations' original dates. Subject identity, bedroom count and areas of recorded-sale candidates remain unverified. Read `skills/public-property-dossier/references/market-evidence.md` before using the comparison.

Created by [time for important ...](https://timeforimportant.com).


## Guided first use and improvement records
Read [the case-specific workflow improvement procedure](workflow-improvements.md). Use the companion record with the existing domain application; save/export both separately. The record does not execute the agent or authenticate review. Real pilot acceptance remains pending.
