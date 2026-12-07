"""Combine a current Findspreadsheet catalog export with its catalog image archive."""
import argparse
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
import json
import re
import shutil
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://findspreadsheet.com'
CATEGORIES = {
    'shoes': 'Shoes', 'hoodies-sweaters': 'Hoodies', 't-shirts': 'T-shirts', 'jackets': 'Jackets',
    'pants-shorts': 'Pants', 'headwear': 'Headwear', 'accessories': 'Accessories',
    'jersey': 'Jerseys', 'shortsets': 'Short sets', 'short-sets': 'Short sets',
    'electronics': 'Electronics', 'other-stuff': 'Other finds',
}


def read(path):
    return json.loads(path.read_text())


def write(path, data):
    path.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')


def source_record(url):
    return re.search(r'-(\d+)-*\.html$', urlparse(url).path).group(1)


def gallery_assets(archive):
    result = {}
    for path in (archive / 'data/listing-photos').glob('*.json'):
        result.update(read(path))
    return result


def verified_url(value, archive, *, archived=False):
    if not value:
        return None
    if archived and (value.startswith('/media/') or value.startswith('/qc/')):
        source = archive / value.lstrip('/')
        if source.is_file():
            destination = ROOT / 'public/img/main-archive' / source.relative_to(archive)
            destination.parent.mkdir(parents=True, exist_ok=True)
            if not destination.exists():
                shutil.copyfile(source, destination)
            return '/img/main-archive/' + source.relative_to(archive).as_posix()
        return None
    url = urljoin(ORIGIN, value)
    return url if urlparse(url).scheme == 'https' else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('catalog', type=Path, help='Current Findspreadsheet public catalog records')
    parser.add_argument('archive', type=Path, help='Shared Findspreadsheet image archive directory')
    args = parser.parse_args()
    albums = gallery_assets(args.archive)
    archive_catalog = read(args.archive / 'data/catalog.json')
    archive_qc = read(args.archive / 'data/qc-preview.json')
    supplements_path = args.archive / '../src/data/seller-photo-supplements.json'
    supplements = read(supplements_path) if supplements_path.exists() else {}
    previous = read(ROOT / 'src/data.json')
    existing = {source_record(item['source']): item for item in previous}
    trusted_records = {item['id']: source_record(item['source']) for item in previous if item['id'].isdigit()}
    recorded = {source_record(item['path']): item for item in archive_catalog}
    catalog = read(args.catalog)
    fallback_photos = read(args.catalog.with_name('main-extra-albums.json')) if args.catalog.with_name('main-extra-albums.json').exists() else {}

    result = []
    id_for_record = {}
    used = set()
    for row in catalog:
        path = row.get('url', '')
        if not path or not re.search(r'-\d+-*\.html$', urlparse(path).path):
            raise ValueError(f"Invalid catalog record {row.get('id')}")
        record = source_record(path)
        older = existing.get(record, {})
        cached = recorded.get(record, {})
        candidate = (row.get('weidian') or '').strip()
        weidian = candidate if re.fullmatch(r'\d{7,15}', candidate) else None
        if weidian and weidian not in used and trusted_records.get(weidian, record) == record:
            product_id = weidian
        else:
            product_id = f'fs-{record}'
        used.add(product_id)
        id_for_record[record] = product_id
        try:
            price = Decimal(row['price'])
            price = float(price) if price.is_finite() and price >= 0 else None
        except (InvalidOperation, ValueError):
            price = None
        gallery = [
            verified_url(row.get('image'), args.archive),
            *(verified_url(item, args.archive, archived=True) for item in albums.get(record, [])),
            *(verified_url(item, args.archive) for item in fallback_photos.get(record, [])),
            *(verified_url(item, args.archive, archived=True) for item in supplements.get(weidian, [])),
        ]
        # Preserve downloaded seller assets when the current cover still points to the same image.
        old_image = older.get('image', '')
        cover = gallery[0]
        if cover and old_image.startswith('/img/') and Path(old_image).name == Path(urlparse(cover).path).name:
            cover = old_image
        gallery = list(dict.fromkeys(filter(None, [cover, *gallery, *older.get('gallery', [])])))
        qc = older.get('qc', [])
        if not qc and weidian and cached.get('id') == weidian:
            qc = [verified_url(image.get('display'), args.archive, archived=True)
                  for image in archive_qc.get(weidian, {}).get('images', [])
                  if not image.get('video')]
            qc = list(dict.fromkeys(filter(None, qc)))
        timestamp = cached.get('date')
        date = datetime.fromtimestamp(timestamp, timezone.utc).strftime('%Y%m%d') if timestamp else older.get('date', '')
        if not date and cover:
            match = re.search(r'/uploads/allimg/(\d{8})/', cover)
            date = match.group(1) if match else ''
        category = CATEGORIES.get(urlparse(path).path.split('/')[1].lower(), 'Other finds')
        result.append(dict(id=product_id, weidianId=weidian, source=urljoin(ORIGIN,path), title=row['title'],
                           category=category, price=price, image=cover or (gallery[0] if gallery else ''),
                           gallery=gallery, qc=qc, qcStatus='ready' if qc else older.get('qcStatus', 'none'), date=date))

    if len(result) != len(catalog) or len(used) != len(catalog):
        raise ValueError('Catalog record IDs are not unique')
    write(ROOT / 'src/data.json', result)
    write(ROOT / 'public/catalog.json', [
        {k: item[k] for k in ('id','weidianId','title','category','price','image','date')} | {'hasQc': bool(item['qc'])}
        for item in result
    ])
    archive_ids = [id_for_record.get(source_record(item['path'])) for item in archive_catalog]
    write(ROOT / 'public/archive-image-ids.json', archive_ids)
    shutil.copyfile(args.archive / 'data/visual-index-v1.bin', ROOT / 'public/archive-image-index.bin')
    print(json.dumps({
        'products':len(result), 'priced':sum(item['price'] is not None for item in result),
        'photoUrls':len({url for item in result for url in [*item['gallery'], *item['qc']]}),
        'withQc':sum(bool(item['qc']) for item in result), 'unavailableCovers':sum(not item['image'] for item in result),
        'archiveProducts':sum(bool(i) for i in archive_ids),
        'updatedPrices':sum(item['price'] != existing.get(source_record(item['source']), {}).get('price')
                            for item in result if source_record(item['source']) in existing),
    }))


if __name__ == '__main__':
    main()
