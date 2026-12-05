import gzip
import json
import sys
from pathlib import Path
from urllib.parse import urlparse

source, shards_dir = map(Path, sys.argv[1:])
manifest = json.loads(source.read_text())
products = {str(p["id"]) for p in json.loads(Path("public/data/catalog.json").read_text())["products"]}
destination = Path("public/image-index")
destination.mkdir(exist_ok=True)
files = []
covered = set()
count = 0
for shard in manifest["shards"]:
    name = Path(shard["url"]).name
    content = (shards_dir / name).read_bytes()
    rows = json.loads(gzip.decompress(content) if content.startswith(b"\x1f\x8b") else content)
    selected = []
    for ids, vector, url, kind in rows:
        matches = [str(i) for i in ids if str(i) in products]
        if kind == "product" and urlparse(url).hostname == "findspreadsheet.com" and matches:
            selected.append([matches, vector, url])
            covered.update(matches)
    if not selected:
        continue
    (destination / name).write_bytes(json.dumps(selected, separators=(",", ":")).encode())
    files.append({"url": "/image-index/" + name, "rows": len(selected)})
    count += len(selected)
Path("public/image-index.json").write_text(json.dumps({
    "updated": manifest["updated"], "indexedImages": count, "coveredProducts": len(covered),
    "products": len(products), "shards": files,
}))
print(count, "images across", len(covered), "products")
