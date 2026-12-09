"""Build the static locale packs. Requires BeautifulSoup, CTranslate2 and SentencePiece."""
import argparse
import concurrent.futures
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString
from ctranslate2 import Translator
from sentencepiece import SentencePieceProcessor
from sacremoses import MosesDetokenizer, MosesPunctNormalizer, MosesTokenizer
from subword_nmt.apply_bpe import BPE

LANGUAGES = 'de fr es it nl pt pl sv zh da fi ru uk tr ar hi id vi th ja ko'.split()
ATTRIBUTES = ('alt', 'aria-label', 'placeholder', 'title')
OWN_BRANDS = {'iTaoBuy', 'Findspreadsheet', 'Weidian', 'ECB', 'USD', 'FAQ'}
IGNORED = {'script', 'style', 'noscript', 'svg', 'code', 'pre', 'template'}
DYNAMIC = [
    'Enter a Weidian item ID or a full product link.', 'Checking warehouse photos…',
    'Look up this product', 'Warehouse QC is being checked. Try again shortly.',
    'The last saved check found no warehouse QC for this item.',
    'Findspreadsheet returned no warehouse QC for this item.',
    'Live warehouse QC is temporarily unavailable. Try again shortly.',
    'Warehouse photos from Findspreadsheet.', 'No warehouse QC is available. Showing seller photos.',
    'Warehouse QC is being checked. Showing seller photos.',
    'Warehouse QC is temporarily unavailable. Showing seller photos.',
    'No matching products. Try another name, ID or category.',
    'The catalog could not load. Refresh the page to retry.',
    'Comparing photos…', 'The photo could not be searched. Try another image or refresh to reload the index.',
    'Choose a JPEG, PNG or WebP photo under 12 MB.', 'Price on iTaoBuy',
    'Page 112233 of 445566', '112233 product', '112233 products',
    'Showing 112233 closest matches from the product photo index.',
    '112233 saved warehouse QC photos.', '112233 warehouse QC photos.',
    'Warehouse QC photo 112233', 'Seller photo 112233', 'Seller detail photo 112233',
    'Show photo 112233',
]
DYNAMIC_PATTERN = re.compile(r'(?i)^(?:page \d+ of \d+|\d+ products?|showing \d+ closest matches from the product photo index\.|\d+ (?:saved )?warehouse qc photos\.|(?:warehouse qc photo|seller photo|seller detail photo|show photo) \d+)$')

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))

def tidy(text):
    return ' '.join(text.split())

def key(text):
    text = tidy(text)
    if DYNAMIC_PATTERN.fullmatch(text):
        slots = iter(('112233', '445566'))
        return re.sub(r'\d+', lambda _: next(slots), text)
    return text

def relevant(text):
    return text and text not in OWN_BRANDS and re.search(r'[^\W\d_]', text) and not re.fullmatch(r'[A-Z0-9]{1,4}', text)

def excluded(element):
    return any(tag.name in IGNORED or (tag.has_attr('lang') and tag.name != 'html') for tag in [element, *element.parents])

def html_strings(path):
    soup = BeautifulSoup(path.read_text(encoding='utf-8'), 'html.parser')
    for item in soup.find_all(True):
        if excluded(item): continue
        for attr in ATTRIBUTES + ('data-translate', 'data-translate-label'):
            source = item.get(attr)
            if isinstance(source, str):
                yield source
    for node in soup.find_all(string=True):
        if type(node) is not NavigableString or not node.parent or excluded(node.parent): continue
        if node.parent.find_parent(attrs={'data-i18n': True}) or node.parent.has_attr('data-i18n'): continue
        yield str(node)

def full_catalog_name(product):
    name = product['name']
    slug = re.sub(r'-\d+\.html$', '', product.get('mainPath', '').rsplit('/', 1)[-1])
    full = slug.replace('-', ' ').replace(' amp ', ' & ')
    if len(name) < 27 or not full: return name
    normal = lambda v: re.sub(r'[^a-z0-9]', '', v.lower())
    # Only use the source slug to finish a truncated name when it matches the archived label.
    if not normal(full).startswith(normal(name)) or len(normal(full)) <= len(normal(name)):
        return name
    letters = 0
    for i, char in enumerate(full):
        letters += char.isalnum()
        if letters >= len(normal(name)):
            return name + full[i + 1:]
    return name

def sources(repo, dist):
    catalog = read(repo/'public/data/catalog.json')
    title_inputs = {str(product['id']):full_catalog_name(product) for product in catalog}
    title_inputs['7857237924'] = 'Collaborative Non-Slip Beach Clogs'
    for item in read(repo/'src/data/home-merchandise.json')['featured']:
        title_inputs[str(item['id'])] = item['name']
    variants = read(repo/'src/data/variants.json')
    ui = set(DYNAMIC)
    pages = [*dist.glob('index.html'), *dist.glob('404.html'), *(p for p in dist.glob('*/index.html') if p.parent.name not in ('products',)),
             *dist.glob('categories/*/index.html'), *dist.glob('guides/*/index.html')]
    ids = set(variants) | {'7857237924', '7321418559', catalog[100]['id']}
    pages.extend(dist/'products'/id/'index.html' for id in ids)
    for path in pages:
        if not path.is_file(): continue
        ui.update(key(s) for s in html_strings(path) if relevant(key(s)))
    for group_list in variants.values():
        for group in group_list:
            ui.add(group['title'])
            ui.update(o['label'] for o in group['options'] if relevant(o['label']) and not re.fullmatch(r'Style \d+', o['label']))
    return title_inputs, sorted(ui)

def translate_all(items, code, model_path, argos_path, batch_workers=1):
    argos = (argos_path/'model'/'model.bin').is_file()
    if argos:
        model = argos_path/'model'
        tokenizer_path = argos_path/'sentencepiece.model'
    else:
        model = model_path
        tokenizer_path = model_path/'sentencepiece.bpe.model'
    if argos and not tokenizer_path.is_file():
        normalizer = MosesPunctNormalizer(lang='en')
        moses = MosesTokenizer(lang='en')
        detokenizer = MosesDetokenizer(lang=code)
        with (argos_path/'bpe.model').open(encoding='utf-8') as model_file:
            bpe = BPE(model_file)
        def encode(text):
            return bpe.segment_tokens(moses.tokenize(normalizer.normalize(text)))
        def decode(tokens):
            return detokenizer.detokenize(' '.join(tokens).replace('@@ ', '').split())
    else:
        tokenizer = SentencePieceProcessor(model_file=str(tokenizer_path))
        def encode(text):
            return tokenizer.encode(text, out_type=str)
        def decode(tokens):
            return tokenizer.decode(tokens).replace('▁', ' ')
    translator = Translator(str(model), device='cpu', compute_type='int8', intra_threads=batch_workers, inter_threads=1)
    output = {}
    batch_count = 96
    encoded = []
    for text in items:
        tokens = encode(text)
        if not argos: tokens = ['__en__', *tokens, '</s>']
        encoded.append((text, tokens))
    encoded.sort(key=lambda item:len(item[1]))
    for start in range(0, len(encoded), batch_count):
        batch = encoded[start:start+batch_count]
        longest = max(len(x[1]) for x in batch)
        kw = dict(beam_size=1, max_batch_size=96, max_decoding_length=min(180, max(18, int(longest * 1.75)+10)))
        if not argos: kw['target_prefix'] = [['__'+code+'__'] for _ in batch]
        results = translator.translate_batch([x[1] for x in batch],**kw)
        for (src,_),result in zip(batch,results,strict=True):
            tokens = result.hypotheses[0]
            if not argos and tokens and tokens[0].startswith('__'): tokens = tokens[1:]
            value = tidy(decode(tokens))
            # A missing numerical placeholder would remove information from a translated status.
            missing = [tag for tag in ('112233','445566') if tag in src and tag not in value]
            if missing: value = (value+' '+ ' / '.join(missing)).strip()
            output[src] = value or src
    translator.unload_model()
    return output

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('--repo', type=Path, default=Path.cwd())
    cli.add_argument('--model', type=Path, required=True)
    cli.add_argument('--dist', type=Path, default=Path('dist/client'))
    cli.add_argument('--output', type=Path, required=True)
    cli.add_argument('--workers', type=int, default=3)
    cli.add_argument('--langs', nargs='*', choices=LANGUAGES, default=LANGUAGES)
    args=cli.parse_args()
    titles,ui=sources(args.repo,args.dist)
    args.output.mkdir(parents=True,exist_ok=True)
    items=sorted(set(titles.values()) | set(ui))
    print(f'{len(titles)} products, {len(ui)} interface strings, {len(items)} distinct translations',flush=True)

    def build(code):
        locale='zh-CN' if code=='zh' else code
        output=args.output/(locale+'.json')
        if output.is_file(): return
        print(locale,'started',flush=True)
        table=translate_all(items, code, args.model, args.model/'argos'/code)
        pack={'ui':{original:table[original] for original in ui},'titles':{id:table[name] for id,name in titles.items()}}
        temp=output.with_suffix('.tmp')
        temp.write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
        temp.replace(output)
        print(locale,'ready',len(pack['titles']),len(pack['ui']),flush=True)

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures=[pool.submit(build,code) for code in args.langs]
        for task in concurrent.futures.as_completed(futures): task.result()

if __name__=='__main__': main()
