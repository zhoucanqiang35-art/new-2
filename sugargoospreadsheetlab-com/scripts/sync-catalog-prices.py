"""Read Findspreadsheet's public product directory and update existing catalog prices."""
import concurrent.futures
import json
import re
import time
from decimal import Decimal, InvalidOperation
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen

ORIGIN = 'https://findspreadsheet.com'
CATALOG = Path(__file__).resolve().parents[1] / 'public/data/catalog.json'
CATALOG_PATH = '/AllProducts/'
RATES = CATALOG.with_name('rates.json')
PRICE_SCRIPT = '/template/cnbuynew/pc/static/js/script.js'
USD_DIVISOR = re.compile(r'const\s+CNY_TO_USD_RATE\s*=\s*(\d+(?:\.\d+)?)')
WORKERS = 6
NEXT_LINK = re.compile(r'<a\s+href="(/AllProducts/list_42_\d+/)"[^>]*>Next</a>')
ACTIVE_PAGE = re.compile(r'<li class="active"><a>(\d+)</a></li>')


class CatalogCards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = {}
        self.card_count = 0

    def handle_starttag(self, tag, attrs):
        if tag != 'button':
            return
        attributes = dict(attrs)
        listing = attributes.get('data-cart-id', '')
        if listing.isdigit():
            self.card_count += 1
        seller = attributes.get('data-cart-weidian', '')
        price = attributes.get('data-cart-price', '')
        if not (listing.isdigit() and seller.isdigit() and price):
            return
        try:
            value = Decimal(price)
        except InvalidOperation:
            return
        if value.is_finite() and value > 0:
            self.cards[(listing, seller)] = price


def page_path(number):
    return CATALOG_PATH if number == 1 else f'{CATALOG_PATH}list_42_{number}/'


def read_page(number):
    path = page_path(number)
    for attempt in range(3):
        try:
            with urlopen(Request(ORIGIN + path), timeout=15) as response:
                text = response.read().decode('utf-8')
            cards = CatalogCards()
            cards.feed(text)
            active = ACTIVE_PAGE.search(text)
            if not cards.card_count or not active or int(active.group(1)) != number:
                raise ValueError(f'Unexpected directory content at {path}')
            next_link = NEXT_LINK.search(text)
            if next_link and next_link.group(1) != page_path(number + 1):
                raise ValueError(f'Unexpected next page at {path}')
            return cards.cards, bool(next_link)
        except (OSError, ValueError) as error:
            if attempt == 2:
                raise RuntimeError(f'Could not verify {path}') from error
            time.sleep(attempt + 1)


def read_usd_divisor():
    with urlopen(ORIGIN + PRICE_SCRIPT, timeout=15) as response:
        match = USD_DIVISOR.search(response.read().decode('utf-8'))
    if not match or Decimal(match.group(1)) <= 0:
        raise ValueError('Could not verify the main-site USD conversion.')
    return float(match.group(1))


def save_json(path, data):
    output = path.with_suffix('.tmp')
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    output.replace(path)


def main():
    divisor = read_usd_divisor()
    catalog = json.loads(CATALOG.read_text())
    needed = {(item['id'], item['weidianId']) for item in catalog}
    prices = {}
    number = 1
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        while True:
            futures = [pool.submit(read_page, page) for page in range(number, number + WORKERS)]
            last = False
            for future in futures:
                page_prices, has_next = future.result()
                for key, price in page_prices.items():
                    if key in prices and Decimal(prices[key]) != Decimal(price):
                        raise ValueError(f'Conflicting main-site prices for {key}')
                    prices[key] = price
                if not has_next or needed <= prices.keys():
                    last = True
                    break
                number += 1
            if last:
                for future in futures:
                    future.cancel()
                break
    missing = needed - prices.keys()
    if missing:
        raise ValueError(f'No matching main-site price for {len(missing)} catalog listings.')
    changed = 0
    for item in catalog:
        price = prices[item['id'], item['weidianId']]
        if not item.get('price') or Decimal(item['price']) != Decimal(price):
            item['price'] = price
            changed += 1
    if changed:
        save_json(CATALOG, catalog)
    rates = json.loads(RATES.read_text())
    if rates.get('mainSiteUsdDivisor') != divisor or rates['rates'].get('USD') != 1 / divisor:
        rates['mainSiteUsdDivisor'] = divisor
        rates['rates']['USD'] = 1 / divisor
        save_json(RATES, rates)
    print(f'Matched {len(catalog)} subsite listings across {number} main-site pages; updated {changed} prices.')


if __name__ == '__main__':
    main()
