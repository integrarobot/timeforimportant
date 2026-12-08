#!/usr/bin/env python3
"""Owner-only CSV export. Reads its token from macOS Keychain; never prints it."""
import argparse
import getpass
from pathlib import Path
import subprocess
import urllib.parse
import urllib.request


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--output', type=Path, required=True)
    p.add_argument('--origin', default='https://timeforimportant.javier-198.workers.dev')
    a = p.parse_args()
    root = Path(__file__).resolve().parents[1]
    output = a.output.expanduser().resolve()
    if output == root or root in output.parents:
        p.error('Save private visitor data outside the public source checkout.')
    origin = urllib.parse.urlsplit(a.origin)
    if origin.scheme != 'https' or origin.hostname not in ('timeforimportant.com', 'timeforimportant.javier-198.workers.dev'):
        p.error('Use a trusted HTTPS Time for Important origin.')
    secret = subprocess.run(['security', 'find-generic-password', '-s', 'timeforimportant.registration-admin', '-a', getpass.getuser(), '-w'], capture_output=True, text=True, check=True).stdout.strip()
    cursor = ''; parts = []
    while True:
        url = a.origin.rstrip('/') + '/api/registrations/export' + ('?after=' + urllib.parse.quote(cursor, safe='') if cursor else '')
        request = urllib.request.Request(url, headers={'Authorization': 'Bearer ' + secret, 'User-Agent': 'TimeForImportant-OwnerExport/1.0'})
        with urllib.request.urlopen(request, timeout=30) as response:
            text = response.read().decode('utf-8')
            parts.append(text if not parts else text.split('\r\n',1)[1])
            cursor = response.headers.get('X-Next-Cursor')
        if not cursor:
            break
    output.parent.mkdir(parents=True, exist_ok=True)
    # Owner read/write only. These files contain personal data.
    with open(output, 'w', encoding='utf-8', newline='') as f:
        f.write(''.join(parts))
    output.chmod(0o600)
    print('Private registration CSV saved to ' + str(output))


if __name__ == '__main__':
    main()
