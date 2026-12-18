#!/usr/bin/env python3
"""Block recognizable credentials in staged changes or a review commit range.

Usage: python check_public_secrets.py [--range BASE...HEAD | --worktree]
Reports rule names and match counts only. Inspects added text lines.
--worktree includes staged/unstaged changes and new text files, without staging them.
"""
import argparse
from collections import Counter
import html
import re
import subprocess
import sys
from urllib.parse import unquote

RULES = {
    "Supabase signed Storage URL": re.compile(
        r"(?:https?://)?[a-z0-9.-]+/storage/v1/(?:object|render/image)/(?:upload/)?sign/",
        re.IGNORECASE,
    ),
    "Cloud Storage signature": re.compile(
        r"https?://[^\s\"']+(?:[?&](?:X-Amz-Signature|X-Goog-Signature)=|\.blob\.core\.windows\.net/[^\s\"']*[?&]sig=)",
        re.IGNORECASE,
    ),
    "Private key": re.compile(r"-----BEGIN (?:OPENSSH |RSA |EC |DSA |ENCRYPTED )?PRIVATE KEY-----"),
    "GitHub token": re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{35,})\b"),
    "Supabase secret key": re.compile(r"\bsb_secret_[A-Za-z0-9_-]{15,}\b"),
    "Resend API key": re.compile(r"\bre_[A-Za-z0-9]{36,}\b"),
    "AWS access key ID": re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    "Stripe secret": re.compile(r"\bsk_(?:live|test)_[A-Za-z0-9]{20,}\b"),
    "JWT-like value": re.compile(r"\beyJ[A-Za-z0-9_-]{9,}\.eyJ[A-Za-z0-9_-]{9,}\.[A-Za-z0-9_-]{10,}\b"),
}

def scan(patch):
    counts = Counter()
    in_hunk = False
    for line in patch.splitlines():
        if line.startswith("diff --git "):
            in_hunk = False
        elif line.startswith("@@"):
            in_hunk = True
        elif in_hunk and line.startswith("+"):
            normalized = unquote(html.unescape(line[1:])).replace(r"\/", "/")
            normalized = normalized.replace(r"\u002f", "/").replace(r"\u002F", "/")
            for label, pattern in RULES.items():
                if pattern.search(normalized):
                    counts[label] += 1
    return counts

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--worktree", action="store_true", help="Inspect all local changes and untracked text files")
    mode.add_argument("--range", metavar="BASE...HEAD", help="Inspect a Git comparison instead of the index")
    args = parser.parse_args()
    command = ["git", "diff", "--no-ext-diff", "--no-textconv", "--no-color", "--unified=0"]
    if args.range:
        if not re.fullmatch(r"[A-Za-z0-9_./-]+\.\.\.[A-Za-z0-9_./-]+", args.range) or args.range.startswith("-"):
            parser.error("Use a BASE...HEAD Git reference comparison.")
        command += [args.range, "--"]
    elif args.worktree:
        command += ["HEAD", "--"]
    else:
        command += ["--cached", "--"]
    try:
        patch = subprocess.check_output(command, stderr=subprocess.DEVNULL, text=True, errors="replace")
    except subprocess.CalledProcessError:
        print("Unable to read the Git diff.", file=sys.stderr)
        return 2
    counts = scan(patch)
    if args.worktree:
        try:
            # Git supplies NUL-delimited names; never print paths or matching values.
            from pathlib import Path
            root = Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())
            names = subprocess.check_output(["git", "ls-files", "--others", "--exclude-standard", "-z"])
            for raw in names.split(b"\0"):
                if not raw:
                    continue
                path = root / raw.decode("utf-8", errors="surrogateescape")
                if path.is_symlink():
                    # Do not follow a link outside the checkout or claim it was scanned.
                    print("Untracked symlink requires private review.", file=sys.stderr)
                    return 2
                data = path.read_bytes()
                if b"\0" in data:
                    continue  # Binary files are outside this text-pattern check.
                text = data.decode("utf-8", errors="replace")
                counts.update(scan("@@ synthetic new-file text @@\n" + "\n".join("+" + line for line in text.splitlines())))
        except (OSError, subprocess.CalledProcessError):
            print("Unable to inspect all new files; review incomplete.", file=sys.stderr)
            return 2
    if counts:
        for label, count in sorted(counts.items()):
            print(f"{label}: {count} added line(s) matched.", file=sys.stderr)
        print("Review in a private environment and remove the credential before committing.", file=sys.stderr)
        return 1
    print("No covered secret patterns on added text lines.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
