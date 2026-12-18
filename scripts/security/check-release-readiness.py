#!/usr/bin/env python3
"""Block a release that still links to or ships an incomplete privacy policy."""
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]

def unresolved(name, text):
    normalized = text.replace(r'\"', '"')
    return ('data-darja-policy-review' in normalized
            or 'href="/privacy-review.html"' in normalized
            or 'darja-release-status" content="draft' in normalized
            or ('privacy' in name.lower() and bool(re.search(
                r'\[(?:LEGAL|OFFICIAL|CONFIRM|INSERT|IDENTIFY|APPROVED)\b', normalized))))

def main():
    files = subprocess.check_output(
        ['git','ls-files','--cached','--others','--exclude-standard','*.html','*.js'],
        cwd=ROOT, text=True).splitlines()
    issues = []
    for name in files:
        if name.startswith(('node_modules/','shop-source/node_modules/','scripts/partials/')):
            continue
        if unresolved(name, (ROOT/name).read_text(errors='replace')):
            issues.append(name)
    if issues:
        print('Release blocked: approve and complete the privacy policy, replace review links, and exclude the draft page before publication.')
        for name in sorted(set(issues)): print(name)
        return 1
    print('No known privacy-draft markers found. This check does not provide legal approval.')
    return 0

if __name__ == '__main__':
    sys.exit(main())
