// Original synthetic fixtures and family definitions: CC BY 4.0. No statutory rule table.
export const VERSION="0.1.0";
export const FAMILIES=[
  {
    "id": "administrative-notice-response",
    "name": "Administrative Notice Response",
    "summary": "Prepare a source-linked response pack for a supported administrative request, with requested actions, missing evidence and unresolved deadlines.",
    "categoryIds": [
      "legal",
      "operations",
      "accounting-tax-advisory"
    ],
    "art": {
      "object": "document-tray",
      "motif": "pen"
    },
    "iconObject": "administrative request and response pen",
    "aliases": [
      "requerimientos",
      "subsanaciones",
      "respuesta a requerimientos"
    ],
    "users": "Company administration teams, professional advisers and authorised representatives.",
    "trigger": "An authority sends a request for information, correction or missing documents.",
    "boundary": "Prepare a response pack from the supplied notice and receipt under a supported exact procedure. Tax Notice Intake is narrower intake; Filing Preparation Tracker is subsequent follow-up. No deadline is inferred from email date.",
    "context": {
      "country": "Spain",
      "authority": "Sample Spanish Administrative Office (fictional)",
      "procedure": "Missing-annex response preparation (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10"
    },
    "sources": [
      {
        "id": "NOTICE",
        "title": "Synthetic notice v1",
        "text": "Case ADM-SAMPLE-01 requests Annex A. The email copy is dated 2 April 2026, but the notification timestamp and applicable calculation basis were not supplied. The email date is not a legal notification date.",
        "page": "1",
        "section": "§N1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "ANNEX-A",
        "title": "Synthetic supplied Annex A",
        "text": "Annex A is present as a readable, manually structured fictional document. This sample performs no PDF extraction.",
        "page": "1",
        "section": "§A1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "RECEIPT",
        "title": "Synthetic receipt inventory",
        "text": "No verified notification timestamp, calendar basis or governing deadline rule is supplied. Therefore no response deadline is computed. Representative authority evidence is also missing.",
        "page": "1",
        "section": "§R1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "INDEX",
        "title": "Synthetic document index",
        "text": "The existing annex and notice are indexed by stable record ID for professional review.",
        "page": "1",
        "section": "§I1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic amended notice v2",
        "text": "Replace requested Annex A with Annex B for ADM-SAMPLE-01. Annex B is not supplied. All other requests and unknown receipt/deadline facts remain unchanged. This source is fictional; it creates no legal deadline.",
        "page": "1",
        "section": "§N1",
        "version": 2,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "ADM-ANNEX",
        "label": "Requested annex: Annex A",
        "sourceId": "NOTICE",
        "observation": "matched",
        "action": "Index the supplied Annex A, then ask the reviewer to check the notice and evidence.",
        "humanOnly": false
      },
      {
        "id": "ADM-RECEIPT",
        "label": "Notification timestamp and date basis",
        "sourceId": "RECEIPT",
        "observation": "unknown",
        "action": "Obtain a source-backed receipt, date basis and applicable rule; do not use the email date.",
        "humanOnly": false
      },
      {
        "id": "ADM-DEADLINE",
        "label": "Response deadline",
        "sourceId": "RECEIPT",
        "observation": "unknown",
        "action": "Leave deadline unresolved until timestamp, basis and rule are professionally confirmed.",
        "humanOnly": true
      },
      {
        "id": "ADM-AUTHORITY",
        "label": "Representative authority evidence",
        "sourceId": "RECEIPT",
        "observation": "missing",
        "action": "Keep this independent gap open; do not assume authority to represent.",
        "humanOnly": false
      },
      {
        "id": "ADM-INDEX",
        "label": "Response-pack index",
        "sourceId": "INDEX",
        "observation": "matched",
        "action": "Prepare an indexed draft pack; no filing or client communication.",
        "humanOnly": false
      }
    ],
    "revision2": {
      "ADM-ANNEX": {
        "label": "Requested annex: Annex B",
        "sourceId": "AMENDMENT",
        "observation": "missing",
        "action": "Prior Annex A does not satisfy amended Annex B. Obtain Annex B and reopen only this item’s review."
      }
    },
    "related": [
      "tax-notice-intake",
      "filing-preparation-tracker"
    ],
    "reference": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565#a68",
    "referenceLabel": "Ley 39/2015, article 68 — reference only; no deadline table is implemented"
  },
  {
    "id": "tax-refund-preparation",
    "name": "Tax Refund Preparation",
    "summary": "Reconcile supplied tax-refund evidence, duplicates, credits and exceptions into a handoff for a tax adviser; recovery is never presumed.",
    "categoryIds": [
      "finance-accounting",
      "accounting-tax-advisory"
    ],
    "art": {
      "object": "receipt-wallet",
      "motif": "coins"
    },
    "iconObject": "refund evidence wallet with credits",
    "aliases": [
      "devoluciones fiscales",
      "devoluciones de IVA",
      "IVA extranjero",
      "recuperación de IVA"
    ],
    "users": "Tax advisers and finance staff preparing a supported refund or reclaim evidence file.",
    "trigger": "A reviewer identifies a specific refund procedure and supplies authorised invoice/evidence records.",
    "boundary": "The reusable family prepares evidence and reconciles amounts. The first example is a Spain-origin / France foreign-VAT file in Model 360 context; it does not generalise those conditions to all refunds or determine recoverability.",
    "context": {
      "country": "Spain (applicant origin)",
      "authority": "AEAT — origin handoff (synthetic case)",
      "procedure": "Foreign VAT evidence / Model 360 context (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10",
      "foreignCountry": "France (VAT location)",
      "refundAuthority": "DGFiP, France — sample context; route applicability unverified"
    },
    "sources": [
      {
        "id": "INVOICES",
        "title": "Synthetic invoice and duplicate inventory",
        "text": "All records are fictional and manually structured. Invoice A-001: EUR, 2026-Q1, taxable base 1000.00, tax 200.00. A second copy has the same supplier/number/version/amounts. Count once, retain the duplicate as an exception. Invoice C-001: EUR, 2026-Q2, base 200.00, tax 40.00. Never merge periods or currencies.",
        "page": "1",
        "section": "§V1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "CREDIT",
        "title": "Synthetic credit note",
        "text": "Credit CR-A refers explicitly to A-001 in EUR / 2026-Q1: base -200.00, tax -40.00. The relationship is a supplied fixture fact, not an eligibility decision.",
        "page": "1",
        "section": "§V2",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "VERSIONS",
        "title": "Synthetic invoice B competing versions",
        "text": "B-001 has supplied v1 (EUR / 2026-Q1 base 500.00, tax 100.00) and v2 (base 600.00, tax 120.00). No version is selected initially; both are held out of reconciled totals.",
        "page": "1",
        "section": "§V3",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "ADVISER",
        "title": "Synthetic adviser handoff",
        "text": "A Spain-origin applicant, AEAT origin handoff and France / DGFiP refund context are separate fields. Recoverability, expenditure category, eligibility, procedure applicability and signing remain for the tax adviser. No amount recoverable is determined.",
        "page": "1",
        "section": "§V4",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic invoice B v2 selection",
        "text": "For the fixture, the operator selects the supplied B-001 v2 for reconciliation. The earlier version remains in the audit. This resolves the record-version conflict only, not VAT recoverability.",
        "page": "1",
        "section": "§V3",
        "version": 2,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "VAT-INVENTORY",
        "label": "Invoice inventory and periods",
        "sourceId": "INVOICES",
        "observation": "matched",
        "action": "Keep base, tax, currency, period and original identifiers separately.",
        "humanOnly": false
      },
      {
        "id": "VAT-DUPLICATE",
        "label": "Duplicate copy of A-001",
        "sourceId": "INVOICES",
        "observation": "duplicate",
        "action": "Exclude the exact copy from arithmetic; retain both source records and ask the adviser to review.",
        "humanOnly": true
      },
      {
        "id": "VAT-CREDIT",
        "label": "Credit CR-A linked to A-001",
        "sourceId": "CREDIT",
        "observation": "matched",
        "action": "Map the negative base and tax only to the same currency/period invoice; keep its source.",
        "humanOnly": false
      },
      {
        "id": "VAT-VERSION",
        "label": "Competing invoice B versions",
        "sourceId": "VERSIONS",
        "observation": "conflict",
        "action": "Exclude B from totals until a supplied version is explicitly selected.",
        "humanOnly": false
      },
      {
        "id": "VAT-RECOVERY",
        "label": "Recoverability and claim decision",
        "sourceId": "ADVISER",
        "observation": "human-only",
        "action": "Tax adviser decides whether any amount may be reclaimed; no optimistic recovery estimate.",
        "humanOnly": true
      }
    ],
    "revision2": {
      "VAT-VERSION": {
        "sourceId": "AMENDMENT",
        "observation": "matched",
        "action": "Use the explicitly selected B-001 v2 in supplied-amount reconciliation; adviser recovery decision remains open."
      }
    },
    "related": [
      "filing-preparation-tracker"
    ],
    "reference": "https://sede.agenciatributaria.gob.es/Sede/no-residentes/iva-empresarios-profesionales-no-establecidos/devoluciones-iva-no-establecidos/solicitudes-empresarios-espanoles-otros-estados-ue.html",
    "referenceLabel": "AEAT: Spain-origin applications to another EU Member State — context reference only",
    "invoices": [
      {
        "recordId": "A-original",
        "invoiceKey": "Supplier-A/A-001",
        "version": 1,
        "kind": "invoice",
        "currency": "EUR",
        "period": "2026-Q1",
        "baseCents": 100000,
        "taxCents": 20000
      },
      {
        "recordId": "A-copy",
        "invoiceKey": "Supplier-A/A-001",
        "version": 1,
        "kind": "invoice",
        "currency": "EUR",
        "period": "2026-Q1",
        "baseCents": 100000,
        "taxCents": 20000
      },
      {
        "recordId": "CR-A",
        "invoiceKey": "Supplier-A/CR-A",
        "creditOf": "Supplier-A/A-001",
        "version": 1,
        "kind": "credit",
        "currency": "EUR",
        "period": "2026-Q1",
        "baseCents": -20000,
        "taxCents": -4000
      },
      {
        "recordId": "B-v1",
        "invoiceKey": "Supplier-B/B-001",
        "version": 1,
        "kind": "invoice",
        "currency": "EUR",
        "period": "2026-Q1",
        "baseCents": 50000,
        "taxCents": 10000
      },
      {
        "recordId": "B-v2",
        "invoiceKey": "Supplier-B/B-001",
        "version": 2,
        "kind": "invoice",
        "currency": "EUR",
        "period": "2026-Q1",
        "baseCents": 60000,
        "taxCents": 12000
      },
      {
        "recordId": "C-original",
        "invoiceKey": "Supplier-C/C-001",
        "version": 1,
        "kind": "invoice",
        "currency": "EUR",
        "period": "2026-Q2",
        "baseCents": 20000,
        "taxCents": 4000
      }
    ]
  },
  {
    "id": "company-registry-updates",
    "name": "Company Registry Updates",
    "summary": "Compare authorised prior company records and a proposed change, preserving discrepancies and the records that a specialist must check.",
    "categoryIds": [
      "legal",
      "notary-offices"
    ],
    "art": {
      "object": "bound-ledger",
      "motif": "branch"
    },
    "iconObject": "company record with ownership branches",
    "aliases": [
      "cambios societarios",
      "titularidad real",
      "actualización registro",
      "cambio de administradores"
    ],
    "users": "Company-secretarial teams, legal advisers and authorised company representatives.",
    "trigger": "Supplied deeds, minutes or authorised records describe a change in ownership, directors, name or address.",
    "boundary": "The first slice is a fictional Spanish beneficial-ownership-change preparation. Direct holdings, indirect chains and unverified control remain distinct. Registry-channel applicability is not assumed. Registry Follow-up starts after a submission; due diligence is a different task.",
    "context": {
      "country": "Spain",
      "authority": "Sample Spanish company-records team (fictional)",
      "procedure": "Beneficial-ownership update preparation; registry channel unverified (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10"
    },
    "sources": [
      {
        "id": "PRIOR",
        "title": "Synthetic prior company record",
        "text": "Fictional Company S-01: direct holder Person P1 (fictional) 60%; Entity H (fictional) 40%. These are supplied direct holdings, not a determination of beneficial ownership. No identity numbers or public lookup are included.",
        "page": "1",
        "section": "§C1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "MINUTES",
        "title": "Synthetic authorised minutes v1",
        "text": "Supplied change records P1 at 40% and Entity H at 60%. Compare only these direct fields with prior state. The underlying ownership chain of H is absent.",
        "page": "1",
        "section": "§C2",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "CHAIN",
        "title": "Synthetic chain/control inventory",
        "text": "The underlying ownership chain of Entity H is not supplied. Other control arrangements are unverified. Do not infer a person or apply an ownership threshold. The competent registry channel and required procedure must be confirmed by a specialist.",
        "page": "1",
        "section": "§C3",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic revised minutes v2",
        "text": "Correct the supplied direct holding for P1 to 35% and Entity H to 65%. No evidence about indirect owners/control or registry-channel applicability is added. Reopen the direct-field review only.",
        "page": "1",
        "section": "§C2",
        "version": 2,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "REG-DIRECT",
        "label": "Supplied direct-holding changes",
        "sourceId": "MINUTES",
        "observation": "matched",
        "action": "Propose the directly reported field changes, linked to minutes and prior record; do not name a beneficial owner.",
        "humanOnly": false
      },
      {
        "id": "REG-CHAIN",
        "label": "Indirect ownership chain",
        "sourceId": "CHAIN",
        "observation": "unknown",
        "action": "Ask for the authorised chain evidence; no inferred real owner.",
        "humanOnly": true
      },
      {
        "id": "REG-CONTROL",
        "label": "Control beyond supplied direct holdings",
        "sourceId": "CHAIN",
        "observation": "unknown",
        "action": "Refer unverified control to the qualified specialist.",
        "humanOnly": true
      },
      {
        "id": "REG-CHANNEL",
        "label": "Applicable register and filing channel",
        "sourceId": "CHAIN",
        "observation": "human-only",
        "action": "Specialist confirms the exact channel/procedure before any real use. No register is changed.",
        "humanOnly": true
      }
    ],
    "revision2": {
      "REG-DIRECT": {
        "sourceId": "AMENDMENT",
        "action": "Propose the corrected direct fields P1 35%, H 65%; indirect ownership and control remain unresolved."
      }
    },
    "related": [
      "registry-follow-up",
      "due-diligence-review"
    ],
    "reference": "https://www.boe.es/buscar/act.php?id=BOE-A-2023-16159",
    "referenceLabel": "Real Decreto 609/2023 — context reference, not a universal registry-filing route"
  },
  {
    "id": "licence-permit-transfers",
    "name": "Licence & Permit Transfers",
    "summary": "Prepare a holder/operator-change handoff from supplied licence and site records, flagging changes that need a separate professional route.",
    "categoryIds": [
      "operations",
      "property-management",
      "architecture-engineering"
    ],
    "art": {
      "object": "key-tag",
      "motif": "arrow"
    },
    "iconObject": "premises key with transfer arrow",
    "aliases": [
      "cambios de titular",
      "licencias",
      "traspasos",
      "cambio de titularidad licencia"
    ],
    "users": "Business operators, property teams and advisers reviewing a licence or permit holder change.",
    "trigger": "A proposed holder/operator change affects an existing supplied licence or permit.",
    "boundary": "The first example concerns a fictional unchanged-activity licence-holder transfer in City of Madrid. A different activity, scope or municipality cannot reuse the transfer-only sample as clearance. Permit Checklist concerns a project’s requirements, a different lifecycle step.",
    "context": {
      "country": "Spain",
      "authority": "City of Madrid — reference authority; fictional case",
      "procedure": "Licence holder change, unchanged activity (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10",
      "municipality": "Madrid"
    },
    "sources": [
      {
        "id": "LICENCE",
        "title": "Synthetic existing licence/site inventory",
        "text": "LIC-SAMPLE-01 covers Premises M-01 (fictional), Madrid, activity Bookshop, original operator A (fictional). This is a supplied sample record, not a verified licence or legal validity finding.",
        "page": "1",
        "section": "§L1",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "TRANSFER",
        "title": "Synthetic proposed holder record v1",
        "text": "Proposed operator B (fictional), same Premises M-01 and unchanged Bookshop activity. No communication, form, signature or filing is made.",
        "page": "1",
        "section": "§L2",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "SCOPE",
        "title": "Synthetic scope and supporting-paper inventory",
        "text": "Change of activity/scope or a different municipality requires a separate applicability review; it is not automatically a transfer. Existing-holder/representative paperwork is deliberately missing. A professional decides transferability and any variation/new approval route.",
        "page": "1",
        "section": "§L3",
        "version": 1,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic proposed holder revision v2",
        "text": "Replace the proposed holder B with C (both fictional). Premises and Bookshop activity remain unchanged; missing supporting paperwork remains missing. Reopen the holder review only.",
        "page": "1",
        "section": "§L2",
        "version": 2,
        "issued": "2026-04-02 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "LIC-EXISTING",
        "label": "Supplied licence, site and activity",
        "sourceId": "LICENCE",
        "observation": "matched",
        "action": "Index the supplied record; professional confirms validity and scope.",
        "humanOnly": false
      },
      {
        "id": "LIC-HOLDER",
        "label": "Proposed holder/operator change",
        "sourceId": "TRANSFER",
        "observation": "matched",
        "action": "Prepare a draft field-change handoff; no automatic transfer or filing.",
        "humanOnly": false
      },
      {
        "id": "LIC-SCOPE",
        "label": "Activity and municipality applicability",
        "sourceId": "SCOPE",
        "observation": "human-only",
        "action": "Professional confirms exact transfer-route applicability; never assume legal equivalence.",
        "humanOnly": true
      },
      {
        "id": "LIC-PAPERS",
        "label": "Supporting authority/holder paperwork",
        "sourceId": "SCOPE",
        "observation": "missing",
        "action": "Keep missing authority/supporting documents as an independent gap.",
        "humanOnly": false
      }
    ],
    "revision2": {
      "LIC-HOLDER": {
        "sourceId": "AMENDMENT",
        "action": "Prepare the proposed holder C change from the revised supplied record; keep scope and paperwork questions open."
      }
    },
    "related": [
      "permit-checklist"
    ],
    "reference": "https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextchannel=20a638a2f56e1710VgnVCM1000001d4a900aRCRD&vgnextfmt=default&vgnextoid=b730b6fb35a15710VgnVCM1000001d4a900aRCRD",
    "referenceLabel": "City of Madrid: Cambio de titular de una licencia o de una declaración responsable — reference only"
  },
  {
    "id": "administrative-representations-appeals",
    "name": "Administrative Representations & Appeals",
    "kind": "representations",
    "summary": "Assemble chronology, disputed findings, source-backed factual arguments and an editable draft review pack; a professional decides route, grounds and filing.",
    "categoryIds": [
      "legal",
      "operations",
      "accounting-tax-advisory"
    ],
    "art": {
      "object": "balance-scales",
      "motif": "pen"
    },
    "iconObject": "disputed findings scales and factual draft pen",
    "aliases": [
      "alegaciones",
      "recursos administrativos"
    ],
    "users": "Administration teams and professional advisers preparing a factual review pack.",
    "trigger": "An authorised notice, proposal or final resolution and its case history are supplied.",
    "boundary": "Prepare factual representations for a supported exact stage; do not select an appeal route. Distinct from responding to a request for missing evidence and from court proceedings. This sample supports only a fictional proposed decision.",
    "context": {
      "country": "Spain",
      "authority": "Sample Spanish Grants Agency (fictional)",
      "procedure": "Proposed-decision factual representations (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10",
      "documentStage": "Proposed decision — supplied label, not inferred"
    },
    "sources": [
      {
        "id": "PROPOSAL",
        "title": "Synthetic proposed decision AP-SAMPLE-01",
        "text": "AP-SAMPLE-01. Document explicitly labelled PROPOSED DECISION, issued 2026-04-04. Finding F1 states delivery on 2026-03-19. No notification receipt or statutory clock is supplied. This is not a final resolution.",
        "page": "1",
        "section": "§P1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "ANNEX",
        "title": "Synthetic delivery annex v1",
        "text": "AP-SAMPLE-01 receipt R-01 records delivery on 2026-03-18, differing from proposal finding F1. This is a delivery receipt, not receipt of notification of the proposal. Manual fixture transcription only.",
        "page": "1",
        "section": "§A1",
        "version": 1,
        "issued": "2026-03-18 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "CLOCK",
        "title": "Synthetic notification and counsel inventory",
        "text": "AP-SAMPLE-01. Proposal issue date is supplied; notification receipt time is UNKNOWN. Deadline, available route, admissibility, legal grounds, prospects and filing decision remain for counsel. No day count is implemented.",
        "page": "1",
        "section": "§C1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "INDEX",
        "title": "Synthetic chronology and source index",
        "text": "AP-SAMPLE-01. Delivery event on 2026-03-18 (annex v1), proposed decision issued 2026-04-04; notification receipt unknown. Documents retain proposed/final label, issued/received distinction and pending review.",
        "page": "1",
        "section": "§I1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic replacement delivery annex v2",
        "text": "AP-SAMPLE-01. Replace ANNEX v1: corrected supplied delivery record now states 2026-03-17. Only factual finding F1 changes. The proposal stays proposed, its notification receipt remains unknown, and the deadline/counsel decision remain open.",
        "page": "1",
        "section": "§A1",
        "version": 2,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "WRONG-CASE",
        "title": "Negative control: another case annex",
        "text": "AP-OTHER-02, not AP-SAMPLE-01. Must never replace this case’s annex.",
        "page": "1",
        "section": "§X1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "FINAL-CONTROL",
        "title": "Negative control: final or unclear stage",
        "text": "A final-resolution label or an unclear stage cannot use the proposal-only example. Human classification and a separately reviewed profile are required; do not infer an appeal type.",
        "page": "1",
        "section": "§X2",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "APP-FINDING",
        "label": "F1: disputed delivery-date finding",
        "sourceId": "ANNEX",
        "observation": "matched",
        "action": "Compare the proposal date 2026-03-19 with supplied receipt 2026-03-18. Draft only the factual discrepancy for counsel.",
        "humanOnly": false,
        "finding": "F1 — proposal delivery date: 2026-03-19",
        "eventDate": "2026-03-18 (fictional)",
        "dateBasis": "Delivery record; not notification receipt",
        "documentStage": "Supporting annex",
        "received": "Notification receipt unknown"
      },
      {
        "id": "APP-INDEX",
        "label": "Chronology and document index",
        "sourceId": "INDEX",
        "observation": "matched",
        "action": "Retain the proposal issue date and supplied document labels. Do not equate issued with received.",
        "humanOnly": false,
        "eventDate": "2026-04-04 (fictional)",
        "dateBasis": "Proposal issue date only",
        "documentStage": "Proposed decision",
        "received": "Unknown"
      },
      {
        "id": "APP-CLOCK",
        "label": "Notification receipt and deadline",
        "sourceId": "CLOCK",
        "observation": "unknown",
        "action": "Obtain verified notification event and counsel’s exact rule/version; leave time and deadline unknown.",
        "humanOnly": true
      },
      {
        "id": "APP-COUNSEL",
        "label": "Route, admissibility, grounds and filing decision",
        "sourceId": "CLOCK",
        "observation": "human-only",
        "action": "Counsel decides stage, route, grounds, prospects and whether to file. No legal claim is generated.",
        "humanOnly": true
      }
    ],
    "revision2": {
      "APP-FINDING": {
        "sourceId": "AMENDMENT",
        "action": "Replacement annex records 2026-03-17 versus proposal 2026-03-19. Recheck this factual discrepancy only; independent clock and counsel questions remain open.",
        "eventDate": "2026-03-17 (fictional)"
      }
    },
    "related": [
      "administrative-notice-response",
      "filing-preparation-tracker"
    ],
    "reference": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565",
    "referenceLabel": "BOE Ley 39/2015 — articles 76 and 112 onward illustrate different stages; reference only, no executable rules"
  },
  {
    "id": "business-cessation-deregistration",
    "name": "Business Cessation & Deregistration",
    "kind": "cessation",
    "summary": "Prepare a scoped activity or site cessation plan, separating draft, submitted and authority-confirmed evidence while keeping remaining obligations open.",
    "categoryIds": [
      "legal",
      "operations",
      "accounting-tax-advisory"
    ],
    "art": {
      "object": "date-stamp",
      "motif": "branch"
    },
    "iconObject": "partial closure record with continuing activity branch",
    "aliases": [
      "bajas",
      "ceses"
    ],
    "users": "Company administration teams and advisers planning a specified activity or site closure.",
    "trigger": "A supplied human decision specifies the entity, activity or site and intended date.",
    "boundary": "Preparation for a partial activity/site closure only. This sample does not close the whole business, dissolve an entity, cancel accounts or decide tax treatment. A filing acknowledgement applies to one step only.",
    "context": {
      "country": "Spain",
      "authority": "AEAT — applicability review only (synthetic)",
      "procedure": "Partial activity/site closure preparation (synthetic)",
      "procedureVersion": "Profile 1.0 — 2026-12-10",
      "entity": "Sample Two Sites SL (fictional)",
      "site": "Site A / Activity A (fictional)",
      "closureScope": "Partial activity/site only — Site B continues"
    },
    "sources": [
      {
        "id": "DECISION",
        "title": "Synthetic human closure decision",
        "text": "CES-SAMPLE-01 / Sample Two Sites SL. Authorised fictional human decision dated 2026-04-01: intend to cease Activity A at Site A on 2026-04-30. Activity B at Site B continues. Intended date is not evidence that cessation occurred. No dissolution or whole-company cessation is authorised.",
        "page": "1",
        "section": "§D1",
        "version": 1,
        "issued": "2026-04-01 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "INVENTORY",
        "title": "Synthetic Site A inventory v1",
        "text": "CES-SAMPLE-01 / Site A inventory is supplied and indexed. Applicable AEAT route and any Toledo municipal record remain for the responsible adviser to verify; no Model 036 treatment is encoded.",
        "page": "1",
        "section": "§I1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "ACK",
        "title": "Synthetic acknowledgement for action CES-RECORD",
        "text": "CES-SAMPLE-01 / Sample Two Sites SL / Site A / CES-RECORD only. Acknowledgement ACK-01 records receipt of a fictional draft-example filing on 2026-04-03 by the sample AEAT context. Status: submitted, NOT authority-confirmed. No real submission has occurred; this embedded record does not confirm cessation or other obligations.",
        "page": "1",
        "section": "§R1",
        "version": 1,
        "issued": "2026-04-03 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "OPEN",
        "title": "Synthetic continuing obligations register",
        "text": "Site B / Activity B remains operating. Reporting review is OPEN and assigned to Morgan Authority Reviewer (fictional); applicability and due date are unverified. Worker, agreement and other obligations are outside this sample and are not cleared. Municipal applicability for Site A in Toledo remains unverified.",
        "page": "1",
        "section": "§O1",
        "version": 1,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      },
      {
        "id": "AMENDMENT",
        "title": "Synthetic replacement Site A inventory v2",
        "text": "CES-SAMPLE-01 / Site A. Replacement inventory identifies missing final meter evidence. Reopen CES-INVENTORY only. ACK-01 still concerns CES-RECORD only and cannot clear reporting, Site B or confirm cessation.",
        "page": "1",
        "section": "§I1",
        "version": 2,
        "issued": "2026-04-04 (fictional)",
        "checkedAt": "Embedded fixture review: 2026-12-10",
        "location": "/assets/apps/procedure-families/sources.html"
      }
    ],
    "items": [
      {
        "id": "CES-DECISION",
        "label": "Scoped human decision and intended date",
        "sourceId": "DECISION",
        "observation": "matched",
        "action": "Index the supplied partial decision and intended 2026-04-30 date. Actual cessation event remains unverified.",
        "humanOnly": false
      },
      {
        "id": "CES-INVENTORY",
        "label": "Site A supporting inventory",
        "sourceId": "INVENTORY",
        "observation": "matched",
        "action": "Prepare Site A evidence only; do not include Site B in the closure scope.",
        "humanOnly": false
      },
      {
        "id": "CES-ACK",
        "label": "Acknowledgement is one submitted step",
        "sourceId": "ACK",
        "observation": "matched",
        "action": "Record supplied ACK-01 against CES-RECORD only. It is not authority confirmation.",
        "humanOnly": false
      },
      {
        "id": "CES-EVENT",
        "label": "Actual cessation event",
        "sourceId": "DECISION",
        "observation": "unknown",
        "action": "Intention is not an actual event; keep event date and confirmation unresolved.",
        "humanOnly": false
      },
      {
        "id": "CES-OBLIGATIONS",
        "label": "Remaining reporting and Site B obligations",
        "sourceId": "OPEN",
        "observation": "unknown",
        "action": "Morgan Authority Reviewer must check applicable authority and date; keep open regardless of ACK-01.",
        "humanOnly": true
      },
      {
        "id": "CES-APPLICABILITY",
        "label": "Authority, tax route and municipal applicability",
        "sourceId": "OPEN",
        "observation": "human-only",
        "action": "Professional checks exact authority/record, including whether Toledo municipal action applies. No automatic tax or closure classification.",
        "humanOnly": true
      }
    ],
    "revision2": {
      "CES-INVENTORY": {
        "sourceId": "AMENDMENT",
        "observation": "missing",
        "action": "Obtain final meter evidence for Site A; this gap does not close or alter other actions."
      }
    },
    "related": [
      "filing-preparation-tracker",
      "licence-permit-transfers"
    ],
    "reference": "https://sede.agenciatributaria.gob.es/Sede/censos-nif-domicilio-fiscal/tramites-censales-relacionados-empresarios-profesionales-retenedores/preguntas-frecuentes-modelos-036-037/baja-censo-empresarios-profesionales-retenedores.html",
    "referenceLabel": "AEAT census cessation FAQ — reference only; partial activity, inactivity and extinction must not be conflated",
    "actions": [
      {
        "id": "CES-RECORD",
        "label": "Prepare activity/site record review",
        "authority": "AEAT — applicability unverified",
        "owner": "Morgan Authority Reviewer (fictional)",
        "dependency": "Human partial decision; qualified authority/route review",
        "sourceId": "ACK"
      },
      {
        "id": "CES-MUNICIPAL",
        "label": "Check Site A municipal applicability",
        "authority": "Ayuntamiento de Toledo — applicability unverified",
        "owner": "Morgan Authority Reviewer (fictional)",
        "dependency": "Confirm whether a municipal record applies",
        "sourceId": "OPEN"
      },
      {
        "id": "CES-REPORTING",
        "label": "Retain outstanding reporting review",
        "authority": "Applicable reporting authority — unverified",
        "owner": "Morgan Authority Reviewer (fictional)",
        "dependency": "Keep Site B operating and all remaining obligations open",
        "sourceId": "OPEN"
      }
    ],
    "proofs": [
      {
        "id": "ACK-01",
        "sourceId": "ACK",
        "caseId": "business-cessation-deregistration-sample-01",
        "entity": "Sample Two Sites SL (fictional)",
        "site": "Site A / Activity A (fictional)",
        "actionId": "CES-RECORD",
        "authority": "AEAT — applicability unverified",
        "kind": "acknowledgement",
        "status": "submitted"
      }
    ]
  }
];
export const BY_ID=Object.fromEntries(FAMILIES.map(f=>[f.id,f]));
