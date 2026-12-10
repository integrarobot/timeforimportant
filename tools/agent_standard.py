"""Distribution evidence checks. These do not execute or validate an installed agent."""
from datetime import date
import json

LEGACY = {('inbox-zero', '0.2.0'), ('taleb-decision-coach', '0.1.1'), ('performance-reviews', '0.1.0')}
REQUIRED = {'START.md', 'AGENTS.md', 'validation.json', 'acceptance.md', 'runtime-controls.md',
            'templates/installation-record.md', 'templates/feedback.json', 'templates/pilot-log.csv',
            'validation/continuity-test.md', 'tests/RESULTS.md', 'CHANGELOG.md'}

def evidence_record(record, version, names):
    errors = []
    if record.get('standard_version') != '1.0' or record.get('package_version') != version:
        errors.append('validation record version mismatch')
    for stage in ('package', 'installation', 'use'):
        item = record.get(stage, {})
        allowed = ('reviewed', 'pending') if stage == 'package' else ('verified', 'pending', 'failed')
        if not isinstance(item, dict) or item.get('status') not in allowed:
            errors.append(stage + ' has an invalid evidence status'); continue
        refs = item.get('evidence')
        if not isinstance(refs, list) or not all(isinstance(s, str) and s in names for s in refs):
            errors.append(stage + ' evidence must reference files inside the package')
        done = item['status'] in ('reviewed', 'verified')
        if done:
            try:
                date.fromisoformat(item.get('date', ''))
            except (TypeError, ValueError):
                errors.append(stage + ' needs an ISO review date')
            if not refs:
                errors.append(stage + ' needs reviewed evidence')
            if stage != 'package' and not all(item.get(f) for f in ('scope', 'reviewer')):
                errors.append(stage + ' needs scope and reviewer')
    use = record.get('use') if isinstance(record.get('use'), dict) else {}
    installation = record.get('installation') if isinstance(record.get('installation'), dict) else {}
    package = record.get('package') if isinstance(record.get('package'), dict) else {}
    if use.get('status') == 'verified' and installation.get('status') != 'verified':
        errors.append('verified use requires verified installation')
    if package.get('status') != 'reviewed':
        errors.append('downloadable package needs a reviewed package stage')
    return errors

def validate(agent, archive):
    pkg = agent['package']
    if not pkg.get('standardVersion') and (agent['id'], pkg['version']) in LEGACY:
        return []
    if pkg.get('standardVersion') != '1.0' or pkg.get('assuranceFile') != 'validation.json':
        return ['future packages require standardVersion 1.0 and assuranceFile validation.json']
    names = set(archive.namelist())
    errors = ['standard file missing: ' + f for f in sorted(REQUIRED - names)]
    try:
        record = json.loads(archive.read('validation.json'))
        if not isinstance(record, dict):
            raise ValueError('validation record must be an object')
        errors.extend(evidence_record(record, pkg['version'], names))
        agent['_validation'] = record
    except (KeyError, ValueError, UnicodeError) as error:
        errors.append('invalid validation.json: ' + str(error))
    return errors

def render(agent):
    from html import escape
    if not agent.get('package'):
        return ''
    record = agent.get('_validation', {})
    rows = []
    labels = {'package': 'Package available', 'installation': 'Setup tested', 'use': 'Tested with real work'}
    for stage, label in labels.items():
        item = record.get(stage, {})
        if stage == 'package':
            value = 'Reviewed downloadable package'
        elif item.get('status') == 'verified':
            value = 'Verified for ' + str(item['scope']) + ' on ' + str(item['date'])
        elif item.get('status') == 'failed':
            value = 'Failed for the recorded scope'
        else:
            value = 'Not yet verified'
        rows.append('<div><dt>' + label + '</dt><dd>' + escape(value) + '</dd></div>')
    return '<section class="review" aria-labelledby="evidence-h"><h2 id="evidence-h">What has been checked</h2><dl class="facts">' + ''.join(rows) + '</dl><p>A package being available does not mean it has been tested with your AI app or your firm’s work. Any completed checks apply only to the version and setup stated above.</p></section>'
