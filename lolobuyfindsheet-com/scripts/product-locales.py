"""Build static translations for public catalog names and product-page controls."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

products = json.loads(Path("src/data.json").read_text())["products"]
locales = re.findall(r"^\s*\['([^']+)'", Path("public/ui.js").read_text(), re.M)
controls = {
    "itemReference": "Weidian item",
    "previousPhoto": "Previous photo",
    "nextPhoto": "Next photo",
    "viewProductPhoto": "View product photo",
    "productThumbnails": "Product thumbnails",
    "photoDialog": "Enlarged photo",
    "closePhoto": "Close enlarged photo",
    "copyProductLink": "Copy product link",
    "linkCopied": "The Weidian link was copied.",
    "copyLinkFailure": "Copy the link from the Weidian listing below.",
    "itemPriceNote": "Reference price from FindSpreadsheet. Confirm the variant, availability and final total on LoloBuy.",
    "sourceListing": "Original FindSpreadsheet listing",
    "weidianListing": "Open Weidian listing",
    "optionFallback": "Check the available styles and sizes on LoloBuy.",
    "selectedOption": "Selected",
    "productColor": "Color",
    "productSize": "Size",
    "productStyle": "Style",
    "colorBlack": "Black",
    "colorWhite": "White",
    "colorGrey": "Gray",
    "colorBlue": "Blue",
    "colorRed": "Red",
    "colorGreen": "Green",
    "colorOrange": "Orange",
    "colorPink": "Pink",
    "colorSilver": "Silver",
    "colorBeige": "Beige",
    "colorBrown": "Brown",
    "colorPurple": "Purple",
    "colorYellow": "Yellow",
}
titles = list(dict.fromkeys(p["title"] for p in products))

def request_translation(locale, lines):
    query = urlencode({
        "client": "gtx", "sl": "en", "tl": locale, "dt": "t",
        "q": "\n".join(lines),
    })
    with urlopen("https://translate.googleapis.com/translate_a/single?" + query, timeout=24) as response:
        chunks = json.load(response)[0]
    translated = "".join(chunk[0] for chunk in chunks if chunk[0]).splitlines()
    if len(translated) != len(lines) or not all(text.strip() for text in translated):
        if len(lines) <= 1:
            raise ValueError("Translation boundary mismatch for " + locale)
        mid = len(lines) // 2
        return request_translation(locale, lines[:mid]) + request_translation(locale, lines[mid:])
    return [text.strip() for text in translated]

def language(locale):
    if locale == "en":
        return locale, {"labels": controls}
    source = titles + list(controls.values())
    target = "no" if locale == "no" else locale
    for attempt in range(2):
        try:
            translated = []
            for start in range(0, len(source), 70):
                translated.extend(request_translation(target, source[start:start + 70]))
            break
        except (OSError, ValueError):
            if attempt:
                raise
    translated_titles = dict(zip(titles, translated[:len(titles)]))
    print(locale, f"{len(translated_titles)} unique titles", flush=True)
    return locale, {
        "titles": {p["id"]: translated_titles[p["title"]] for p in products},
        "labels": dict(zip(controls, translated[len(titles):])),
    }

with ThreadPoolExecutor(max_workers=5) as executor:
    data = dict(executor.map(language, locales))

output = json.dumps(data, ensure_ascii=False, indent=2)
Path("public/product-locales.js").write_text("export const productLocales = " + output + ";\n")
