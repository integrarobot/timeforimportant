# Spain public-source collection contract — 0.4.0

The agent and app share scripts/spain-collector.js; the hosted read-only route imports the same source. The public app has a Collect supported Spain sources form. Confirm the property postcode, public subject URL, provider results URL, exact bedroom count, advertised area range and maximum1–6 candidate pages. The dated Santa Bárbara case is a development example, not acceptance data.

## Sources and mapping

- Pisos.com: supported HTTPS `/venta/<area>/[sort/]` results and `/comprar/piso|apartamento|duplex-.../` detail pages. Check robots.txt per batch. No private API, cookie, login, CAPTCHA solving, proxy rotation or bulk-pagination path. Search cards provide asking price, area, rooms, floor and URL. Detailed facts preserve constructed/usable distinctions, disagreements and observed date; raw search facts remain. Recommendations outside the confirmed postcode and the subject itself are excluded with reasons. Advertised postcode and location do not establish cadastral identity. Cross-advert/property duplicates can remain; source ID deduplication is not proof of independent comparables. If details fail, an explicitly labelled search-page-only observation may remain.
- Notariado public map: https://penotariado.com/mapa/ . Its observed configuration https://penotariado.com/mapa/cdn/76/config.json maps construction9 to second-hand and class14 to flats. Public source: https://services-eu1.arcgis.com/UpPGybwp9RK4YtZj/arcgis/rest/services/PRO_Inmuebles_Datos/FeatureServer/4 . Query one postcode, these exact filters, a fixed metric field list, no geometry, max2 records; require exactly one non-truncated matching aggregate. Retain the exact source URL and response fields.
- `precio_m2`, `precio_medio`, `superficie_media`, `total` map to mean price per m², mean consideration, mean area and reported counter. Preserve `total_informados` as a raw service field with unresolved meaning; do not make it the verified price denominator. `es_estimado=1` means estimated values requiring explicit caution. Public map period is “last12 months available”; exact start/end and metric denominator remain unknown. Advanced registered statistics are not queried.

This is one provider and an observed public-map implementation, not a guaranteed Spanish feed, comprehensive market search, source licensing grant or complete professional valuation method. Publisher rights and access rules remain. MIVAU aggregates, administrative values, reservation labels and asking adverts never become individual completed-sale records.

## Local command

Requires Node22+ with authorised network/file access, no npm dependencies or API keys. Start/export a Spain dossier with confirmed postcode; its subject source must match or be empty. Use private output paths. The CLI directly fetches permitted providers and can run if the hosted service is unavailable.

```sh
node scripts/dossier.mjs spain --input /authorised/case.json --out /authorised/case-next.json --receipt /authorised/collection.json --search https://www.pisos.com/venta/pisos-santa_barbara_distrito/m2-asc/ --subject https://www.pisos.com/comprar/piso-santa_barbara_distrito45006-69211376914_100500/ --postcode 45006 --bedrooms 3 --min-area 60 --max-area 120 --limit 4
node scripts/dossier.mjs report --input /authorised/case-next.json --out /authorised/report.md
```

Save/read back and preserve the prior safe version. A fresh process must recover the same source dates, failed coverage and individual-sale ledger. No automatic batch can assert reviewer verification, sign or select a professional comparable. On host/network failure, keep the old snapshot, state the gap and stop; never claim fresh data from a linked example.

## Operation

Each user-triggered batch is bounded. The hosted route caches public batches for up to5 minutes, retaining observation timestamps, and can be stopped with `SPAIN_SEARCH_ENABLED=false`. No periodic execution is installed. Owner, complete-work acceptance, maintenance review and transition remain to be agreed with a firm. Automated tests cover limits, block handling, identity, replay, stale dates and the individual-sale boundary; they do not prove source truth or business value.
