#!/usr/bin/env python3
"""Verify approved product prices and checkout URLs before a reviewed release."""
from pathlib import Path
import json
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
POLICY = ROOT / "scripts/security/approved-checkouts.json"
SOURCES = ("shop/data/catalog-current.json", "shop-source/public/data/catalog-current.json")

def validate(items, policy):
    if not isinstance(items, list):
        return ["catalogue must be a list"]
    errors = []
    observed = set()
    for product in items:
        if not isinstance(product, dict) or not isinstance(product.get("id"), str):
            errors.append("product identifier missing")
            continue
        key = product["id"]
        if key in observed:
            errors.append("duplicate product identifier")
        observed.add(key)
        approved = policy.get(key)
        if approved is None:
            errors.append("unapproved product")
            continue
        selected = {field: product.get(field) for field in ("purchase_url", "retailer", "price")}
        if selected != approved:
            errors.append("approved checkout, retailer or price changed")
        price = product.get("price")
        if isinstance(price, bool) or not isinstance(price, (int, float)) or not 0 <= price < 10000:
            errors.append("invalid price")
        url = product.get("purchase_url")
        if url is not None:
            if not isinstance(url, str):
                errors.append("invalid checkout URL")
                continue
            parsed = urlsplit(url)
            if (parsed.scheme != "https" or parsed.netloc != "payhip.com"
                    or parsed.query or parsed.fragment or not parsed.path.startswith("/b/")):
                errors.append("invalid checkout destination")
    if observed != set(policy):
        errors.append("approved product missing or extra product present")
    return errors

def main():
    policy = json.loads(POLICY.read_text())
    for name in SOURCES:
        issues = validate(json.loads((ROOT / name).read_text()), policy)
        if issues:
            print(name + ": " + "; ".join(sorted(set(issues))), file=sys.stderr)
            return 1
    print("Both catalogues match approved checkout URLs, retailers and prices.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
