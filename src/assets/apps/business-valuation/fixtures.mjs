// Original synthetic fixture / annotations: CC BY4.0. No market data.
export const VERSION="0.1.0";
export const LABEL="FICTITIOUS EDUCATIONAL SAMPLE — no real pharmacy is represented or valued";
export const FIXTURE={
  "fixture_id": "TFI-BVS-ZOCODOVER-SYNTHETIC-01",
  "as_of": "2026-12-10",
  "basis": "educational_simulation_only",
  "currency": "EUR",
  "fictional": true,
  "geographical_context": {
    "area": "Plaza de Zocodover",
    "municipality": "Toledo",
    "region": "Castilla-La Mancha",
    "country": "ES",
    "scope": "Geography only. No real pharmacy is represented. No exact street number, trade name, owner, or offer."
  },
  "deal_context": {
    "mode": "synthetic_pharmacy_operating_assets",
    "buyer_eligibility": "unknown",
    "transfer_authorisation": "unknown",
    "premises_included": false,
    "rent_in_operating_costs": true,
    "stock_scope": "Normal usable inventory is included in normalized working capital; no separate stock premium.",
    "market_comparables": {
      "status": "insufficient",
      "confirmed_transactions": []
    }
  },
  "pnl_fixture": {
    "period": "fictional twelve months before the demonstration date",
    "revenue_net_of_indirect_tax": 900000,
    "cost_of_goods": 630000,
    "paid_payroll": 88000,
    "reported_rent": 18000,
    "other_ordinary_operating_expenses": 32000,
    "documented_synthetic_nonrecurring_expense": 10000,
    "included_owner_compensation": 0,
    "owner_replacement_cost": 45000,
    "normalized_annual_rent": 24000,
    "observed_source": "all financial fields are fabricated internal test fixtures; no market inference"
  },
  "cashflow_fixture": {
    "depreciation_amortisation": 9000,
    "economic_cash_tax_rate": 0.25,
    "maintenance_and_growth_capex": 12000,
    "incremental_normalized_working_capital": 4000,
    "valuation_cashflow_basis": "unlevered operating cash after hypothetical tax and reinvestment, before financing",
    "forward_assumes_normalized_year1_fcff": 47000,
    "forecast_years": 5,
    "explicit_nominal_fcff_growth": 0.02,
    "illustrative_discount_rate": 0.12,
    "terminal_nominal_growth": 0.01,
    "discount_convention": "year-end",
    "terminal_basis": "illustrative FCFF, no legal transfer or market assumption"
  },
  "sensitivity_inputs": {
    "discount_rates": [
      0.1,
      0.12,
      0.15
    ],
    "terminal_growth_rates": [
      0,
      0.01,
      0.02
    ],
    "downside_cfads": 25000
  },
  "financing_test_only": {
    "debt_principal": 200000,
    "annual_rate": 0.06,
    "years": 7,
    "repayments": "equal annual, no fees or balloon; purely hypothetical",
    "base_cfads": 47000,
    "downside_cfads": 25000,
    "liquidity_floor": "unverified",
    "purchase_price": "not supplied",
    "allowed_real_max_price": null,
    "one_period_stress_additional_inventory_receivables": 22000,
    "stress_normalized_ebitda_unchanged": 81000,
    "stress_operating_dcf_reset": "separate approved operating case only; financing stress alone does not overwrite the baseline enterprise value"
  }
};
export const CONTEXT={
  "country": "Spain",
  "region": "Castilla-La Mancha",
  "authority": "JCCM — pharmacy transmission context only",
  "procedure": "Synthetic pharmacy operating-asset scenario — no transfer filing",
  "profileVersion": "Profile 1.0 — 2026-12-10",
  "currency": "EUR",
  "valuationDate": "2026-12-10",
  "purpose": "Educational operating enterprise scenario",
  "scope": "Operating assets; rented premises excluded; normal stock in NWC"
};
export const PARAMETERS={
  "ownerReplacementCost": {
    "label": "Economic owner replacement cost",
    "value": 45000,
    "unit": "EUR/year",
    "source": "PNL",
    "min": 0,
    "max": 1000000
  },
  "annualRent": {
    "label": "Normalized annual rent",
    "value": 24000,
    "unit": "EUR/year",
    "source": "PNL",
    "min": 0,
    "max": 1000000
  },
  "capex": {
    "label": "Maintenance and growth capex",
    "value": 12000,
    "unit": "EUR/year",
    "source": "CASH",
    "min": 0,
    "max": 1000000
  },
  "deltaNwc": {
    "label": "Incremental normalized working capital",
    "value": 4000,
    "unit": "EUR/year",
    "source": "CASH",
    "min": 0,
    "max": 1000000
  },
  "fcffGrowth": {
    "label": "Explicit FCFF growth, years 2–5",
    "value": 0.02,
    "unit": "decimal annual rate",
    "source": "CASH",
    "min": -0.2,
    "max": 0.2
  },
  "discountRate": {
    "label": "Illustrative enterprise discount rate",
    "value": 0.12,
    "unit": "decimal annual rate",
    "source": "CASH",
    "min": 0.001,
    "max": 0.5
  },
  "terminalGrowth": {
    "label": "Terminal FCFF growth",
    "value": 0.01,
    "unit": "decimal annual rate",
    "source": "CASH",
    "min": -0.05,
    "max": 0.08
  },
  "debtPrincipal": {
    "label": "Hypothetical debt principal",
    "value": 200000,
    "unit": "EUR",
    "source": "FINANCE",
    "min": 0,
    "max": 1000000
  },
  "debtRate": {
    "label": "Hypothetical annual debt rate",
    "value": 0.06,
    "unit": "decimal annual rate",
    "source": "FINANCE",
    "min": 0,
    "max": 0.5
  },
  "debtYears": {
    "label": "Equal annual amortising payments",
    "value": 7,
    "unit": "years",
    "source": "FINANCE",
    "min": 1,
    "max": 30
  },
  "extraStressNwc": {
    "label": "One-period additional inventory/receivables stress",
    "value": 22000,
    "unit": "EUR",
    "source": "FINANCE",
    "min": 0,
    "max": 1000000
  }
};
export const SOURCES=[
  {
    "id": "PNL",
    "title": "Fictional P&L and normalization",
    "locator": "fixture.json §pnl_fixture",
    "kind": "illustrative fixture",
    "text": "EUR 900,000 sales −630,000 COGS −88,000 paid payroll −18,000 rent −32,000 ordinary expenses −10,000 synthetic documented one-off =122,000 reported EBITDA. Remove the one-off once; replace unpaid owner labour with 45,000 economic pay; normalize rent to24,000. No real accounts.",
    "url": null,
    "version": "1",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "EUR",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "CASH",
    "title": "Fictional FCFF and DCF assumptions",
    "locator": "fixture.json §cashflow_fixture",
    "kind": "illustrative fixture",
    "text": "D&A9,000; hypothetical economic cash tax25% of EBIT; capex12,000; incremental NWC4,000. Year-one FCFF47,000, five year-end flows, explicit growth2%, enterprise rate12%, terminal growth1%. This25% is not a statement of Spanish owner taxation.",
    "url": null,
    "version": "1",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "EUR",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "FINANCE",
    "title": "Fictional debt and one-period stress",
    "locator": "fixture.json §financing_test_only",
    "kind": "illustrative fixture",
    "text": "Debt200,000 at6%, seven equal annual amortising payments, no fees/balloon/grace. Stipulated comparable CFADS47,000; stress adds22,000 inventory/receivables, leaving25,000. This stress keeps normalized EBITDA81,000 unchanged and does not reset operating DCF. Variant DCF changes do not silently rewrite stipulated financing CFADS.",
    "url": null,
    "version": "1",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "EUR",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "SCOPE",
    "title": "Fictional operating assets and unknown permissions",
    "locator": "fixture.json §deal_context",
    "kind": "illustrative fixture",
    "text": "Premises rented and excluded; rent is in operating costs. Normal usable inventory already in normalized working capital. Seller debts do not automatically transfer in an asset deal. No real entity, offer, address pin, market comparables, price, buyer eligibility or transmission permission.",
    "url": null,
    "version": "1",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "EUR",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "RENT-V2",
    "title": "Synthetic replacement rent assumption",
    "locator": "embedded revision2 §annualRent",
    "kind": "illustrative fixture",
    "text": "Scenario revision2 proposes normalized rent27,000 instead of24,000. Original reported rent18,000 and all original fixture records remain unchanged; this is a prospective assumption, not observed accounts.",
    "url": null,
    "version": "2",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "EUR",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "SEARCH",
    "title": "Search-fund acquisition and operator lens",
    "locator": "Stanford supplied primer; source-opening unavailable in this build",
    "kind": "research reference",
    "text": "Separate search funding, acquisition financing, operator transition and exit. Check sustainable cash, owner replacement and downside debt service. No study acquisition multiple is applied to this pharmacy.",
    "url": "https://www.gsb.stanford.edu/faculty-research/case-studies/primer-search-funds-practical-guide-entrepreneurs-embarking-search",
    "version": "supplied 2026 research; live page not verified",
    "checkedAt": "Research supplied; source-opening unavailable",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "FUND",
    "title": "Private-fund mechanics",
    "locator": "SEC Starting a Private Fund",
    "kind": "research reference",
    "text": "Pooling investment capital is distinct from individual portfolio-company value and from fund-level returns. VC and buyout underwriting are separate.",
    "url": "https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/starting-private-fund",
    "version": "2024-06-12 reference",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "IPEV",
    "title": "Private-capital fair-value guidance",
    "locator": "IPEV2025 guidance landing page",
    "kind": "research reference",
    "text": "Fair-value reporting has its own scope, rights and calibration; it is not an acquisition price or a legal ownership route. No actual comparable transaction was supplied.",
    "url": "https://www.privateequityvaluation.com/Valuation-Guidelines",
    "version": "2025 guidance landing page",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "OWNER",
    "title": "Owner earnings and reinvestment",
    "locator": "Berkshire1986 letter — owner earnings discussion",
    "kind": "research reference",
    "text": "Accounting profit alone does not establish cash available to owners; maintenance investment and necessary working capital matter. The sample uses unlevered FCFF instead of calling EBITDA owner earnings.",
    "url": "https://www.berkshirehathaway.com/letters/1986.html",
    "version": "1986 letter",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "DCF",
    "title": "Cash-flow/rate matching",
    "locator": "Damodaran Valuation — Firm Valuation / First Law",
    "kind": "research reference",
    "text": "Match unlevered FCFF with an enterprise discount rate; do not deduct buyer debt service in FCFF or mix owner/equity cash with an enterprise rate.",
    "url": "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/val.html",
    "version": "public teaching reference",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "CLM",
    "title": "CLM pharmacy eligibility and authorization context",
    "locator": "Ley5/2005 arts.3,20,21,23,25",
    "kind": "legal reference",
    "text": "Eligibility and transmission authorization require separate professional evidence. Positive financial scenarios and a fund vehicle do not establish them. No statutory route is executed.",
    "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2005-14494&p=20260416&tn=1",
    "version": "consolidated update2026-04-16",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "NATIONAL",
    "title": "National transmission context",
    "locator": "Ley16/1997 art.4",
    "kind": "legal reference",
    "text": "Pharmacist eligibility is separate from enterprise arithmetic. Exact conditions and authority review remain pending.",
    "url": "https://www.boe.es/buscar/act.php?id=BOE-A-1997-9022#a4",
    "version": "1997-04-26 text",
    "checkedAt": "2026-12-10",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  },
  {
    "id": "JCCM",
    "title": "Supplied regional transmission procedure link",
    "locator": "JCCM JUM / supplied Decreto11/2019 context",
    "kind": "legal reference",
    "text": "Supplied research link; live opening was unavailable in this build. Actual process, permissions and applicability remain professionally unverified. No form, portal or submission is used.",
    "url": "https://www.jccm.es/sede/tramite/JUM",
    "version": "supplied research reference",
    "checkedAt": "Research supplied; source-opening unavailable",
    "owner": "Time for Important synthetic fixture author / research-record curator",
    "currency": "not a financial input",
    "date": "2026-12-10",
    "purpose": "Educational synthetic operating enterprise scenario"
  }
];
