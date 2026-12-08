"""Capture verified Findspreadsheet prices, resuming from an existing capture."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import fcntl
from html import unescape
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://findspreadsheet.com'
LISTING_PATH = re.compile(r'/[a-z0-9-]+/[a-z0-9-]+-\d+-*\.html', re.I)
ITEM_ID = re.compile(r'class="product-id"[^>]*>\s*ID:\s*(\d+)')
DETAIL = re.compile(r'<div\s+class="product-price"([^>]*)>(.*?)</div>', re.S)
CART = re.compile(r'<button\b[^>]*\bdata-cart-price="(\d+(?:\.\d+)?)"[^>]*'
                  r'\bdata-cart-url="([^"]+)"[^>]*\bdata-cart-weidian="(\d+)"', re.I)
USD_RATE = re.compile(r'\bCNY_TO_USD_RATE\s*=\s*(\d+(?:\.\d+)?)')
BATCH_SIZE = 72
CONNECTIONS = 6


def detail_price(body, item):
    identity = ITEM_ID.search(body)
    detail = DETAIL.search(body)
    cart = CART.search(body)
    if not identity or identity[1] != item['id'] or not detail or not cart:
        return None
    if 'data-currency="USD"' in detail[1]:
        return None
    if cart[3] != item['id'] or urlsplit(cart[2]).path != item['path']:
        return None
    raw = re.sub(r'<span\b[^>]*class="original-price"[^>]*>.*?</span>', '', detail[2], flags=re.S)
    amount = re.fullmatch(r'(?:[¥￥]\s*)?(\d[\d,]*(?:\.\d+)?)', unescape(re.sub(r'<[^>]*>', '', raw)).strip())
    if not amount:
        return None
    price = float(amount[1].replace(',', ''))
    return price if math.isfinite(price) and price > 0 and price == float(cart[1]) else None


def fetch_group(group, directory):
    command = ['curl', '--rate', '3/s', '--compressed', '--silent', '--show-error',
               '--max-time', '15', '--write-out', '%{url_effective}\t%{http_code}\n']
    for index, path in group:
        command.extend(['--output', str(directory / str(index)), ORIGIN + path])
    result = subprocess.run(command, capture_output=True, text=True)
    return dict(line.rsplit('\t', 1) for line in result.stdout.splitlines() if '\t' in line)


def capture(targets, save):
    errors = Counter()
    completed = 0
    with ThreadPoolExecutor(max_workers=CONNECTIONS) as workers:
        for offset in range(0, len(targets), BATCH_SIZE):
            batch = targets[offset:offset + BATCH_SIZE]
            numbered = [(index, path) for index, (path, _) in enumerate(batch)]
            with tempfile.TemporaryDirectory() as scratch:
                directory = Path(scratch)
                groups = [numbered[i::CONNECTIONS] for i in range(min(CONNECTIONS, len(numbered)))]
                statuses = {}
                for result in workers.map(lambda group: fetch_group(group, directory), groups):
                    statuses.update(result)
                for index, (path, context) in enumerate(batch):
                    status = statuses.get(ORIGIN + path, 'connection')
                    result = directory / str(index)
                    if status != '200' or not result.is_file():
                        errors[status] += 1
                        continue
                    if save(result.read_text(encoding='utf-8', errors='replace'), context):
                        completed += 1
                    else:
                        errors['verification'] += 1
            print(f'Captured {completed}/{len(targets)} new records', flush=True)
            if errors['429']:
                raise SystemExit('Findspreadsheet is rate limiting this run. Resume using the same capture directory after the cooldown.')
    if errors:
        raise SystemExit(f'Capture incomplete: {dict(errors)}. Resume using the same directory.')


def save_catalog(body, file):
    if not CART.search(body):
        return False
    temporary = file.with_suffix('.tmp')
    temporary.write_text(body, encoding='utf-8')
    temporary.replace(file)
    return True


def refresh(directory, catalog_pages, catalog):
    rate_script = subprocess.run(
        ['curl', '--silent', '--show-error', '--fail', '--compressed', '--max-time', '15',
         ORIGIN + '/template/cnbuynew/pc/static/js/script.js?v=4.7.7'],
        check=True, capture_output=True, text=True,
    ).stdout
    rate = USD_RATE.search(rate_script)
    expected = re.search(r'const mainCnyPerUsd\s*=\s*(\d+(?:\.\d+)?)',
                         (ROOT / 'src/lib/shared.js').read_text())
    if not rate or not expected or float(rate[1]) != float(expected[1]):
        raise SystemExit('Findspreadsheet USD rate could not be verified against the preview. Catalog left unchanged.')

    pages = directory / 'catalog'
    pages.mkdir(exist_ok=True)
    targets = []
    for n in range(1, catalog_pages + 1):
        file = pages / f'{n:03}.html'
        if not file.exists():
            path = '/AllProducts/' if n == 1 else f'/AllProducts/list_42_{n}/'
            targets.append((path, file))
    capture(targets, save_catalog)

    ledger = directory / 'detail-prices.jsonl'
    ledger.touch(exist_ok=True)
    saved = {}
    # Ignore only an unfinished trailing record after process interruption.
    with ledger.open('rb+') as log:
        while line := log.readline():
            if not line.endswith(b'\n'):
                log.seek(-len(line), 1)
                log.truncate()
                break
            item_id, path, price = json.loads(line)
            saved[item_id, path] = price

    def save_detail(body, item):
        result = detail_price(body, item)
        if result is None:
            return False
        checkpoint.write(json.dumps([item['id'], item['path'], result], separators=(',', ':')) + '\n')
        return True

    with ledger.open('a', encoding='utf-8', buffering=1) as checkpoint:
        capture([(item['path'], item) for item in catalog if (item['id'], item['path']) not in saved], save_detail)

    subprocess.run(['python3', str(ROOT / 'scripts/sync-main-prices.py'), str(pages),
                    '--detail-prices', str(ledger), '--require-all-detail-prices'], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('capture', type=Path, help='New directory for a fresh run, or the same directory to resume')
    parser.add_argument('--catalog-pages', type=int, default=149)
    args = parser.parse_args()
    if args.catalog_pages < 1:
        parser.error('--catalog-pages must be positive')
    catalog = json.loads((ROOT / 'public/data/catalog.json').read_text())
    if any(not LISTING_PATH.fullmatch(item['path']) for item in catalog):
        raise SystemExit('Catalog contains an unexpected listing path. Catalog left unchanged.')
    args.capture.mkdir(parents=True, exist_ok=True)
    with (args.capture / '.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit('This price capture is already running.') from None
        refresh(args.capture, args.catalog_pages, catalog)


if __name__ == '__main__':
    main()
