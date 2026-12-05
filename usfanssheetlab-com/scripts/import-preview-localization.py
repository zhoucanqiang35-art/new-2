import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

SOURCE = 'https://raw.githubusercontent.com/zhoucanqiang35-art/new-2/d3844273b3f6452f3411c4fafa3aa42bda83e693/usfansfindsheet-com/public'
LANGS = 'zh-CN es fr de it pt nl pl ru uk tr ar ja ko vi th id ms hi sv ro'.split()
def copy(job):
    name, destination = job
    with urlopen(f'{SOURCE}/{name}', timeout=15) as response:
        payload = response.read()
    Path(destination).write_bytes(payload)
    return name

agents = json.loads(Path('src/data/agents.json').read_text())
jobs = [(f'i18n/{lang}.json', f'public/data/locales/{lang}.json') for lang in LANGS]
jobs += [(agent['logo'].lstrip('/'), 'public'+agent['logo']) for agent in agents if agent['id']!='usfans']
with ThreadPoolExecutor(8) as pool:
    paths = list(pool.map(copy,jobs))
print(f'Imported {len(paths)} resources')
