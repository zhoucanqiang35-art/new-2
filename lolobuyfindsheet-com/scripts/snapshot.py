"""Build the preview fixture exclusively from publicly listed FindSpreadsheet products."""
import concurrent.futures
import html
import json
import re
import urllib.request
from pathlib import Path
from findspreadsheet_prices import display_rate, listing_price
from urllib.parse import urljoin

ORIGIN = "https://findspreadsheet.com"
GROUPS = {
    "shoes": "/shoes/", "hoodies": "/hoodies-sweaters/", "t-shirts": "/t-shirts/",
    "jackets": "/jackets/", "pants": "/pants-shorts/", "bags": "/accessories/",
    "jerseys": "/jersey/", "electronics": "/electronics/",
}

def request(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=12) as res:
        return res.read()

def page(path):
    return request(urljoin(ORIGIN, path)).decode()

def get(pattern, source):
    match = re.search(pattern, source, re.S)
    return html.unescape(match.group(1).strip()) if match else ""

def parallel(fn, items, count=8):
    with concurrent.futures.ThreadPoolExecutor(max_workers=count) as pool:
        return list(pool.map(fn, items))

def cards(group):
    category, route = group
    output = []
    for card in re.split(r'<div class="product-card glass-card"', page(route))[1:]:
        item = get(r'data-cart-weidian="(\d+)"', card)
        name = get(r'data-cart-title="([^"]+)"', card)
        price = get(r'data-cart-price="([\d.]+)"', card)
        cover = get(r'data-cart-image="([^"]+)"', card)
        path = get(r'href="([^"]+)" class="product-image"', card)
        if all((item, name, price, cover, path)):
            output.append(dict(id=item, title=name, list_price=float(price), category=category, source=urljoin(ORIGIN,path),
                cover=urljoin(ORIGIN,cover), views=int(get(r'data-fs-view-aid="\d+">(\d+)',card) or 0),
                date=int(get(r'data-date="(\d+)"',card) or 0)))
        if len(output) == 13:
            break
    return output

def download(url, filename):
    try:
        data = request(url)
        if len(data) < 64 or data.lstrip().startswith((b"<!", b"<html")):
            return False
        Path(filename).write_bytes(data)
        return True
    except Exception:
        return False

def details(product, rate, raw=None, localize_cover=True):
    if raw is None:
        raw = page(product["source"])
    gallery = raw.partition('<div class="product-gallery">')[2].split('<!-- Right side product info -->')[0]
    photos = list(dict.fromkeys(urljoin(ORIGIN, html.unescape(url)) for url in re.findall(r'data-src="([^"]+)"',gallery)))
    product["photos"] = (photos or [product["cover"]])[:14]
    product.pop("list_price")
    product.update(listing_price(raw, product["id"], rate))
    if localize_cover:
        save_cover(product)
    return product

def save_cover(product):
    filename = "products/" + product["id"] + ".jpg"
    if download(product["cover"], "public/" + filename):
        product["cover"] = "/" + filename
        product["photos"][0] = product["cover"]

def agents():
    raw = page("/accessories/orb-graphic-crew-socks-9018.html")
    output = []
    for entry in re.findall(r'<a\s+[^>]*class="platform-option"[^>]*>.*?</a>',raw,re.S):
        link = get(r'href="(https:[^"]+)"', entry)
        image = get(r'data-src="([^"]+)"', entry)
        name = get(r'<span>([^<]+)</span>', entry).removesuffix("Link").strip()
        if not all((link, image, name)) or name.casefold() in {"lolobuy", "panglobalbuy"} or "7869696051" not in link:
            continue
        local = "agents/" + image.rsplit("/", 1)[1]
        logo = "/" + local if download(urljoin(ORIGIN,image), "public/" + local) else urljoin(ORIGIN,image)
        output.append(dict(name=name, logo=logo, url=link.replace("7869696051", "{id}")))
    return output

def qc(item):
    Path("public/qc").mkdir(exist_ok=True)
    try:
        data = json.loads(request(ORIGIN + "/qcradar-qc.php?item=" + item))
        photos = [photo["display"] for photo in data.get("images", []) if photo.get("display", "").startswith("https://") and not photo.get("isVideo")]
        local_photos = []
        for i, photo in enumerate(photos[:15]):
            filename = f"qc/{item}-{i + 1}.webp"
            if download(photo, "public/" + filename):
                local_photos.append("/" + filename)
        status = data.get("status", "unavailable")
        if photos and not local_photos:
            status = "unavailable"
        return item, dict(status=status, photos=local_photos)
    except Exception:
        return item, dict(status="unavailable", photos=[])

if __name__ == "__main__":
    product_map = {}
    for group in parallel(cards, GROUPS.items()):
        for entry in group:
            product_map.setdefault(entry['id'], entry)
    rate = display_rate()
    products = parallel(lambda item: details(item, rate), product_map.values())
    # Store public QC snapshots as local assets because source URLs can expire.
    records = dict(parallel(qc, product_map.keys(), 5))
    for product in products:
        product["qc"] = records[product["id"]]
    result = dict(products=products, agents=agents(), cnyPerUsd=float(rate))
    assert len(products) >= 64 and len(result["agents"]) >= 15
    Path("src/data.json").write_text(json.dumps(result, ensure_ascii=False))
    print(len(products), "products,", len(result["agents"]), "agent logos,", sum(bool(p["qc"]["photos"]) for p in products), "products with QC")
