"""Generate static translations from the built site with a local M2M100 CTranslate2 model.

Run after npm run build. Pass a model folder with model.bin, CTranslate2 config
and vocabulary, and the original M2M100 sentencepiece.bpe.model.
Requires ctranslate2, sentencepiece and opencc-python-reimplemented.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re


LANGUAGES = 'zh es fr de it pt ru ja ko ar tr pl nl sv da fi no hu ro cs uk'.split()
ATTRIBUTES = {'aria-label', 'alt', 'title', 'placeholder'}
IGNORED = {'script', 'style', 'noscript'}
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
PHRASES = {
    'ZZ1ZZ listings', 'ZZ1ZZ listing', 'Page ZZ1ZZ of ZZ2ZZ',
    'Historical warehouse photos for Weidian item ZZ1ZZ.',
    'Weidian item ZZ1ZZ', 'View seller photo ZZ1ZZ', 'Buy on ZZ1ZZ',
    'Warehouse QC photo ZZ1ZZ', 'ZZ1ZZ visually similar listings from the saved index.',
    'No matching listings. Try another search or category.',
    'The saved QC check found no warehouse photos for this item.',
    'The last saved QC check was pending.',
    'Estimated item price', 'estimated item price',
    'Other shopping agents', 'Close', 'Previous photo', 'Next photo',
    'Could not load that language. Please try again.',
    'ZZ1ZZ on the EastMallBuy spreadsheet. Compare seller photos, reference price and ordering options for Weidian item ZZ2ZZ.',
    'View purchase listing photo ZZ1ZZ', 'View catalog photo ZZ1ZZ',
    'Purchase listing photos', 'Catalog photos', 'Product photo', 'Color and style',
    'Seller detail photo ZZ1ZZ', 'Seller reference photo ZZ1ZZ', 'ZZ1ZZ photo', 'ZZ1ZZ photos',
    'ZZ1ZZ MB', 'ZZ1ZZ MB of ZZ2ZZ MB',
    'QC check pending in the saved record', 'No saved warehouse QC photos for this item',
    'Check the purchase listing or your EastMallBuy order for current warehouse photos.',
    'Check the listing on Findspreadsheet', 'Open on EastMallBuy',
    'Loading the image search index…', 'Searching the saved image index…',
    'Added to saved finds.', 'Removed from saved finds.',
    'Sneakers', 'Hoodie', 'Jacket', 'Football jersey', 'Cargo pants',
}
DYNAMIC_FILES = (
    'src/lib/browser.mjs', 'src/lib/detail.mjs', 'src/lib/directory.mjs',
    'src/lib/image-search.mjs', 'src/components/QcFinder.astro', 'src/pages/saved.astro',
)
EXTRA_PATTERN = re.compile(
    r"(?:textContent\s*[:=]\s*|external\(|\?\s*|:\s*|\?\?\s*)'([^'\n]+)'"
)
CATEGORIES = [
    'Shoes', 'Hoodies & Sweaters', 'Jackets', 'T-Shirts', 'Pants & Shorts', 'Headwear',
    'Accessories', 'Short Sets', 'Jerseys', 'Electronics', 'Other Finds',
]


def normalize(text):
    return ' '.join(text.split())


class SourceText(HTMLParser):
    def __init__(self, output):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.output = output
        self.title = []
        self.heading = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        skip = (self.stack and self.stack[-1][1]) or tag in IGNORED or attrs.get('translate') == 'no' or 'data-reference-price' in attrs or 'data-product-name' in attrs
        if not skip:
            for key in ATTRIBUTES:
                self.add(attrs.get(key, ''))
            if (tag == 'meta' and attrs.get('name') == 'description' and 'data-product-description' not in attrs
                    and 'reference price and ordering options for Weidian item' not in attrs.get('content', '')):
                self.add(attrs.get('content', ''))
            if 'data-search-example' in attrs:
                self.add(attrs['data-search-example'])
        if tag not in VOID:
            self.stack.append((tag, skip))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, text):
        if not self.stack or not self.stack[-1][1]:
            self.add(text)
            tags = {tag for tag, _ in self.stack}
            if 'title' in tags:
                self.title.append(text)
            if 'h1' in tags:
                self.heading.append(text)

    def add(self, text):
        key = normalize(text)
        if key and not re.fullmatch('[A-Z]{3}|EastMallBuy|EastMallBuy FindHub|Findspreadsheet|Findsheet', key):
            if re.search('[A-Za-z\u3400-\u9fff]', key):
                self.output.add(key)


def source_phrases(root, titles=None):
    keys = set(PHRASES)
    dist = root / 'dist'
    output = dist / 'client' if (dist / 'client/index.html').is_file() else dist
    routes = [file for file in output.rglob('*.html') if file.relative_to(output).parts[0] != 'products']
    # These pages exercise the shared detail template with and without QC and saved variants.
    routes.extend(output / 'products' / item / 'index.html'
                  for item in ('7673417232', '7857247782', '7866963791', '7869705883'))
    for file in routes:
        if file.is_file():
            reader = SourceText(keys)
            reader.feed(file.read_text())
            if titles is not None and reader.title and reader.heading:
                titles[normalize(''.join(reader.title))] = normalize(''.join(reader.heading))
    for path in DYNAMIC_FILES:
        for phrase in EXTRA_PATTERN.findall((root / path).read_text()):
            phrase = normalize(phrase)
            if re.match(r'^[A-Za-z][A-Za-z0-9 &’.,!?…()–-]+$', phrase) and (' ' in phrase or phrase in ('Saved', 'Search')) and not phrase.startswith(('button ', 'subsection ')):
                keys.add(phrase)
    for category in CATEGORIES:
        keys.update((category, category.upper(), 'More in ' + category))
    source_styles = json.loads((root / 'public/data/product-media-saved.json').read_text())
    for item in source_styles.values():
        for style in item.get('styles', []):
            label = normalize(style['label'])
            if not re.fullmatch(r'[A-Z]*[- ]?\d+|[A-Z]{1,3}', label):
                keys.add(label)
    return sorted(keys)


BRAND = 'EastMallBuy'


def clean(en, localized, code):
    if code == 'zh':
        localized = re.sub(r'传输表|电子表单|传播表|撰写表|分布表|电子表面|传播列表', '电子表格', localized)
        localized = re.sub(r'库存\s*QC', '仓库 QC', localized)
    if code == 'ko':
        localized = localized.replace('스프레이시트', '스프레드시트')
    localized = re.sub(r'Z\s*Z\s*(\d+)\s*Z\s*Z', r'ZZ\1ZZ', localized, flags=re.I)
    marks = re.findall(r'ZZ\d+ZZ', en)
    if any(mark not in localized for mark in marks):
        return ''
    if BRAND in en and BRAND not in localized:
        localized = re.sub(r'east\s*mall\s*buy', BRAND, localized, flags=re.I)
    return localized or en


def template(text):
    if 'ZZ' in text:
        return text
    index = 0

    def replace(_match):
        nonlocal index
        index += 1
        return f'ZZ{index}ZZ'

    return re.sub(r'\d+(?:,\d{3})*(?:\.\d+)?', replace, text)


def usable(key, value):
    return bool(value and '⁇' not in value and
                sorted(re.findall(r'ZZ\d+ZZ', value)) == sorted(re.findall(r'ZZ\d+ZZ', key)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path, nargs='?')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--finalize', action='store_true', help='Apply reviewed translations without rerunning the model')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    output_dir = root / 'public/data/languages'
    titles = {}
    keys = source_phrases(root, titles)
    if not titles:
        raise SystemExit('Build the site before collecting translations.')
    if not (args.check or args.finalize):
        if args.model is None:
            parser.error('a model is required to generate translations')
        import ctranslate2
        import sentencepiece
        processor = sentencepiece.SentencePieceProcessor(model_file=str(args.model / 'sentencepiece.bpe.model'))
        translator = ctranslate2.Translator(str(args.model), device='cpu', compute_type='int8', inter_threads=2, intra_threads=2)

    editorial = json.loads((root / 'scripts/zh-editorial-overrides.json').read_text())
    copy_overrides = json.loads((root / 'scripts/locale-copy-overrides.json').read_text())
    reviewed = json.loads((root / 'scripts/locale-template-overrides.json').read_text())
    reviewed_keys = [
        'Weidian item ZZ1ZZ', 'Page ZZ1ZZ of ZZ2ZZ', 'ZZ1ZZ photo', 'ZZ1ZZ photos',
        'ZZ1ZZ on the EastMallBuy spreadsheet. Compare seller photos, reference price and ordering options for Weidian item ZZ2ZZ.',
    ]
    placeholders = {'ZZ1ZZ': '48317', 'ZZ2ZZ': '62459', 'ZZ3ZZ': '29581'}

    def generate(code):
        target = 'zh-Hans' if code == 'zh' else code
        output = output_dir / (target + '.json')
        translations = json.loads(output.read_text())
        if not args.check:
            translations.update(zip(reviewed_keys, reviewed[target]))
            translations.update(copy_overrides.get(target, {}))
            if code == 'zh':
                translations.update({key: value for key, value in editorial.items() if key in keys})
        # Exact values preserve curated copy. Repeated numeric variants share a template.
        needed = sorted({key if key in translations else template(key) for key in keys
                         if not usable(key, translations.get(key)) and not usable(template(key), translations.get(template(key)))})
        if args.check:
            return target, needed
        if not args.finalize:
            print(f'{target}: translating {len(needed)} messages', flush=True)
        for start in range(0, 0 if args.finalize else len(needed), 48):
            batch = needed[start:start + 48]
            texts = [re.sub(r'ZZ\d+ZZ', lambda m: placeholders.get(m[0], m[0]), key) for key in batch]
            prefixes = ['__zh__' if re.search(r'[\u3400-\u9fff]', value) else '__en__' for value in texts]
            inputs = [[prefix, *processor.encode(value, out_type=str), '</s>'] for prefix, value in zip(prefixes, texts)]
            result = translator.translate_batch(
                inputs, target_prefix=[['__' + code + '__']] * len(inputs),
                beam_size=1, max_batch_size=32, batch_type='examples', max_decoding_length=180,
            )
            for key, item in zip(batch, result):
                localized = processor.decode(item.hypotheses[0][1:])
                for token, sample in placeholders.items():
                    localized = re.sub(r'(?<!\d)' + r'[ ,.\u202f]*'.join(sample) + r'(?!\d)', token, localized)
                value = clean(key, localized, code)
                if usable(key, value):
                    translations[key] = value
        for title, heading in titles.items():
            if not usable(title, translations.get(title)) and usable(heading, translations.get(heading)):
                translations[title] = translations[heading] + ' | EastMallBuy'
        output.write_text(json.dumps(translations, ensure_ascii=False, separators=(',', ':')) + '\n')
        remaining = [key for key in keys
                     if not usable(key, translations.get(key)) and not usable(template(key), translations.get(template(key)))]
        print(f'{target}: {len(needed)} new or invalid strings, {len(remaining)} remaining', flush=True)
        return target, remaining

    with ThreadPoolExecutor(max_workers=2) as pool:
        missing = [(code, remaining) for code, remaining in pool.map(generate, LANGUAGES) if remaining]
    if missing:
        for code, remaining in missing:
            print(code, len(remaining), json.dumps(remaining[:16], ensure_ascii=False))
        raise SystemExit('Incomplete language coverage.')
    print(f'{len(LANGUAGES)} dictionaries cover {len(keys)} site messages.')


if __name__ == '__main__':
    main()
