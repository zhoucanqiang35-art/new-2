"""Refresh a batch of public FindSpreadsheet QC photos by Weidian ID.

Usage from the project directory: python scripts/sync-qc.py <export-or-id-list.json>
The input is a list of Weidian IDs or a public export keyed by Weidian ID.
Requires Pillow for checking and creating WebP thumbnails.
"""

import json
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
import sys

from PIL import Image, ImageOps

PUBLIC = Path('public')
INDEX = PUBLIC / 'data/qc.json'
QC_SOURCE = 'https://findspreadsheet.com/qcradar-qc.php'
BATCH_SIZE = 4


def read_json(path):
    return json.loads(Path(path).read_text())


def read_public(url, size_limit, accept):
    request = Request(url, headers={'Accept': accept})
    with urlopen(request, timeout=9) as response:
        content = response.read(size_limit + 1)
    if len(content) > size_limit:
        raise ValueError('Source response exceeds size limit')
    return content


def save_photo(source, path, product_id):
    url = urlsplit(source)
    if (url.scheme != 'https' or url.username or url.password or
            not (url.hostname == 'findspreadsheet.com' or
                 (url.hostname or '').endswith('.r2.cloudflarestorage.com'))):
        raise ValueError('Unexpected QC media origin')
    if url.hostname != 'findspreadsheet.com' and f'/weidian-{product_id}/' not in url.path:
        raise ValueError('QC media belongs to a different item')
    data = read_public(source, 4_000_000, 'image/*')
    with Image.open(BytesIO(data)) as original:
        thumbnail = ImageOps.exif_transpose(original)
        thumbnail.thumbnail((520, 520))
        thumbnail.convert('RGB').save(path, 'WEBP', quality=76)


def lookup(product_id):
    try:
        payload = json.loads(read_public(
            QC_SOURCE + '?' + urlencode({'item': product_id}),
            2_000_000, 'application/json',
        ))
    except HTTPError as error:
        return product_id, {'status': f'http-{error.code}'}
    except (OSError, ValueError):
        return product_id, {'status': 'unavailable'}

    if (str(payload.get('itemId')) != product_id or payload.get('platform') != 'weidian' or
            not isinstance(payload.get('images'), list)):
        return product_id, {'status': 'invalid'}
    status = payload.get('status')
    if status == 'none' and not payload['images']:
        return product_id, {'status': 'none', 'images': []}
    if status != 'ready':
        return product_id, {'status': 'unavailable'}

    images = []
    for media in payload['images'][:8]:
        source = media.get('display')
        if media.get('isVideo') or not isinstance(source, str):
            continue
        asset = f'/media/qc/{product_id}-sync-{len(images) + 1}.webp'
        with NamedTemporaryFile(suffix='.webp', dir=PUBLIC / 'media/qc', delete=False) as target:
            temporary = Path(target.name)
        try:
            save_photo(source, temporary, product_id)
            temporary.chmod(0o644)
            temporary.replace(PUBLIC / asset.lstrip('/'))
        except (OSError, ValueError):
            continue
        finally:
            temporary.unlink(missing_ok=True)
        label = ' · '.join(media[key] for key in ('skuLabel', 'agentPlatform', 'takenAt')
                           if isinstance(media.get(key), str) and media[key])
        images.append({'url': asset, 'label': label, 'video': False})
        if len(images) == 3:
            break
    return product_id, {'status': 'ready' if images else 'unavailable', 'images': images}


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    exported = read_json(sys.argv[1])
    candidates = list(exported.get('items', exported)) if isinstance(exported, dict) else exported
    catalog = read_json(PUBLIC / 'data/catalog.json')['products']
    catalog_ids = {str(product['productId']) for product in catalog}
    product_ids = [product_id for product_id in dict.fromkeys(map(str, candidates))
                   if product_id in catalog_ids]
    if not product_ids:
        raise SystemExit('No matching Weidian IDs in the export or list.')

    snapshot = read_json(INDEX)
    pending = [product_id for product_id in product_ids
               if len(snapshot['items'].get(product_id, {}).get('images', [])) < 3]
    results = Counter()
    checked_at = datetime.now(timezone.utc).date().isoformat()
    with ThreadPoolExecutor(max_workers=BATCH_SIZE) as pool:
        for offset in range(0, len(pending), BATCH_SIZE):
            for product_id, item in pool.map(lookup, pending[offset:offset + BATCH_SIZE]):
                state = item['status']
                results[state] += 1
                previous = snapshot['items'].get(product_id, {})
                if state in ('ready', 'none') and len(item['images']) >= len(previous.get('images', [])):
                    snapshot['items'][product_id] = {**item, 'checkedAt': checked_at}
            if results['http-429']:
                break

    with NamedTemporaryFile(mode='w', encoding='utf-8', dir=INDEX.parent, delete=False) as target:
        json.dump(snapshot, target, ensure_ascii=False, indent=2)
        target.write('\n')
    temporary_index = Path(target.name)
    temporary_index.chmod(0o644)
    temporary_index.replace(INDEX)
    print(dict(results), flush=True)


if __name__ == '__main__':
    main()
