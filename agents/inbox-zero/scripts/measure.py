#!/usr/bin/env python3
"""Summarise private pilot observations. Never establishes causal savings or acceptance."""
import argparse
import csv
import json
import math
from collections import defaultdict
from datetime import date

COUNTS = ('units', 'accepted_results', 'missed_commitments', 'overdue_actions', 'duplicates', 'unauthorised_actions', 'false_closures')
VALUES = ('manual_minutes', 'review_minutes', 'correction_minutes', 'maintenance_minutes', 'service_cost')

def nonnegative(value):
    n = float(value)
    if not math.isfinite(n) or n < 0:
        raise ValueError('Values must be finite and nonnegative')
    return n

def summarise(rows, setup_minutes, amortisation_workdays):
    setup_minutes = nonnegative(setup_minutes)
    amortisation_workdays = nonnegative(amortisation_workdays)
    if not amortisation_workdays or not rows:
        raise ValueError('Need observations and a positive amortisation horizon')
    periods = {'baseline': defaultdict(list), 'pilot': defaultdict(list)}
    seen = set()
    for raw in rows:
        r = dict(raw)
        if r['period'] not in periods or not r['stratum'].strip():
            raise ValueError('Define baseline/pilot and a workload stratum')
        date.fromisoformat(r['date'])
        key = (r['period'], r['date'], r['stratum'])
        if key in seen:
            raise ValueError('Duplicate date/stratum observation')
        seen.add(key)
        for field in COUNTS + VALUES:
            r[field] = nonnegative(r[field])
            if field in COUNTS and not r[field].is_integer():
                raise ValueError('Counts must be whole numbers')
        if r['accepted_results'] > r['units']:
            raise ValueError('Accepted results exceed units')
        if r['units'] == 0 and any(r[x] for x in ('accepted_results', 'missed_commitments', 'overdue_actions', 'duplicates', 'false_closures')):
            raise ValueError('Case outcomes need inspected units')
        periods[r['period']][r['stratum']].append(r)
    def human(items):
        return sum(sum(r[f] for f in VALUES if f != 'service_cost') for r in items)
    baseline, pilot = periods['baseline'], periods['pilot']
    if not baseline or not pilot:
        raise ValueError('Need both baseline and pilot observations')
    missing = sorted(s for s in pilot if s not in baseline or sum(r['units'] for r in baseline[s]) == 0)
    all_pilot = [r for group in pilot.values() for r in group]
    days = len({r['date'] for r in all_pilot})
    if amortisation_workdays < days:
        raise ValueError('Amortisation horizon must cover the observed pilot days')
    setup_allocation = setup_minutes * days / amortisation_workdays
    total = human(all_pilot) + setup_allocation
    comparable_estimate = None if missing else sum(
        human(baseline[s]) / sum(r['units'] for r in baseline[s]) * sum(r['units'] for r in items)
        for s, items in pilot.items())
    accepted = sum(r['accepted_results'] for r in all_pilot)
    cost = sum(r['service_cost'] for r in all_pilot)
    quality = {f: int(sum(r[f] for r in all_pilot)) for f in COUNTS if f not in ('units', 'accepted_results')}
    critical = bool(quality['unauthorised_actions'] or quality['false_closures'])
    return {
        'scope': 'observed workload comparison, not causal impact or acceptance',
        'baseline_dates': sorted({r['date'] for g in baseline.values() for r in g}),
        'pilot_dates': sorted({r['date'] for r in all_pilot}),
        'pilot_strata': sorted(pilot), 'unmatched_strata': missing,
        'pilot_units': int(sum(r['units'] for r in all_pilot)), 'accepted_results': int(accepted),
        'baseline_minutes_for_pilot_mix': comparable_estimate,
        'pilot_human_minutes': human(all_pilot), 'setup_minutes': setup_minutes,
        'amortisation_workdays': amortisation_workdays, 'allocated_setup_minutes': setup_allocation,
        'pilot_minutes_with_setup': total,
        'observed_net_minutes': None if comparable_estimate is None else comparable_estimate - total,
        'service_cost': cost, 'service_cost_per_accepted_result': cost / accepted if accepted else None,
        'human_minutes_per_accepted_result': total / accepted if accepted else None,
        'quality': quality, 'critical_incident': critical,
        'decision': 'pause affected work and investigate' if critical else 'requires process owner review',
    }

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('csv_file'); p.add_argument('--setup-minutes', type=float, required=True)
    p.add_argument('--amortisation-workdays', type=float, required=True)
    a = p.parse_args()
    try:
        with open(a.csv_file, newline='', encoding='utf-8') as f:
            result = summarise(list(csv.DictReader(f)), a.setup_minutes, a.amortisation_workdays)
        print(json.dumps(result, indent=2, allow_nan=False))
    except (ValueError, KeyError) as error:
        p.error(str(error))
