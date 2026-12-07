"""Refresh FansBuy prices from captured public FindSpreadsheet catalog pages."""
import argparse
import json
import math
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

DATA = Path(__file__).resolve().parents[1] / 'src' / 'data'


class CatalogPrices(HTMLParser):
    def __init__(self):
        super().__init__()
        self.prices = defaultdict(set)

    def handle_starttag(self, tag, attributes):
        if tag != 'button':
            return
        attrs = dict(attributes)
        try:
            amount = float(attrs['data-cart-price'])
            path = urlsplit(attrs['data-cart-url']).path
            item_id = attrs['data-cart-weidian']
        except (KeyError, TypeError, ValueError):
            return
        if math.isfinite(amount) and amount >= 0:
            self.prices[path, item_id].add(amount)


def write_json(path, data):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('catalog_pages', type=Path, help='Verified public catalog HTML directory')
    parser.add_argument('detail_prices', type=Path, help='JSONL with [Weidian ID, listing path, checked CNY price]')
    args = parser.parse_args()

    catalog_path = DATA / 'main-catalog.json'
    rows = json.loads(catalog_path.read_text(encoding='utf-8'))
    source = CatalogPrices()
    for page in sorted(args.catalog_pages.glob('*.html')):
        source.feed(page.read_text(encoding='utf-8'))
    details = {}
    for line in args.detail_prices.read_text(encoding='utf-8').splitlines():
        item_id, path, amount = json.loads(line)
        if not isinstance(amount, (int, float)) or not math.isfinite(amount) or amount < 0:
            raise SystemExit(f'Invalid detail price for {path}.')
        details[path, item_id or ''] = amount

    keys = [(row[0], row[2] or '') for row in rows]
    missing = [key for key in keys if len(source.prices[key]) != 1]
    if missing:
        raise SystemExit(f'Missing or conflicting catalog prices for {len(missing)} listings. No prices written.')

    overrides = {}
    changed = 0
    for row, key in zip(rows, keys):
        price, = source.prices[key]
        changed += price != row[4]
        row[4] = int(price) if price.is_integer() else price
        if key in details and details[key] != price:
            overrides[key[0]] = details[key]
    write_json(DATA / 'main-detail-prices.json', overrides)
    write_json(catalog_path, rows)
    print(json.dumps({'catalogVerified': len(keys), 'catalogUpdated': changed,
                      'detailsVerified': sum(key in details for key in keys),
                      'detailOverrides': len(overrides)}))


if __name__ == '__main__':
    main()
