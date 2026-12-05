import collections
import json
from pathlib import Path

root = Path("public")
entries = json.loads((root / "data/catalog.json").read_text())["products"]
prefix = "https://findspreadsheet.com"
images = collections.defaultdict(list)
for shard in sorted((root / "image-index").glob("*.json")):
    for ids, _, url in json.loads(shard.read_text()):
        for item in ids:
            if len(images[item]) < 8:
                images[item].append(url.removeprefix(prefix))

buckets = collections.defaultdict(dict)
for entry in entries:
    item = str(entry["id"])
    base_image = entry["image"].removeprefix(prefix)
    buckets[int(item) % 32][item] = list(dict.fromkeys([base_image, *images[item]]))
for bucket, data in buckets.items():
    (root / f"data/gallery/{bucket}.json").write_text(json.dumps(data, separators=(",", ":")))
