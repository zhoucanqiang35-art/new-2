"""Index the cover, detail, variant and QC images used in the preview."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

public = Path("public")
products = json.loads(Path("src/data.json").read_text())["products"]
variants = json.loads(Path("src/variants.json").read_text())
size = 12
index_path = public / "product-image-index.json"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--resume", action="store_true", help="Only retry missing image signatures")
args = parser.parse_args()

def product_images(product):
    item_id = product["id"]
    yield product["cover"], "cover"
    for url in product["photos"]:
        yield url, "detail"
    for url in product["qc"]["photos"]:
        yield url, "qc"
    for group in variants.get(item_id, []):
        for entry in group["entries"]:
            if entry.get("photo"):
                yield entry["photo"], "variant"

images = {}
for product in products:
    item_id = product["id"]
    for url, kind in product_images(product):
        images.setdefault((item_id, url), kind)

def signature(url):
    location = urlsplit(url)
    if location.scheme == "https" and location.hostname in ("findspreadsheet.com", "si.geilicdn.com"):
        request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(request, timeout=7) as response:
            image_source = BytesIO(response.read(12 * 1024 * 1024))
    elif not location.netloc and not location.scheme and location.path.startswith("/"):
        image_source = public / location.path.lstrip("/")
    else:
        return None

    with Image.open(image_source) as photo:
        # Match the browser's compositing treatment for transparent images.
        photo = ImageOps.exif_transpose(photo).convert("RGBA")
        background = Image.new("RGBA", photo.size, "white")
        background.alpha_composite(photo)
        reduced = background.convert("RGB").resize((size, size), Image.Resampling.BOX)
        return base64.b64encode(reduced.tobytes()).decode("ascii")

def try_signature(url):
    for _ in range(2):
        try:
            return signature(url)
        except (OSError, ValueError, Image.DecompressionBombError):
            continue
    return None

signatures = {}
if args.resume and index_path.is_file():
    previous = json.loads(index_path.read_text())
    if previous.get("size") == size:
        signatures.update({url: encoded for _, url, _, encoded in previous.get("items", [])})

sources = [url for url in dict.fromkeys(url for _, url in images) if url not in signatures]
with ThreadPoolExecutor(max_workers=24) as executor:
    signatures.update(zip(sources, executor.map(try_signature, sources)))

entries = [
    [item_id, url, kind, signatures[url]]
    for (item_id, url), kind in images.items() if signatures[url]
]
index_path.write_text(json.dumps({
    "size": size, "total": len(images), "items": entries,
}, separators=(",", ":")))
print(f"Indexed {len(entries)}/{len(images)} image references from {len(products)} products")
