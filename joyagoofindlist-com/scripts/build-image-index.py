"""Build the searchable Joyagoo catalog image snapshot from shared Findspreadsheet vectors."""
import argparse
import base64
import json
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageOps


def read(path):
    return json.loads(Path(path).read_text())


def write(path, data):
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')


def vector(url, cache):
    if url.startswith('/featured/'):
        data = Path('public' + url).read_bytes()
    else:
        path = cache / urlsplit(url).hostname / urlsplit(url).path.lstrip('/')
        if not path.exists():
            with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=16) as response:
                data = response.read(12_000_001)
            if len(data) > 12_000_000:
                raise ValueError('Image exceeds build input limit')
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        data = path.read_bytes()
    with Image.open(BytesIO(data)) as source:
        image = ImageOps.exif_transpose(source).convert('RGBA')
        thumbnail = ImageOps.contain(image, (64, 64), Image.Resampling.BILINEAR)
    square = Image.new('RGB', (64, 64), 'white')
    square.paste(thumbnail, ((64-thumbnail.width)//2, (64-thumbnail.height)//2), thumbnail)
    gray = list(square.resize((8, 8), Image.Resampling.BOX).convert('L').tobytes())
    colors = list(square.resize((4, 4), Image.Resampling.BOX).tobytes())
    packed = bytearray()
    for a,b,c,d in zip(*[iter(gray + colors)] * 4):
        packed.extend(((a//4 << 2) | (b//64), ((b//4 & 15) << 4) | (c//16), ((c//4 & 3) << 6) | (d//4)))
    return base64.b64encode(packed).decode()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('shared_shards', type=Path)
    parser.add_argument('shared_site', type=Path)
    parser.add_argument('sku_sample', type=Path)
    parser.add_argument('cache', type=Path)
    parser.add_argument('--extra-sku', type=Path, nargs='*', default=[])
    args = parser.parse_args()
    products = read('public/catalog.json')['products']
    product_ids = {p['id'] for p in products}
    by_id = {p['weidianId']:p['id'] for p in products}
    photos = defaultdict(set)
    kinds = {}
    purchase = {}
    specs = {}

    def add(url, pid, kind):
        if url and (url.startswith('https://') or url.startswith('/featured/')):
            photos[url].add(pid)
            kinds.setdefault(url, kind)

    for product in products:
        for url in [product.get('image'), product.get('featuredPhoto'), *product.get('sourceImages', []), *product.get('weidianImages', [])]:
            add(url, product['id'], 'product')

    shared = {}
    for shard in sorted(args.shared_shards.glob('*.json')):
        for ids, encoded, url, kind in read(shard):
            shared[url] = encoded
            if kind == 'product':
                for pid in product_ids.intersection(ids):
                    add(url, pid, kind)

    for shard in sorted((args.shared_site / 'public/data/purchase-gallery').glob('*.json')):
        for wid, images in read(shard).items():
            if wid in by_id:
                purchase[by_id[wid]] = [url for url in images if url.startswith('https://')]
    data = read(args.shared_site / 'public/data/specs.json')
    for path in [args.sku_sample, *args.extra_sku]:
        sample = read(path)
        data[str(sample['weidian_id'])] = {'photos':sample.get('images', []), 'groups':[
            {'name':g['attr_title'], 'values':[{'label':v['attr_value'], 'image':v.get('img')} for v in g['attr_values']]}
            for g in sample.get('specifications', {}).get('attrs', [])
        ]}
    for wid, item in data.items():
        if wid in by_id:
            specs[by_id[wid]] = item
            for url in item['photos']:
                add(url, by_id[wid], 'product')
            for group in item['groups']:
                for value in group['values']:
                    add(value.get('image'), by_id[wid], 'product')
    for pid, images in purchase.items():
        for url in images:
            add(url, pid, 'product')
    for wid, files in read('public/qc-snapshot.json').items():
        if wid in by_id:
            for file in files:
                add('https://joyagoosheetlab.com/assets/qc-cache/' + file, by_id[wid], 'qc')

    missing = sorted(photos.keys() - shared.keys())
    print(f'{len(photos)} catalog images, {len(missing)} need vectors', flush=True)

    def load(url):
        try:
            return url, vector(url, args.cache)
        except (OSError, ValueError):
            try:
                return url, vector(url, args.cache)
            except (OSError, ValueError):
                return url, None

    with ThreadPoolExecutor(max_workers=14) as pool:
        for i, (url, encoded) in enumerate(pool.map(load, missing), 1):
            if encoded:
                shared[url] = encoded
            if i % 200 == 0:
                print(f'{i} / {len(missing)} checked', flush=True)

    ready = set(photos).intersection(shared)
    rows = [[sorted(photos[url]), shared[url], url] for url in sorted(ready)]
    compact = Path('public/image-index')
    compact.mkdir(exist_ok=True)
    for old_shard in compact.glob('*.json'):
        old_shard.unlink()
    shards = []
    for start in range(0, len(rows), 2500):
        filename = f'part-{start//2500:02}.json'
        write(compact / filename, rows[start:start+2500])
        shards.append('/image-index/' + filename)
    write('public/image-index.json', {
        'shards':shards, 'indexedImages':len(rows), 'coveredProducts':len({pid for ids,_,_ in rows for pid in ids}),
        'qcImages':sum(kinds[u]=='qc' for u in ready), 'missingImages':len(photos)-len(rows),
    })
    for item in specs.values():
        item['photos'] = [url for url in item['photos'] if url in ready]
        for group in item['groups']:
            for value in group['values']:
                if value.get('image') not in ready:
                    value['image'] = None
    galleries = {pid:[url for url in images if url in ready] for pid,images in purchase.items()}
    write('public/product-media.json', {'galleries':galleries, 'specs':specs})
    write(args.cache / 'unavailable.json', sorted(photos.keys() - ready))
    print(Path('public/image-index.json').read_text(), flush=True)


if __name__ == '__main__':
    main()
