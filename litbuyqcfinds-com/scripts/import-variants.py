"""Download public, item-specific option metadata exposed by Findspreadsheet."""
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode, urlsplit

ROOT = 'https://findspreadsheet.com/api/Goods/getSkuData?'
CATALOG = Path('src/data.json')
OUTPUT = Path('src/variants.json')

def options(product):
    item_id = product['id']
    try:
        with urlopen(ROOT + urlencode({'weidian_id': item_id}), timeout=12) as response:
            data = json.load(response)
    except (OSError, ValueError):
        return item_id, None
    if str(data.get('weidian_id')) != item_id:
        return item_id, None
    attrs = data.get('specifications', {}).get('attrs') or []
    styles = []
    sizes = []
    for attr in attrs:
        title = str(attr.get('attr_title') or '').strip()
        values = attr.get('attr_values') or []
        if re.search(r'\b(size|sizes|talla|taille)\b|尺寸|尺码', title, re.I):
            sizes.extend(str(v.get('attr_value') or '').strip() for v in values)
        else:
            for value in values:
                name = str(value.get('attr_value') or '').strip()
                url = str(value.get('img') or '')
                if not name:
                    continue
                styles.append({'name': name, 'image': url if urlsplit(url).scheme == 'https' else ''})
    sizes = list(dict.fromkeys(filter(None, sizes)))
    return item_id, {'styles': styles, 'sizes': sizes}

with ThreadPoolExecutor(max_workers=10) as pool:
    pairs = pool.map(options, json.loads(CATALOG.read_text()))
    variants = {item_id: values for item_id, values in pairs if values and any(values.values())}
    OUTPUT.write_text(json.dumps(variants, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(variants)} products with source options.')
