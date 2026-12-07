"""Read the main site's public listing prices and apply its display conversion."""
import concurrent.futures
from decimal import Decimal, ROUND_HALF_UP
from html import unescape
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

ORIGIN = "https://findspreadsheet.com"
SCRIPT = "/template/cnbuynew/pc/static/js/script.js"
CATALOG = Path("src/data.json")

def fetch(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(request, timeout=12) as response:
        return response.read().decode()

def display_rate():
    script = fetch(ORIGIN + SCRIPT + "?v=4.7.7")
    return Decimal(re.search(r"\bCNY_TO_USD_RATE\s*=\s*(\d+(?:\.\d+)?)", script)[1])

def listing_price(html, item_id, rate):
    identity = re.search(r'class="product-id"[^>]*>\s*ID:\s*(\d+)', html)
    if not identity or identity[1] != item_id:
        raise ValueError("The listing did not match the Weidian ID")
    match = re.search(r'<div\s+class="product-price"([^>]*)>(.*?)</div>', html, re.S)
    if not match:
        raise ValueError("Listing price missing")
    amount = re.sub(r'<span\b[^>]*class="original-price"[^>]*>.*?</span>', '', match[2], flags=re.S)
    amount = unescape(re.sub(r'<[^>]*>', '', amount)).strip()
    number = re.fullmatch(r'(USD\s*|\$\s*|[¥￥]\s*)?([0-9][0-9,]*(?:\.\d+)?)', amount)
    if not number:
        raise ValueError("Unexpected listing amount")
    price = Decimal(number[2].replace(',', ''))
    usd = number[1] and number[1].strip() in ('USD', '$') or 'data-currency="USD"' in match[1]
    return {
        "usd": float(price.quantize(Decimal(".01"), rounding=ROUND_HALF_UP) if usd else
                     Decimal(float(price) / float(rate)).quantize(Decimal(".01"), rounding=ROUND_HALF_UP)),
        "cny": None if usd else float(price),
    }

def refresh(product, rate):
    for _ in range(2):
        try:
            return listing_price(fetch(product['source']), product['id'], rate)
        except (OSError, ValueError):
            continue
    return None

def refresh_snapshot():
    data = json.loads(CATALOG.read_text())
    rate = display_rate()
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        prices = list(pool.map(lambda product: refresh(product, rate), data["products"]))
    missing = [product['id'] for product, price in zip(data["products"], prices) if price is None]
    if missing:
        raise SystemExit("Source price unavailable for: " + ", ".join(missing))
    for product, price in zip(data["products"], prices):
        product.update(price)
    data["cnyPerUsd"] = float(rate)
    CATALOG.write_text(json.dumps(data, ensure_ascii=False) + '\n')
    print(f"Matched {len(prices)} main-site listings at CNY {rate} per USD")

if __name__ == "__main__":
    refresh_snapshot()
