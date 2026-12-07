"""Apply verified Findspreadsheet list and detail prices without reordering the image index."""
import argparse
import json
import math
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit

CATALOG = Path(__file__).resolve().parents[1] / 'public/data/catalog.json'
CART = re.compile(
    r'<button\b[^>]*\bdata-cart-price="(\d+(?:\.\d+)?)"[^>]*'
    r'\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"',
    re.I,
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('list_capture', type=Path, help='Directory of public Findspreadsheet catalogue HTML')
    parser.add_argument('detail_prices', type=Path, help='JSONL [Weidian ID, listing path, verified CNY price]')
    args = parser.parse_args()

    rows = json.loads(CATALOG.read_text(encoding='utf-8'))
    list_prices = {}
    for file in args.list_capture.glob('*.html'):
        for amount, url, item_id in CART.findall(file.read_text(encoding='utf-8')):
            key = item_id, urlsplit(url).path
            list_prices.setdefault(key, set()).add(float(amount))

    detail_prices = {}
    with args.detail_prices.open(encoding='utf-8') as file:
        for line in file:
            item_id, path, amount = json.loads(line)
            if not isinstance(amount, (int, float)) or not math.isfinite(amount) or amount <= 0:
                raise SystemExit(f'Invalid detail price for {item_id}. Catalog left unchanged.')
            detail_prices.setdefault((item_id, path), set()).add(amount)

    keys = [(row['id'], row['path']) for row in rows]
    missing = [key for key in keys if len(list_prices.get(key, ())) != 1
               or len(detail_prices.get(key, ())) != 1]
    if missing:
        raise SystemExit(f'Missing or conflicting source prices for {len(missing)} products. Catalog left unchanged.')

    list_updates = detail_updates = distinct_prices = 0
    for row, key in zip(rows, keys):
        list_price, = list_prices[key]
        detail_price, = detail_prices[key]
        list_updates += row['price'] != list_price
        detail_updates += row.get('detailPrice', row['price']) != detail_price
        distinct_prices += list_price != detail_price
        row['price'] = list_price
        if list_price == detail_price:
            row.pop('detailPrice', None)
        else:
            row['detailPrice'] = detail_price

    encoded = json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n'
    if encoded != CATALOG.read_text(encoding='utf-8'):
        with NamedTemporaryFile('w', encoding='utf-8', dir=CATALOG.parent, delete=False) as file:
            temporary = Path(file.name)
            file.write(encoded)
        try:
            temporary.replace(CATALOG)
        finally:
            temporary.unlink(missing_ok=True)
    print(json.dumps({'matched': len(rows), 'listUpdates': list_updates,
                      'detailUpdates': detail_updates, 'distinctPrices': distinct_prices}))


if __name__ == '__main__':
    main()
