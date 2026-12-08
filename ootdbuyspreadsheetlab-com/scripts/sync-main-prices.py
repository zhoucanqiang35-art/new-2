"""Refresh catalog prices from a complete Findspreadsheet storefront capture."""
import argparse
import json
import math
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "public/data/catalog.json"
PAIR = re.compile(r'<button\b[^>]*\bdata-cart-price="(\d+(?:\.\d+)?)"[^>]*'
                  r'\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"', re.I)
DETAIL = re.compile(r'<div class="product-price"[^>]*>\s*(\$?)(\d+(?:\.\d+)?)\s*</div>', re.I)


def records(html):
    for raw, url, item_id in PAIR.findall(html):
        yield (item_id, urlsplit(url).path), float(raw)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path, help="Directory with numbered catalog HTML and optional detail-ID.html files")
    parser.add_argument("--detail-prices", type=Path, help="JSON lines of verified [Weidian ID, path, CNY price] records")
    parser.add_argument("--require-all-detail-prices", action="store_true", help="Stop without writing if any product detail price was not verified")
    args = parser.parse_args()
    catalog = json.loads(CATALOG.read_text())
    prices = {}
    for file in args.capture.glob("[0-9]*.html"):
        for key, amount in records(file.read_text()):
            prices.setdefault(key, set()).add(amount)

    problems = [item["id"] for item in catalog if len(prices.get((item["id"], item["path"]), ())) != 1]
    if problems:
        raise SystemExit(f"Missing or conflicting prices for {len(problems)} items. Catalog left unchanged.")

    verified = {}
    if args.detail_prices:
        with args.detail_prices.open() as details:
            for line in details:
                item_id, *record = json.loads(line)
                path, amount = record if len(record) == 2 else (None, record[0])
                verified[item_id, path] = amount
    detail_count = 0
    differing = 0
    for item in catalog:
        key = item["id"], item["path"]
        item["price"] = prices[key].pop()
        item.pop("verifiedUsd", None)
        current = verified.get(key, verified.get((item["id"], None)))
        if isinstance(current, (int, float)) and math.isfinite(current) and current > 0:
            item["detailPrice"] = current
            detail_count += 1
            differing += current != item["price"]
            continue
        file = args.capture / f'detail-{item["id"]}.html'
        if not file.is_file():
            continue
        html = file.read_text()
        primary = DETAIL.search(html)
        first_record = next(records(html), None)
        if not primary or first_record is None or first_record[0] != key:
            continue
        amount = float(primary[2])
        if primary[1] or amount != first_record[1]:
            continue
        item["detailPrice"] = amount
        detail_count += 1
        differing += amount != item["price"]

    if args.require_all_detail_prices and detail_count != len(catalog):
        raise SystemExit(f"Missing verified detail prices for {len(catalog) - detail_count} items. Catalog left unchanged.")

    encoded = json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n"
    changed = encoded != CATALOG.read_text()
    if changed:
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=CATALOG.parent, delete=False) as output:
            temporary = Path(output.name)
            output.write(encoded)
        try:
            temporary.replace(CATALOG)
        finally:
            temporary.unlink(missing_ok=True)
    print(json.dumps({"catalogMatched": len(catalog), "detailMatched": detail_count, "detailDifferentFromCatalog": differing, "changed": changed}))


if __name__ == "__main__":
    main()
