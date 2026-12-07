"""Build the static visual index from all product image URLs. Requires Pillow."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
from io import BytesIO
import json
from pathlib import Path
import sys
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SIZE = 8
MAX_DOWNLOAD_BYTES = 20 * 1024 * 1024


def collect_images():
    products = json.loads((ROOT / 'src/data.json').read_text())
    variants = json.loads((ROOT / 'src/variants.json').read_text())
    return {
        item['id']: list(dict.fromkeys(url for url in [
            item['image'], *item['gallery'], *item['qc'],
            *(style.get('image') for style in variants.get(item['id'], {}).get('styles', [])),
        ] if url))
        for item in products
    }


def read_image(url):
    if url.startswith('/img/'):
        path = (ROOT / 'public' / url.lstrip('/')).resolve()
        if not path.is_relative_to(ROOT / 'public' / 'img'):
            raise ValueError('Invalid local image path')
        return path.read_bytes()

    parsed = urlparse(url)
    if parsed.scheme != 'https' or parsed.hostname not in {'findspreadsheet.com', 'si.geilicdn.com'}:
        raise ValueError('Image URL must be an approved catalog origin')
    request = Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'image/*'})
    with urlopen(request, timeout=9) as response:
        content = response.read(MAX_DOWNLOAD_BYTES + 1)
    if len(content) > MAX_DOWNLOAD_BYTES:
        raise ValueError('Catalog image exceeded the download size limit')
    return content


def fingerprint(url):
    content = read_image(url)
    with Image.open(BytesIO(content)) as image:
        normalized = ImageOps.exif_transpose(image).convert('RGBA')
        normalized = normalized.resize((SIZE, SIZE), Image.Resampling.BILINEAR)
        white = Image.new('RGBA', normalized.size, 'white')
        pixels = Image.alpha_composite(white, normalized).convert('RGB').tobytes()
    return [hashlib.sha256(content).hexdigest(), base64.b64encode(pixels).decode('ascii')]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, help='Keep fingerprints between runs to retry failed URLs')
    parser.add_argument('--workers', type=int, default=10)
    args = parser.parse_args()
    cache = json.loads(args.cache.read_text()) if args.cache and args.cache.exists() else {}
    products = collect_images()
    urls = list(dict.fromkeys(url for images in products.values() for url in images))
    failures = []
    missing = [url for url in urls if url not in cache]

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        tasks = {pool.submit(fingerprint, url): url for url in missing}
        for number, task in enumerate(as_completed(tasks), 1):
            url = tasks[task]
            try:
                cache[url] = task.result()
            except (OSError, ValueError) as error:
                failures.append((url, str(error)))
            if number % 100 == 0:
                print(f'{len(cache)} / {len(urls)} image fingerprints', flush=True)

    if args.cache:
        args.cache.write_text(json.dumps(cache, separators=(',', ':')))
    if failures:
        for url, error in failures:
            print(f'{url}: {error}', file=sys.stderr)
        sys.exit(f'{len(failures)} catalog images could not be indexed')

    index = {
        'version': 1,
        'size': SIZE,
        'images': [[url, *cache[url]] for url in urls],
        'products': {},
    }
    positions = {url: position for position, url in enumerate(urls)}
    for item_id, images in products.items():
        index['products'][item_id] = [positions[url] for url in images]
    (ROOT / 'public' / 'image-index.json').write_text(json.dumps(index, separators=(',', ':')) + '\n')
    print(f'Indexed {len(urls)} distinct image URLs across {len(products)} products.')


if __name__ == '__main__':
    main()
