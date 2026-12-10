# Spain evidence method — 0.4.0

Use the application's Spain workspace or the corresponding `spainEvidence` JSON. New Spain dossiers and the dated Toledo example use `tfi.public-property-dossier/1` with `mode: spain-public-evidence`, `property.country: Spain`, null coordinates and no England/point source checks. The earlier `tfi.public-market-research/1` Spain research snapshot can be explicitly imported and converted; it is not a live check and cannot automatically promote transaction claims.

## Evidence classes

- **Asking-price observations:** public listing ID, label, price, its own area/basis, source URL, actual observation date and differences. Advert availability and condition are advertiser claims unless independently checked. A listing removal, reservation or Sold STC does not establish a sale or consideration.
- **Notarial statistics:** provider, territory, property/construction filters, period label, exact start/end when known, reported count, mean price/amount/area, source, observer/date and limitations. A count of 136 is not 136 individual comparable rows. Do not substitute the count for the unknown price denominator or infer exact months from “last 12 months available”. The bounded automatic collector now queries the public map source for second-hand flats by confirmed postcode; see spain-collection.md. Manual checks remain a separately attributed path. Changing one source does not refresh others.
- **Individual completed-sale evidence:** actual property identity, individual price, completion date and underlying official-record or reviewed-completion-document reference. Record the source observation date. Human verification requires a named reviewer/date and explicit identity, price and completion checks. Pending/rejected/changed claims stay outside the verified count. The fingerprint is change detection, not a signature. A record without independent condition/size/rights evidence is still not an accepted professional comparable. Do not publish private documents or personal owner details.

## Toledo dated case

`examples/toledo.json` records the public-source research of 10 December 2026: Río Tiétar asking €155,000; four asking candidates (€139,900, €154,900, €144,500 and €129,900); one Notariado aggregate for 45007 / Segunda mano / Pisos (mean €1,459/m²; reported counter 136; mean amount €152,825; mean area 105m²). Exact period and price denominator remain unknown. **Zero verified individual sales** were obtained in that research. This is not proof that no transactions occurred.

The subject advert distinguishes 82m² including common parts from 77m² dwelling; both are unverified advertiser claims. The official Notariado user manual defines its area indicator excluding common parts. Do not silently compare incompatible bases or derive a valuation or discount from the difference. Valdespino advert has 85m² headline / 84m² narrative / 80m² usable; preserve the conflict. Keep the renovation candidate and explain its lower asking price.

## Sources and access boundaries

- Public notarial map: https://www.penotariado.com/inmobiliario/buscador-precio-vivienda . Basic map indicators were observed without sign-in; advanced statistics requested registration. No account or private API was used. Reuse/API permission has not been established.
- Official user guide: https://www.penotariado.com/inmobiliario/assets/documents/Manual_Usuario.pdf . Dated 27 February 2026, area basis p10. A CTNotariado-branded methodology copy on a third-party host informed count/quality cautions; its identity with the provider's current official method remains unverified.
- MIVAU dataset: https://datos.gob.es/es/catalogo/e05233601-transacciones-inmobiliarias-de-vivienda . Territory/time aggregates are not address-level transactions. Code45 is Toledo province, not the municipality or 45007. Do not import zero placeholders as actual zero-price sales or unresolved monetary units as property prices. Shared underlying notarial data is not independent transaction evidence to sum twice.
- Catastro FAQ: https://www.catastro.hacienda.gob.es/es-es/faqs.html . Physical descriptors, zonal modules and reference values are different from an achieved individual sale price. With undisclosed exact identity, do not attach a guessed cadastral record, planning or flood result.
- Registry individual-note service: https://www.registradores.org/-/cuando-cuesta-una-nota-simple-en-un-registro-de-la-propiedad . No paid query is installed or authorised by this package. A note is not assumed to contain appropriate historic consideration.

No free UK-style individual price/address/date feed was obtained in the tested Spanish sources. This bounded finding does not prove that no individual transaction can ever be public. An auction, partial right, protected home or public disposal needs separate professional review; do not silently substitute it for an ordinary-market comparable.


## Spain automatic collection — 0.4.0, 10 December 2026

A supervised, manually triggered batch now collects supported public sources: one Pisos.com results page, at most six candidate detail pages, one subject and the public Notariado ArcGIS postcode aggregate for second-hand flats (construction9, class14). It obeys provider robots rules, uses no cookies/keys, stops on HTTP blocks and preserves failures. It does not search every portal or paginate. Confirm the subject postcode and selected public search area; a URL postcode is not independent cadastral identity.

The hosted application sends only public source URLs, postcode and bedroom/area/limit filters to `/api/property/spain`. Its read-only server shares the Node collector, uses fixed hosts/paths, 12-second upstream timeouts, 1 MB streamed source caps and a five-minute public-result cache. Returned source dates survive cache reuse. It receives no case notes, private documents, reviewer or individual-sale ledger. The source endpoint is an observed map implementation, not a contracted stable API. Provider blocks/CORS/host restrictions stay visible; manual observations and CLI are separate fallbacks, not a claimed successful automatic run.

The original Toledo case remains dated4/1/0. A new Santa Bárbara example was actually collected: EUR195,000 subject, three bedrooms,80 m² advertised constructed area; three asking candidates and one45006 notarial aggregate, zero verified individual sales. Counter121 and raw total_informados113 are distinct; exact months and price denominator remain unknown. Estimated service values are labelled. Candidate filtering is mechanical and needs a valuer's review; no raw mean across classes or valuation.

Successful observations replace matching source IDs; failed checks preserve prior evidence and its date. Never silently remove a missing advert or infer a completed transfer. Evidence changes reset context review while retaining open work. Automatic batches cannot import or alter individual-sale verification. Read `skills/public-property-dossier/references/spain-collection.md` for source mappings, CLI and limits. Full C01–C09 per host, enterprise held-out evaluation, acceptance, pilot and whole-work savings remain pending.
