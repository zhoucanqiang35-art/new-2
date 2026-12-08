"""Refresh prices from a Findspreadsheet storefront capture or current detail export."""
import argparse
import csv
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


def read_detail_export(path, catalog):
    paths = {item["id"]: item["path"] for item in catalog}
    verified = {}
    with path.open(encoding="utf-8-sig", newline="") as source:
        rows = csv.DictReader(source)
        if not {"weidian_id", "price_cny"}.issubset(rows.fieldnames or ()):
            raise SystemExit("The detail export must contain weidian_id and price_cny.")
        for row in rows:
            item_id = (row["weidian_id"] or "").strip()
            if not re.fullmatch(r"[0-9]+", item_id):
                raise SystemExit(f"Invalid Weidian ID on CSV line {rows.line_num}.")
            if item_id not in paths:
                continue
            raw_price = (row["price_cny"] or "").strip()
            if not re.fullmatch(r"[0-9]+(?:\.[0-9]{1,2})?", raw_price):
                raise SystemExit(f"Invalid CNY price for {item_id} on CSV line {rows.line_num}.")
            price = float(raw_price)
            if not math.isfinite(price) or price <= 0:
                raise SystemExit(f"Invalid CNY price for {item_id} on CSV line {rows.line_num}.")
            if (raw_url := (row.get("product_url") or "").strip()):
                url = urlsplit(raw_url)
                if url.scheme != "https" or url.netloc not in {"findspreadsheet.com", "www.findspreadsheet.com"} or url.path != paths[item_id]:
                    raise SystemExit(f"Main-site product URL does not match {item_id} on CSV line {rows.line_num}.")
            if verified.setdefault(item_id, price) != price:
                raise SystemExit(f"Conflicting CNY prices for {item_id} on CSV line {rows.line_num}.")
    if len(verified) != len(catalog):
        missing = [item["id"] for item in catalog if item["id"] not in verified]
        raise SystemExit(f"Missing detail prices for {len(missing)} items ({', '.join(missing[:5])}). Catalog left unchanged.")
    return verified


def write_catalog(catalog, dry_run):
    encoded = json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n"
    changed = encoded != CATALOG.read_text()
    if changed and not dry_run:
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=CATALOG.parent, delete=False) as output:
            temporary = Path(output.name)
            output.write(encoded)
        try:
            temporary.replace(CATALOG)
        finally:
            temporary.unlink(missing_ok=True)
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path, nargs="?", help="Directory with numbered catalog HTML and optional detail-ID.html files")
    parser.add_argument("--detail-export", type=Path, help="Complete current detail-price CSV with weidian_id, price_cny and optional product_url")
    parser.add_argument("--detail-prices", type=Path, help="JSON lines of verified [Weidian ID, path, CNY price] records")
    parser.add_argument("--require-all-detail-prices", action="store_true", help="Stop without writing if any product detail price was not verified")
    parser.add_argument("--dry-run", action="store_true", help="Validate input and report changes without writing the catalog")
    args = parser.parse_args()
    if args.detail_export and (args.capture or args.detail_prices):
        parser.error("--detail-export replaces the HTML capture and --detail-prices")
    if not (args.capture or args.detail_export):
        parser.error("a capture directory or --detail-export is required")

    catalog = json.loads(CATALOG.read_text())
    if args.detail_export:
        verified = read_detail_export(args.detail_export, catalog)
        updated = 0
        for item in catalog:
            price = verified[item["id"]]
            if item.get("detailPrice") != price:
                item["detailPrice"] = price
                item.pop("verifiedUsd", None)
                updated += 1
        changed = write_catalog(catalog, args.dry_run) if updated else False
        print(json.dumps({"detailMatched": len(verified), "detailPricesUpdated": updated, "catalogWritten": changed and not args.dry_run}))
        return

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

    changed = write_catalog(catalog, args.dry_run)
    print(json.dumps({"catalogMatched": len(catalog), "detailMatched": detail_count, "detailDifferentFromCatalog": differing, "changed": changed, "catalogWritten": changed and not args.dry_run}))


if __name__ == "__main__":
    main()
