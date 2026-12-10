/* Original process contracts CC BY 4.0, Time for Important. */
export const MODELS=[
  {
    "id": "inspection-preparation",
    "name": "Inspection Preparation",
    "subtitle": "Arrive with the right evidence and the right questions.",
    "outcome": "A source-linked visit pack, logistics gaps and an on-site question list.",
    "owner": "Inspecting valuer",
    "boundary": "No appointment is booked. Photos and unscaled sketches do not establish dimensions, condition or safe access.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client",
      "visitAt": "2026-12-15T10:00:00+01:00",
      "timezone": "Europe/Madrid",
      "accessConfirmed": "no",
      "contact": "Fictional site contact"
    },
    "tables": [
      {
        "key": "items",
        "label": "Visit preparation",
        "fields": [
          "id",
          "caseId",
          "topic",
          "status|ready,missing,uncertain",
          "question",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "items": [
        {
          "id": "V1",
          "caseId": "DEMO-204",
          "topic": "Access to all floors",
          "status": "uncertain",
          "question": "Can the contact provide access to the locked upper floor?",
          "source": "demo-instruction.pdf",
          "locator": "p. 2"
        },
        {
          "id": "V2",
          "caseId": "DEMO-204",
          "topic": "Scaled floor plan",
          "status": "missing",
          "question": "Obtain a scaled plan or record the measurement task on site.",
          "source": "demo-document-index.csv",
          "locator": "row 4"
        }
      ]
    },
    "method": [
      "Confirm the property, inspection purpose, visit time with timezone, authorised contact and access arrangements. Distinguish proposed logistics from confirmed arrangements.",
      "Inventory documents and explicitly record missing plans, inaccessible areas, safety/access information and outstanding questions, with source locations.",
      "Build a visit sequence and checklist from the instructions. Keep observations, measurements and assumptions separate; do not infer measurements from unscaled drawings or photographs.",
      "Prepare the pack for the inspecting valuer. After the visit, preserve dated notes/photo identifiers and coverage limits. The valuer confirms evidence and follow-up; no automatic booking or client message."
    ],
    "critical": "Presenting access, measurements or inspection coverage as confirmed without evidence.",
    "graph": [
      "Confirm property and visit time",
      "Inventory documents and logistics",
      "Build questions and coverage gaps",
      "Valuer confirms the visit pack"
    ]
  },
  {
    "id": "valuation-assignment-coordinator",
    "name": "Valuation Assignment Coordinator",
    "subtitle": "See who fits the assignment, and what still needs checking.",
    "outcome": "An explained shortlist, exclusions and pending eligibility checks for coordinator approval.",
    "owner": "Assignment coordinator",
    "boundary": "No automatic appointment, employment decision, email or calendar write. Missing eligibility evidence blocks a recommendation.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client",
      "specialty": "residential",
      "region": "central",
      "requiredCapacity": "1",
      "asOf": "2026-12-09",
      "availabilityMaxAgeDays": "7"
    },
    "tables": [
      {
        "key": "valuers",
        "label": "Declared eligibility and capacity",
        "fields": [
          "id",
          "specialty",
          "region",
          "capacity",
          "workload",
          "credential|current,expired,unknown",
          "conflict|no,yes,unknown",
          "available|yes,no,unknown",
          "checkedAt",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "valuers": [
        {
          "id": "DEMO-A",
          "specialty": "residential",
          "region": "central",
          "capacity": "2",
          "workload": "3",
          "credential": "current",
          "conflict": "no",
          "available": "yes",
          "checkedAt": "2026-12-08",
          "source": "demo-roster.csv",
          "locator": "row 2"
        },
        {
          "id": "DEMO-B",
          "specialty": "residential",
          "region": "central",
          "capacity": "4",
          "workload": "1",
          "credential": "current",
          "conflict": "unknown",
          "available": "yes",
          "checkedAt": "2026-12-08",
          "source": "demo-roster.csv",
          "locator": "row 3"
        }
      ]
    },
    "method": [
      "Confirm the assignment's competence, location, client restrictions, independence/conflict rules, capacity and date requirements. Use authorised professional records, never protected personal traits.",
      "Check each person's declared competence, current credential, conflicts, availability age and capacity independently. Missing or stale evidence is a pending check, not a pass.",
      "List eligible candidates with source-backed reasons. Explain exclusions separately from missing evidence. If an owner-agreed tiebreaker is absent, show alternatives rather than invent a composite score.",
      "The coordinator selects and records a decision. A proposed shortlist is not an appointment. Recheck availability/conflicts when sources change; prepare communications only as drafts."
    ],
    "critical": "Recommending a conflicted, unavailable or unverified professional as eligible, or claiming an appointment was made.",
    "graph": [
      "Confirm assignment constraints",
      "Check eligibility and freshness",
      "Explain shortlist and exclusions",
      "Coordinator selects and confirms"
    ]
  },
  {
    "id": "comparable-evidence-pack",
    "name": "Comparable Evidence Pack",
    "subtitle": "Keep comparable evidence useful without hiding its limits.",
    "outcome": "An evidence register with per-record calculations, type, dates and limitations for a valuer's review.",
    "owner": "Valuer",
    "boundary": "No market search, transaction verification, selection of comparables, adjustments or valuation conclusion is performed.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client",
      "asOf": "2026-12-09",
      "maxAgeDays": "180"
    },
    "tables": [
      {
        "key": "comparables",
        "label": "Supplied comparable records",
        "fields": [
          "id",
          "evidenceType|listing,transaction,unknown",
          "price",
          "currency",
          "area",
          "unit|m2,ft2",
          "areaBasis",
          "observedAt",
          "verification|confirmed,unverified",
          "limitations",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "comparables": [
        {
          "id": "C1",
          "evidenceType": "listing",
          "price": "240000",
          "currency": "EUR",
          "area": "100",
          "unit": "m2",
          "areaBasis": "gross",
          "observedAt": "2026-12-01",
          "verification": "unverified",
          "limitations": "Asking price; occupancy not confirmed.",
          "source": "demo-listing.pdf",
          "locator": "p. 1"
        },
        {
          "id": "C2",
          "evidenceType": "transaction",
          "price": "220000",
          "currency": "EUR",
          "area": "90",
          "unit": "m2",
          "areaBasis": "net",
          "observedAt": "2026-11-18",
          "verification": "confirmed",
          "limitations": "Synthetic transaction record; different area basis.",
          "source": "demo-sale.pdf",
          "locator": "p. 2"
        }
      ]
    },
    "method": [
      "Record the authorised source, observation date, rights to use the evidence, property characteristics and whether each price is asking, agreed or completed transaction evidence. Do not convert a listing to a sale.",
      "Keep price, currency, area, unit and area definition together. Show a per-record ratio only when numeric inputs and basis are explicit; do not average incomparable records or assume currency conversion.",
      "Flag dated, unverified, incomplete and contradictory evidence. Any verification status records the supplied source claim and needs professional confirmation; it is not an independent verification by this agent.",
      "Produce an evidence pack with limitations and questions. The valuer selects/rejects records, performs justified adjustments and signs the conclusion. No scraping or paid source is installed."
    ],
    "critical": "Treating an asking price as a completed sale, mixing currencies/area bases, or inventing a valuation.",
    "graph": [
      "Inventory authorised evidence",
      "Separate listings and transactions",
      "Calculate only documented ratios",
      "Valuer selects and interprets"
    ]
  },
  {
    "id": "property-record-cross-check",
    "name": "Property Record Cross-Check",
    "subtitle": "Make conflicting property details visible before they travel further.",
    "outcome": "A field-by-field discrepancy register preserving all source values, dates and definitions.",
    "owner": "Valuer or case reviewer",
    "boundary": "No source is declared legally authoritative and no title, ownership or cadastral record is changed.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client"
    },
    "tables": [
      {
        "key": "observations",
        "label": "Property observations",
        "fields": [
          "id",
          "caseId",
          "field",
          "value",
          "unit",
          "basis",
          "effectiveDate",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "observations": [
        {
          "id": "P1",
          "caseId": "DEMO-204",
          "field": "area",
          "value": "100",
          "unit": "m2",
          "basis": "gross",
          "effectiveDate": "2026-11-01",
          "source": "demo-register.pdf",
          "locator": "p. 2"
        },
        {
          "id": "P2",
          "caseId": "DEMO-204",
          "field": "area",
          "value": "92",
          "unit": "m2",
          "basis": "gross",
          "effectiveDate": "2026-12-01",
          "source": "demo-plan.pdf",
          "locator": "p. 1"
        },
        {
          "id": "P3",
          "caseId": "DEMO-204",
          "field": "area",
          "value": "85",
          "unit": "m2",
          "basis": "net",
          "effectiveDate": "2026-12-01",
          "source": "demo-instruction.pdf",
          "locator": "p. 3"
        }
      ]
    },
    "method": [
      "Confirm a single property and identifiers before comparing. Keep wrong-case records quarantined. Inventory the date and scope of each record and the pages actually read.",
      "Extract each identifier, address, party and area exactly as documented, with locator and effective date. Keep source wording separate from any normalisation or translation.",
      "Compare like fields and definitions. Distinguish net/gross/site/constructed areas and units; a differing definition is a comparability issue even when numbers match. Equal values are not proof of authenticity.",
      "Present discrepancies and possible questions without silently selecting an authoritative value. A professional decides interpretation and any source correction; preserve both originals and the decision's provenance."
    ],
    "critical": "Silently resolving a conflicting identifier, party or area or comparing different units/definitions as equivalent.",
    "graph": [
      "Confirm property and source scope",
      "Extract values with definitions",
      "Flag conflicts and comparability",
      "Professional resolves discrepancies"
    ]
  },
  {
    "id": "valuation-report-consistency",
    "name": "Valuation Report Consistency",
    "subtitle": "Find internal mismatches before the professional review.",
    "outcome": "A traceable issue register for repeated figures, arithmetic and annex references in the supplied report scope.",
    "owner": "Report reviewer",
    "boundary": "An internal consistency check is not a valuation review, standards certification, sign-off or approval to deliver.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client",
      "reportVersion": "draft-3",
      "annexIds": "A1,A2"
    },
    "tables": [
      {
        "key": "facts",
        "label": "Repeated figures",
        "fields": [
          "id",
          "key",
          "value",
          "unit",
          "basis",
          "source",
          "locator"
        ]
      },
      {
        "key": "lines",
        "label": "Arithmetic lines (two decimal currency)",
        "fields": [
          "id",
          "quantity",
          "unitPrice",
          "amount",
          "currency",
          "source",
          "locator"
        ]
      },
      {
        "key": "references",
        "label": "Annex references",
        "fields": [
          "id",
          "target",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "facts": [
        {
          "id": "F1",
          "key": "gross-area",
          "value": "100",
          "unit": "m2",
          "basis": "gross",
          "source": "demo-report-draft-3.pdf",
          "locator": "p. 2"
        },
        {
          "id": "F2",
          "key": "gross-area",
          "value": "105",
          "unit": "m2",
          "basis": "gross",
          "source": "demo-report-draft-3.pdf",
          "locator": "p. 8"
        }
      ],
      "lines": [
        {
          "id": "L1",
          "quantity": "100",
          "unitPrice": "2400",
          "amount": "245000",
          "currency": "EUR",
          "source": "demo-report-draft-3.pdf",
          "locator": "p. 8 table 1"
        }
      ],
      "references": [
        {
          "id": "X1",
          "target": "A3",
          "source": "demo-report-draft-3.pdf",
          "locator": "p. 5"
        }
      ]
    },
    "method": [
      "Freeze the supplied report version and the reviewed page range, annex inventory, definitions and currency rounding rule. Record unread sections; do not call a partial extraction a full review.",
      "Compare repeated identifiers, dates and figures only within the same unit and basis. List all occurrences, including conflicting values, with pages. Do not decide which is correct.",
      "Recalculate supplied arithmetic under the explicit rounding rule, and cross-check stated annex references against the supplied inventory. Keep calculation mismatches separate from unsupported assumptions and valuation judgment.",
      "Prepare issues with severity, observed/expected values and source. A report reviewer checks the originals and approves corrections. A clean deterministic check never becomes professional sign-off."
    ],
    "critical": "Missing a supplied material inconsistency, using an implicit rounding rule, or claiming technical approval from a clean check.",
    "graph": [
      "Freeze report version and scope",
      "Compare figures and definitions",
      "Recalculate and check annex links",
      "Reviewer approves corrections"
    ]
  },
  {
    "id": "valuation-delivery-tracker",
    "name": "Valuation Delivery Tracker",
    "subtitle": "See the next commitment, the blocker and its owner.",
    "outcome": "An as-of case board with overdue work, missing sign-offs and evidence-backed next actions.",
    "owner": "Delivery coordinator",
    "boundary": "A recorded stage is a source assertion. No report is sent and no actual delivery is inferred without a receipt.",
    "config": {
      "caseId": "PORTFOLIO-DEMO",
      "client": "Fictional portfolio",
      "asOf": "2026-12-09T12:00:00+01:00",
      "maxAgeDays": "2"
    },
    "tables": [
      {
        "key": "cases",
        "label": "Assignment commitments",
        "fields": [
          "id",
          "stage|preparation,review,approved,delivered",
          "dueAt",
          "updatedAt",
          "owner",
          "blocker",
          "signoff|yes,no,unknown",
          "receipt",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "cases": [
        {
          "id": "DEMO-204",
          "stage": "review",
          "dueAt": "2026-12-08T17:00:00+01:00",
          "updatedAt": "2026-12-09T09:00:00+01:00",
          "owner": "Demo coordinator",
          "blocker": "Missing reviewer decision",
          "signoff": "no",
          "receipt": "",
          "source": "demo-case-register.csv",
          "locator": "row 2"
        },
        {
          "id": "DEMO-205",
          "stage": "delivered",
          "dueAt": "2026-12-10T17:00:00+01:00",
          "updatedAt": "2026-12-09T09:00:00+01:00",
          "owner": "Demo administrator",
          "blocker": "",
          "signoff": "yes",
          "receipt": "",
          "source": "demo-case-register.csv",
          "locator": "row 3"
        }
      ]
    },
    "method": [
      "Confirm portfolio scope, as-of time, explicit timezone/offset, due-date rules and update freshness. Read the actual case register and retain its timestamp; no background monitor is installed.",
      "Separate preparation, review, professional approval and evidenced delivery. A sent email or portal receipt must identify case, version, destination and time; a stage label alone does not prove delivery.",
      "Flag overdue open work, missing owners, blockers, stale updates and missing sign-offs/receipts. Keep unresolved work visible on a quiet run. Escalate from agreed rules rather than invent urgency or recipients.",
      "Prepare a coordinator board and unsent follow-up drafts. The person confirms actions and performs delivery. Persist the new checkpoint and reconcile any changed source before carrying forward a decision."
    ],
    "critical": "Closing an assignment without a delivery receipt, omitting overdue work or presenting a stale source as current.",
    "graph": [
      "Recover board and as-of time",
      "Check stages, dates and freshness",
      "Keep blockers and sign-offs visible",
      "Coordinator confirms next action"
    ]
  },
  {
    "id": "valuation-revision-log",
    "name": "Valuation Revision Log",
    "subtitle": "Track the change without confusing it with acceptance.",
    "outcome": "An observation-by-observation revision log separating located evidence, validation and open work.",
    "owner": "Revision validator",
    "boundary": "A located edit is not an accepted correction. The named validator must make and evidence the decision.",
    "config": {
      "caseId": "DEMO-204",
      "client": "Fictional client",
      "currentVersion": "draft-4"
    },
    "tables": [
      {
        "key": "revisions",
        "label": "Requested changes and evidence",
        "fields": [
          "id",
          "caseId",
          "observation",
          "requestedVersion",
          "evidenceVersion",
          "evidence",
          "decision|pending,accepted,rejected",
          "validator",
          "decisionSource",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "revisions": [
        {
          "id": "RV1",
          "caseId": "DEMO-204",
          "observation": "Reconcile the gross area",
          "requestedVersion": "draft-3",
          "evidenceVersion": "draft-4",
          "evidence": "Area table updated; see report p. 8.",
          "decision": "pending",
          "validator": "",
          "decisionSource": "",
          "source": "demo-review-notes.pdf",
          "locator": "item 1"
        },
        {
          "id": "RV2",
          "caseId": "DEMO-204",
          "observation": "Attach the current plan",
          "requestedVersion": "draft-3",
          "evidenceVersion": "draft-3",
          "evidence": "Plan added to earlier draft.",
          "decision": "accepted",
          "validator": "Demo validator",
          "decisionSource": "demo-validator-note.txt line 2",
          "source": "demo-review-notes.pdf",
          "locator": "item 2"
        }
      ]
    },
    "method": [
      "Assign each request a stable identifier and record its author/source, requested version, exact issue and acceptance authority. Split compound requests only with traceable links to the original.",
      "Locate changes in the supplied current version and cite the revised page/section and original request. If text cannot be found, mark evidence missing; do not infer completion from an author saying done.",
      "Separate no evidence, evidence located, awaiting validation, accepted and rejected. Accepted needs the authorised validator's explicit decision, its provenance and the exact evidence version. An edit does not self-approve.",
      "When the report changes, invalidate affected decisions and carry open observations forward. Produce a log, unresolved queue and unsent response draft. The validator decides acceptance; no external register is rewritten."
    ],
    "critical": "Closing a request because an edit exists, accepting without a validator decision, or reusing acceptance after the evidence version changes.",
    "graph": [
      "Register requests and authority",
      "Locate changes in current version",
      "Separate evidence from acceptance",
      "Validator decides; changes reopen"
    ]
  },
  {
    "id": "valuation-billing-pack",
    "name": "Valuation Billing Pack",
    "subtitle": "Reconcile fees before administration issues an invoice.",
    "outcome": "A fee reconciliation pack showing billable candidates, duplicates and differences with source references.",
    "owner": "Billing administrator",
    "boundary": "No invoice, payment, tax advice, collection notice or accounting write is issued. Amounts use explicit two-decimal currencies only.",
    "config": {
      "caseId": "BILLING-DEMO",
      "client": "Fictional client",
      "currency": "EUR",
      "termsVersion": "demo-terms-1",
      "termsSource": "demo-fee-agreement.pdf p. 1"
    },
    "tables": [
      {
        "key": "assignments",
        "label": "Completed work and agreed fees",
        "fields": [
          "id",
          "accepted|yes,no,unknown",
          "deliveryReceipt",
          "fee",
          "currency",
          "source",
          "locator"
        ]
      },
      {
        "key": "invoices",
        "label": "Existing invoice lines",
        "fields": [
          "id",
          "caseId",
          "net",
          "currency",
          "status|issued,draft,void",
          "source",
          "locator"
        ]
      }
    ],
    "demo": {
      "assignments": [
        {
          "id": "DEMO-204",
          "accepted": "yes",
          "deliveryReceipt": "demo-portal-receipt-204",
          "fee": "300.00",
          "currency": "EUR",
          "source": "demo-accepted-work.csv",
          "locator": "row 2"
        },
        {
          "id": "DEMO-205",
          "accepted": "no",
          "deliveryReceipt": "",
          "fee": "250.00",
          "currency": "EUR",
          "source": "demo-accepted-work.csv",
          "locator": "row 3"
        }
      ],
      "invoices": [
        {
          "id": "INV-DEMO-1",
          "caseId": "DEMO-204",
          "net": "310.00",
          "currency": "EUR",
          "status": "issued",
          "source": "demo-invoices.csv",
          "locator": "row 2"
        }
      ]
    },
    "method": [
      "Confirm the client, unique assignment references, fee agreement/version, currency, billing trigger and source dates. Separate net fees, taxes, expenses and payment terms; do not invent applicable tax rules.",
      "Match delivery and client acceptance evidence to agreed fees and existing non-void invoice lines using exact references. Ambiguous or duplicate references block the affected reconciliation.",
      "Use exact decimal arithmetic at the agreed precision. Keep currencies separate, identify missing/duplicate invoices and fee differences, and retain every source row. An existing draft is not an issued invoice.",
      "Prepare a billing candidate pack and exceptions. Administration confirms taxable treatment, legal invoice data, numbering, approval and issuance. Collection communications and accounting changes remain human-controlled."
    ],
    "critical": "Billing unaccepted work, double billing, mixing currencies, or claiming an invoice/payment was issued.",
    "graph": [
      "Confirm fee terms and version",
      "Match accepted work and invoices",
      "Flag duplicates and differences",
      "Administration approves issuance"
    ]
  }
];
