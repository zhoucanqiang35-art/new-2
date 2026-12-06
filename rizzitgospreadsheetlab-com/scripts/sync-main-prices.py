"""Refresh existing catalog prices from the public Findspreadsheet catalog."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal, InvalidOperation
from pathlib import Path
import json
import re
import subprocess
import tempfile

ORIGIN = "https://findspreadsheet.com"
CATALOG = Path(__file__).resolve().parents[1] / "public/data/catalog.json"
CARDS = re.compile(r'data-cart-price="([^"]*)"[^>]*?data-cart-url="([^"]+)"[^>]*?data-cart-weidian="(\d+)"')
LAST_PAGE = re.compile(r'<li>\s*<a>\s*Next\s*</a>', re.IGNORECASE)


def read(path):
    try:
        return subprocess.check_output(
            ["curl", "-fsSL", "--retry", "1", "--retry-delay", "1", "--max-time", "15", ORIGIN + path],
            stderr=subprocess.DEVNULL, text=True,
        )
    except subprocess.CalledProcessError:
        return ""


def records(html):
    for raw, path, seller in CARDS.findall(html):
        try:
            price = Decimal(raw)
        except InvalidOperation:
            continue
        if price.is_finite() and price > 0:
            yield (path, seller), price


def listing_key(item):
    return item["path"], item["id"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cached-pages", type=Path, help="Optional folder of already downloaded catalog pages, named by page number")
    args = parser.parse_args()
    catalog = json.loads(CATALOG.read_text())
    first = read("/AllProducts/")
    if not list(records(first)):
        raise SystemExit("Findspreadsheet catalog is unavailable. No prices were changed.")
    pool_prices = {}
    conflicts = set()

    def merge(html):
        for key, price in records(html):
            if key in pool_prices and pool_prices[key] != price:
                conflicts.add(key)
            pool_prices[key] = price

    merge(first)

    def get_page(page):
        if args.cached_pages:
            saved = args.cached_pages / f"{page}.html"
            if saved.exists():
                return saved.read_text()
        return read(f"/AllProducts/list_42_{page}/")

    def get_detail(item):
        key = listing_key(item)
        return key, dict(records(read(item["path"]))).get(key)

    with ThreadPoolExecutor(max_workers=6) as pool:
        page = 2
        current = [first]
        while not any(LAST_PAGE.search(html) for html in current):
            current = list(pool.map(get_page, range(page, page + 6)))
            if not any(current):
                raise SystemExit(f"Could not read catalog pages beginning at {page}. No prices were changed.")
            for html in current:
                merge(html)
                if LAST_PAGE.search(html):
                    break
            page += len(current)
        needed = [item for item in catalog if listing_key(item) not in pool_prices or listing_key(item) in conflicts]
        detail_prices = dict(pool.map(get_detail, needed))

    changes = 0
    missing = []
    for item in catalog:
        key = listing_key(item)
        price = detail_prices.get(key) if key in detail_prices else pool_prices.get(key)
        if price is None:
            missing.append(item["id"])
            continue
        if price != Decimal(str(item["price"])):
            item["price"] = int(price) if price == price.to_integral_value() else float(price)
            changes += 1

    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=CATALOG.parent, delete=False) as output:
        json.dump(catalog, output, ensure_ascii=False, separators=(",", ":"))
        output.write("\n")
    Path(output.name).chmod(CATALOG.stat().st_mode & 0o777)
    Path(output.name).replace(CATALOG)
    print(json.dumps({"matched": len(catalog) - len(missing), "updated": changes, "detail_checks": len(needed), "unverified_ids": missing}))


if __name__ == "__main__":
    main()
