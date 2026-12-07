"""Refresh catalog prices from a complete Findspreadsheet storefront capture."""
import argparse
import json
from pathlib import Path
import re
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
    args = parser.parse_args()
    catalog = json.loads(CATALOG.read_text())
    prices = {}
    for file in args.capture.glob("[0-9]*.html"):
        for key, amount in records(file.read_text()):
            prices.setdefault(key, set()).add(amount)

    problems = [item["id"] for item in catalog if len(prices.get((item["id"], item["path"]), ())) != 1]
    if problems:
        raise SystemExit(f"Missing or conflicting prices for {len(problems)} items. Catalog left unchanged.")

    detail_count = 0
    differing = 0
    for item in catalog:
        key = item["id"], item["path"]
        item["price"] = prices[key].pop()
        item.pop("verifiedUsd", None)
        item.pop("detailPrice", None)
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

    temporary = CATALOG.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n")
    temporary.replace(CATALOG)
    print(json.dumps({"catalogMatched": len(catalog), "detailMatched": detail_count, "detailDifferentFromCatalog": differing}))


if __name__ == "__main__":
    main()
