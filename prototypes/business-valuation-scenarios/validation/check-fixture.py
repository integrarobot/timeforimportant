from decimal import Decimal as D
from pathlib import Path
import json
p=Path(__file__).with_name('zocodover-pharmacy-synthetic-fixture.json')
s=json.loads(p.read_text(),parse_float=D)
e=s['expected']; y=s['pnl_fixture']; f=s['cashflow_fixture']; loan=s['financing_test_only']
rep=y['revenue_net_of_indirect_tax']-sum(y[k] for k in ('cost_of_goods','paid_payroll','reported_rent','other_ordinary_operating_expenses','documented_synthetic_nonrecurring_expense'))
adj=rep+y['documented_synthetic_nonrecurring_expense']+y['included_owner_compensation']-y['owner_replacement_cost']-(y['normalized_annual_rent']-y['reported_rent'])
tax=(adj-f['depreciation_amortisation'])*f['economic_cash_tax_rate']
cf=adj-tax-f['maintenance_and_growth_capex']-f['incremental_normalized_working_capital']
assert (rep,adj,tax,cf)==tuple(e[k] for k in ('reported_ebitda','normalized_ebitda','hypothetical_operating_cash_taxes','year1_fcff'))
flows=[cf*(1+f['explicit_nominal_fcff_growth'])**t for t in range(f['forecast_years'])]
cent=D('.01')
def values(r,g):
    if r<=g: raise ValueError('Terminal growth must be below discount rate')
    pv=sum(x/(1+r)**t for t,x in enumerate(flows,1))
    tv=flows[-1]*(1+g)/(r-g)/(1+r)**len(flows)
    return pv,tv,(pv+tv)
p,t,ev=values(f['illustrative_discount_rate'],f['terminal_nominal_growth'])
assert tuple(x.quantize(cent) for x in (p,t,ev))==tuple(e[k] for k in ('pv_explicit','pv_terminal','conditional_operating_ev'))
assert abs((t/ev)-e['terminal_share'])<D('1e-8')
debt_payment=loan['debt_principal']*loan['annual_rate']/(1-(1+loan['annual_rate'])**(-loan['years']))
assert debt_payment.quantize(cent)==e['annual_debt_service']
assert abs(loan['base_cfads']/debt_payment-e['base_dscr'])<D('1e-8')
assert abs(loan['downside_cfads']/debt_payment-e['downside_dscr'])<D('1e-8')
rates=list(map(D,s['sensitivity_inputs']['discount_rates']))
growth=list(map(D,s['sensitivity_inputs']['terminal_growth_rates']))
assert all(values(rates[0],g)[2]>values(rates[1],g)[2]>values(rates[2],g)[2] for g in growth)
assert all(values(r,growth[0])[2]<values(r,growth[1])[2]<values(r,growth[2])[2] for r in rates)
try: values(D('.02'),D('.02')); raise AssertionError('r=g incorrectly passed')
except ValueError: pass
assert s['fictional'] and not e['transaction_ready'] and e['market_price'] is None and e['market_comparables_result'] is None and e['venture_capital_result'] is None
print('PASS: independent decimal calculations and synthetic guard conditions.')
print('All notional EV figures below are educational scenario outputs, not market prices or valuation of a real entity.')
for r in rates:
 print('r',r,'by g',[(g,values(r,g)[2].quantize(cent)) for g in growth])
