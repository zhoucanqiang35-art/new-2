"""Collect verified specification labels and preview thumbnails from FindSpreadsheet."""
import argparse
import concurrent.futures
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlparse
import urllib.request

from PIL import Image, ImageOps

ORIGIN = 'https://findspreadsheet.com'
CATALOG = Path('src/data.json')
LOCAL = Path('public/variants')
LOCAL.mkdir(exist_ok=True)

def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(request, timeout=8) as response:
        return response.read()

def options(product):
    try:
        data = json.loads(fetch(ORIGIN + '/api/Goods/getSkuData?weidian_id=' + product['id']))
        if str(data.get('weidian_id')) != product['id']:
            return product['id'], []
        attrs = data.get('specifications', {}).get('attrs') or []
        groups = []
        for attr in attrs:
            entries = []
            for value in attr.get('attr_values') or []:
                label = str(value.get('attr_value') or '').strip()
                if not label:
                    continue
                entry = {'label': label}
                source = urlparse(str(value.get('img') or ''))
                if source.scheme == 'https' and source.hostname and source.hostname.endswith('.geilicdn.com'):
                    entry['photo'] = source.geturl()
                entries.append(entry)
            if entries:
                groups.append({'label': str(attr.get('attr_title') or 'Options'), 'entries': entries})
        return product['id'], groups
    except (OSError, ValueError, TypeError, AttributeError):
        return product['id'], []

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--missing-only', action='store_true', help='Keep existing specification snapshots')
args = parser.parse_args()
products = json.loads(CATALOG.read_text())['products']
variants_path = Path('src/variants.json')
variants = json.loads(variants_path.read_text()) if args.missing_only else {}
pending = [product for product in products if product['id'] not in variants]
with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
    variants.update(pool.map(options, pending))

# Locally optimize the reference item's real color thumbnails so it can always illustrate the layout.
reference_groups = variants.get('7857789312')
reference_entries = reference_groups[0]['entries'] if reference_groups and not args.missing_only else []
for index, entry in enumerate(reference_entries):
    try:
        with Image.open(BytesIO(fetch(entry['photo']))) as source:
            photo = ImageOps.exif_transpose(source).convert('RGB')
            photo.thumbnail((720, 720))
            name = f'7857789312-{index}.webp'
            photo.save(LOCAL / name, 'WEBP', quality=83)
            entry['photo'] = '/variants/' + name
    except (OSError, KeyError, ValueError):
        continue
variants_path.write_text(json.dumps(variants, ensure_ascii=False))
print(sum(bool(groups) for groups in variants.values()), 'of', len(products), 'products with source-backed specifications')
