"""Add all Weidian results for a verified FindSpreadsheet search to the preview."""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlencode, urljoin

from findspreadsheet_prices import display_rate
from snapshot import GROUPS, ORIGIN, details, get, page, parallel, qc, save_cover

CATEGORY_PATHS = {path.strip('/').lower(): category for category, path in GROUPS.items()}
CATEGORY_PATHS['shortsets'] = 't-shirts'
CATALOG = Path('src/data.json')


def search_cards(term):
    pending = [1]
    visited = set()
    cards = {}
    while pending:
        index = pending.pop(0)
        if index in visited:
            continue
        visited.add(index)
        query = urlencode({'channelid': 2, 'keywords': term, 'page': index})
        raw = page('/search.html?' + query)
        for card in re.split(r'<div class="product-card glass-card"', raw)[1:]:
            path = get(r'href="([^"]+)" class="product-image"', card)
            if path:
                cards.setdefault(path, card)
        pagination = raw.partition('<div class="pagination">')[2].partition('</div>')[0]
        pending.extend(sorted({int(n) for n in re.findall(r'[?&;]page=(\d+)', pagination)} - visited))
    return list(cards.items())


def read_listing(entry, rate):
    path, card = entry
    for attempt in range(2):
        try:
            raw = page(path)
            item_id = get(r'class="product-id"[^>]*>\s*ID:\s*(\d+)', raw)
            if not item_id or not re.search(r'weidian\.com/item\.html\?itemID=' + item_id + r'\b', raw, re.I):
                return path, None
            product = {
                'id': item_id,
                'title': get(r'<h1 class="product-title"[^>]*>([^<]+)', raw),
                'source': urljoin(ORIGIN, path),
                'category': CATEGORY_PATHS.get(path.split('/')[1].lower(), 'bags'),
                'cover': urljoin(ORIGIN, get(r'data-src="([^"]+)"', card)),
                'views': int(get(r'class="product-views".*?<span>(\d+)', card) or 0),
                'date': int(get(r'data-date="(\d+)"', card) or 0),
                'list_price': 0,
            }
            if not product['title'] or product['cover'] == ORIGIN:
                raise ValueError('Missing title or cover')
            return path, details(product, rate, raw, localize_cover=False)
        except (OSError, ValueError) as error:
            if attempt:
                print(path, error, flush=True)
    return path, None


def main(term):
    results = search_cards(term)
    print(f'{len(results)} main-site listings for {term!r}', flush=True)
    if not results:
        raise SystemExit('Search returned no source listings')
    rate = display_rate()
    data = json.loads(CATALOG.read_text())
    if float(rate) != data['cnyPerUsd']:
        raise SystemExit('Run the price refresh before importing search listings')
    products = {p['id']: p for p in data['products']}
    imported = {}
    verified = set()
    for _, product in parallel(lambda row: read_listing(row, rate), results, 16):
        if product is None:
            continue
        item_id = product['id']
        verified.add(item_id)
        target = products.get(item_id)
        if target is None:
            target = imported.setdefault(item_id, product)
        tags = target.setdefault('searchKeywords', [])
        if term not in tags:
            tags.append(term)
    print(f'{len(verified)} verified Weidian IDs, {len(imported)} to add', flush=True)
    parallel(save_cover, imported.values(), 16)
    records = dict(parallel(qc, imported, 12))
    for item_id, product in imported.items():
        product['qc'] = records[item_id]
    data['products'].extend(imported.values())
    CATALOG.write_text(json.dumps(data, ensure_ascii=False) + '\n')
    print(f"{len(data['products'])} total preview products", flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('keyword')
    main(parser.parse_args().keyword.strip().lower())
