"""Add photos displayed in the site catalog to the existing visual search index.

Usage: python scripts/extend-image-index.py [original-vector-shard-directory]
Run from the site checkout. Pillow is required for images without a saved vector.
"""

from base64 import b64encode
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import gzip
import json
import sys

from PIL import Image, ImageOps

PUBLIC = Path('public')
MANIFEST = PUBLIC / 'image-index.json'
SOURCE = 'https://findspreadsheet.com/'
SUPPORTED_HOSTS = {'findspreadsheet.com', 'si.geilicdn.com'}


def read_json(file):
    return json.loads(file.read_text())


def read_shard(file):
    data = file.read_bytes()
    return json.loads(gzip.decompress(data) if data.startswith(b'\x1f\x8b') else data)


def vector_for(url):
    if url.startswith('/media/qc/'):
        data = (PUBLIC / url.lstrip('/')).read_bytes()
    else:
        request = Request(url, headers={'Accept': 'image/*', 'User-Agent': 'Mozilla/5.0'})
        with urlopen(request, timeout=12) as response:
            data = response.read(8_000_001)
        if len(data) > 8_000_000:
            raise ValueError('Image exceeds indexer size limit')
    with Image.open(BytesIO(data)) as original:
        item = ImageOps.exif_transpose(original).convert('RGBA')
        size = tuple(max(1, round(edge * 64 / max(item.size))) for edge in item.size)
        item = item.resize(size, Image.Resampling.BILINEAR)
        canvas = Image.new('RGB', (64, 64), 'white')
        canvas.paste(item, tuple((64 - edge) // 2 for edge in size), item)
    gray = [round(.299 * r + .587 * g + .114 * b)
            for r, g, b in canvas.resize((8, 8), Image.Resampling.BILINEAR).getdata()]
    color = [value for pixel in canvas.resize((4, 4), Image.Resampling.BILINEAR).getdata()
             for value in pixel]
    values = [value // 4 for value in gray + color]
    encoded = bytearray()
    for offset in range(0, len(values), 4):
        a, b, c, d = values[offset:offset + 4]
        encoded.extend(((a << 2) | (b >> 4), ((b & 15) << 4) | (c >> 2), ((c & 3) << 6) | d))
    return b64encode(encoded).decode()


def image_pairs(catalog):
    ids = defaultdict(set)
    products = set()
    for item in catalog:
        product = str(item['id'])
        products.add(product)
        ids[str(item['productId'])].add(product)
    groups = defaultdict(set)

    def add(group, product, url):
        if not url or product not in products:
            return
        if group == 'qc' and url.startswith('/media/qc/'):
            groups[group].add((product, url))
            return
        url = urljoin(SOURCE, url)
        parsed = urlsplit(url)
        if parsed.scheme == 'https' and parsed.hostname in SUPPORTED_HOSTS:
            groups[group].add((product, url))

    for item in catalog:
        add('catalog', str(item['id']), item['image'])
    preview = read_json(Path('src/data/preview.json'))
    for item in preview['products'] + preview['initial']:
        add('catalog', str(item['id']), item['image'])
    example = preview['example']
    for url in example.get('images', []):
        for product in ids[str(example['productId'])]:
            add('gallery', product, url)
    for group in ('gallery', 'purchase-gallery'):
        for file in (PUBLIC / 'data' / group).glob('*.json'):
            for key, images in read_json(file).items():
                for product in (ids[key] if group == 'purchase-gallery' else (key,)):
                    for url in images:
                        add(group, product, url)
    for key, options in read_json(PUBLIC / 'data/specs.json').items():
        for product in ids[key]:
            for url in options.get('photos', []):
                add('variants', product, url)
            for group in options.get('groups', []):
                for value in group['values']:
                    add('variants', product, value.get('image'))
    for key, record in read_json(PUBLIC / 'data/qc.json')['items'].items():
        for product in ids[key]:
            for image in record.get('images', []):
                if not image.get('video'):
                    add('qc', product, image['url'])
    return groups


def main():
    manifest = read_json(MANIFEST)
    base = [shard for shard in manifest['shards'] if not shard.get('local')]
    if not base:
        raise ValueError('The source image index has no base shards')
    groups = image_pairs(read_json(PUBLIC / 'data/catalog.json')['products'])
    base_pairs = set()
    vectors = {}
    all_pairs = set().union(*groups.values())
    for shard in manifest['shards']:
        for ids, vector, url in read_shard(PUBLIC / shard['url'].lstrip('/')):
            vectors[url] = vector
            if not shard.get('local'):
                base_pairs.update((str(key), url) for key in ids)
    missing = all_pairs - base_pairs
    pending_urls = {url for _, url in missing}

    if len(sys.argv) > 1:
        for file in sorted(Path(sys.argv[1]).glob('*.json')):
            for _, vector, url, _ in read_shard(file):
                if url in pending_urls:
                    vectors.setdefault(url, vector)

    def fill(url):
        try:
            return url, vector_for(url)
        except (OSError, ValueError) as error:
            return url, type(error).__name__

    failures = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        for url, value in pool.map(fill, sorted(pending_urls - vectors.keys())):
            if len(value) == 112:
                vectors[url] = value
            else:
                failures.append((url, value))
    extra = defaultdict(list)
    for product, url in sorted(missing):
        if url in vectors:
            extra[url].append(product)

    included = base_pairs | {(product, url) for url, products in extra.items() for product in products}
    coverage = {group: {'total': len(pairs), 'indexed': len(pairs & included)}
                for group, pairs in sorted(groups.items())}
    print(json.dumps({'coverage': coverage, 'unableToRead': failures}, ensure_ascii=False), flush=True)

    rows = [[products, vectors[url], url] for url, products in sorted(extra.items())]
    old_files = {PUBLIC / shard['url'].lstrip('/') for shard in manifest['shards'] if shard.get('local')}
    supplemental = []
    for offset in range(0, len(rows), 2500):
        batch = rows[offset:offset + 2500]
        data = json.dumps(batch, separators=(',', ':')).encode()
        url = f'/image-index/site-{sha256(data).hexdigest()[:16]}.json'
        file = PUBLIC / url.lstrip('/')
        file.write_bytes(data)
        old_files.discard(file)
        supplemental.append({'url': url, 'rows': len(batch), 'local': True})
    manifest.update(updated=datetime.now(timezone.utc).isoformat(), shards=base + supplemental,
                    indexedImages=sum(shard['rows'] for shard in base + supplemental),
                    coveredProducts=len({product for product, _ in included}), coverage=coverage)
    MANIFEST.write_text(json.dumps(manifest, separators=(',', ':')))
    for file in old_files:
        file.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
