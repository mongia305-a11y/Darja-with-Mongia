#!/usr/bin/env python3
"""Validate the review-only static Pages header template; never writes or deploys."""
from pathlib import Path
import sys

def validate(text):
    errors, rules, current = [], {}, None
    for line in text.splitlines():
        if len(line) > 2000:
            errors.append('header line exceeds Pages limit')
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        if line.startswith('/'):
            current = line.strip()
            if current in rules:
                errors.append('duplicate route')
            rules.setdefault(current, [])
        elif current and line.startswith('  '):
            value = line.strip()
            if value.startswith('! '):
                rules[current].append((value[2:].lower(), None))
            elif ': ' in value:
                k, v = value.split(': ', 1)
                rules[current].append((k.lower(), v))
            else:
                errors.append('invalid header syntax')
        else:
            errors.append('header outside route')
    if len(rules) > 100:
        errors.append('too many Pages rules')
    def effective(route):
        result = {}
        for path, actions in rules.items():
            if path not in ('/*', route):
                continue
            for key, value in actions:
                if value is None:
                    result.pop(key, None)
                elif key in result:
                    errors.append('duplicate inherited header without detach')
                else:
                    result[key] = value
        return result
    for route in ['/', '/colors', '/colors.html']:
        h = effective(route)
        if 'content-security-policy' in h or 'strict-transport-security' in h:
            errors.append('unapproved enforcement or HSTS')
        csp = h.get('content-security-policy-report-only', '')
        if not csp or 'script-src ' not in csp:
            errors.append('missing report-only script policy')
        if csp and "'unsafe-inline'" in csp.split('script-src ', 1)[-1].split(';', 1)[0]:
            errors.append('blanket inline script allowance')
        for key, expected in {'x-content-type-options':'nosniff', 'x-frame-options':'SAMEORIGIN', 'referrer-policy':'strict-origin-when-cross-origin', 'x-robots-tag':'noindex, nofollow'}.items():
            if h.get(key) != expected:
                errors.append('missing expected preview protection')
        expected = 'camera=(), microphone=(self), geolocation=()' if route != '/' else 'camera=(), microphone=(), geolocation=()'
        if h.get('permissions-policy') != expected:
            errors.append('recording route or default policy incompatible')
    return sorted(set(errors))

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print('Usage: check_preview_headers.py REVIEW_TEMPLATE', file=sys.stderr)
        sys.exit(2)
    problems = validate(Path(sys.argv[1]).read_text())
    if problems:
        for issue in problems: print(issue, file=sys.stderr)
        sys.exit(1)
    print('Preview-only header draft passes limits, detach and both Colors route checks. This is not a production or Cloudflare deployment test.')
