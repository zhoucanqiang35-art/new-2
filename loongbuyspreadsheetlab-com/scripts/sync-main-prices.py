"""Refresh LoongBuy Lab prices from the public FindSpreadsheet catalog."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from html import unescape
import json
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://findspreadsheet.com'
CATALOG = ROOT / 'public/catalog.json'
HOME = ROOT / 'src/data/home.json'
FX = ROOT / 'public/fx.json'
CART = re.compile(r'<button\b[^>]*\bdata-cart-price="(\d+(?:\.\d+)?)"[^>]*'
                  r'\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d*)"', re.I)
CNY_PER_USD = re.compile(r'\bCNY_TO_USD_RATE\s*=\s*(\d+(?:\.\d+)?)')
SCRIPT = re.compile(r'(/template/[^"\s]+/script\.js\?v=[\d.]+)')


def read_capture(url):
    result = subprocess.run(
        ['curl', '-fSs', '--compressed', '--max-time', '18', '-A', 'Mozilla/5.0', url],
        check=True, capture_output=True, text=True, encoding='utf-8',
    )
    return result.stdout


def captures(pages, cache):
    for index in range(0, len(pages), 12):
        batch = pages[index:index + 12]
        groups = [batch[i::4] for i in range(min(4, len(batch)))]
        with ThreadPoolExecutor(max_workers=4) as workers:
            yield from workers.map(lambda group: capture_group(group, cache), groups)


def capture_group(pages, cache):
    results = []
    for page in pages:
        file = cache / f'{page}.html'
        if file.is_file():
            body = file.read_text(encoding='utf-8')
        else:
            path = '/AllProducts/' if page == 1 else f'/AllProducts/list_42_{page}/'
            body = read_capture(ORIGIN + path)
            if not CART.search(body):
                time.sleep(1)
                body = read_capture(ORIGIN + path)
            if not CART.search(body):
                raise SystemExit(f'Main catalog page {page} has no price records')
            file.write_text(body, encoding='utf-8')
        results.append((page, body))
    return results


def products_on_page(html):
    prices = {}
    for amount, url, weidian_id in CART.findall(html):
        if not weidian_id:
            continue
        key = (weidian_id, urlsplit(unescape(url)).path)
        prices.setdefault(key, set()).add(Decimal(amount))
    return prices


def write_json(file, data):
    temporary = file.with_suffix('.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    temporary.replace(file)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, help='Capture directory for this run. Reuse it only to resume.')
    parser.add_argument('--pages', type=int, default=149)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)

    source = {}
    for group in captures(list(range(1, args.pages + 1)), args.cache):
        for page, body in group:
            for key, prices in products_on_page(body).items():
                source.setdefault(key, set()).update(prices)
        if page % 12 == 0 or page == args.pages:
            print(f'Captured through catalog page {page}; {len(source)} listings seen', flush=True)

    first = (args.cache / '1.html').read_text(encoding='utf-8')
    script = SCRIPT.search(first)
    match = CNY_PER_USD.search(read_capture(ORIGIN + script[1])) if script else None
    if not match or Decimal(match[1]) <= 0:
        raise SystemExit('Could not verify FindSpreadsheet’s displayed USD rate')

    products = json.loads(CATALOG.read_text(encoding='utf-8'))
    unmatched = [product for product in products if len(source.get((product['weidianId'], product['sourcePath']), ())) != 1]
    if unmatched:
        print(json.dumps(unmatched[:20], ensure_ascii=False), flush=True)
        raise SystemExit(f'{len(unmatched)} catalog items have missing or conflicting main prices; files left intact')

    changed = 0
    for product in products:
        key = (product['weidianId'], product['sourcePath'])
        price, = source[key]
        changed += Decimal(str(product['price'] or 0)) != price
        product['price'] = str(price)

    by_id = {product['id']: product['price'] for product in products}
    home = json.loads(HOME.read_text(encoding='utf-8'))
    for group in home.values():
        for product in group:
            product['price'] = by_id[product['id']]
    fx = json.loads(FX.read_text(encoding='utf-8'))
    fx['findspreadsheetCnyPerUsd'] = float(match[1])
    fx['rates']['USD'] = 1 / float(match[1])
    write_json(CATALOG, products)
    write_json(HOME, home)
    write_json(FX, fx)
    print(json.dumps({'verified': len(products), 'changed': changed, 'cnyPerUsd': match[1]}))


if __name__ == '__main__':
    main()
