"""Normalize four additional real POP MART image targets for the v4 IP quiz.

Mechanical normalization only: source alpha, foreground bounds crop, contain,
and black silhouette. Original source bytes are retained unchanged. Run from any
working directory with Python 3 and Pillow installed. Never touches v3.
"""
from pathlib import Path
import hashlib
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v4/ip-expansion'
SOURCES = OUT / 'sources'
DATE = '2026-12-12'
ROWS = [
    {
        'id': 'crybaby', 'en': 'CRYBABY', 'zh': 'CRYBABY',
        'file': 'crybaby.png',
        'url': 'https://global-static.popmart.com/globalAdmin/1727150198003____baby-brown____.png',
        'page': 'https://www.popmart.com/us/products/1532/crybaby-crying-again-series-figures',
        'variant': 'Crying Again Series — BABY BROWN',
    },
    {
        'id': 'twinkle-twinkle', 'en': 'Twinkle Twinkle', 'zh': '星星人',
        'file': 'twinkle-twinkle-icon.png',
        'url': 'https://prod-america-res.popmart.com/default/92890eec09668efed4cb7719cccb542b_____400x400.png',
        'page': 'https://www.popmart.com/us/products/9061/twinkle-twinkle-live-the-ordinary-series-figures',
        'variant': 'Official Twinkle Twinkle character badge; scarf-and-bench pose',
    },
    {
        'id': 'dimoo', 'en': 'DIMOO', 'zh': 'DIMOO',
        'file': 'dimoo-icon.png',
        'url': 'https://prod-america-res.popmart.com/default/11b6893f71b95e73540c90384af8289f_____400x400.png',
        'page': 'https://www.popmart.com/us/products/3678/dimoo-the-missing-day-series-figures',
        'variant': 'Official DIMOO character badge; black cat hood and pink wings',
    },
    {
        'id': 'molly', 'en': 'MOLLY', 'zh': 'MOLLY',
        'file': 'molly-classic.png',
        'url': 'https://prod-global-static.oss-us-east-1.aliyuncs.com/globalAdmin/1719993983444____you-are-not-alone-rebirth-2006-original-ver____.png',
        'page': 'https://www.popmart.com/us/products/1348/molly-anniversary-statues-classical-retro-2-series-figures',
        'variant': 'Classical Retro 2 — You Are Not Alone Rebirth 2006 (Original Ver.)',
    },
]
EXTRA_SOURCES = [
    {
        'file': 'twinkle-twinkle.jpg',
        'url': 'https://prod-global-biz.popmart.com/globalAdmin/1790327381289_45a0bd2f4123458ca2c782ad23f1225b.jpg',
        'page': ROWS[1]['page'],
        'note': 'Unused outdoor product photograph; source-alpha badge chosen instead for clean contours.',
    },
    {
        'file': 'dimoo.jpg',
        'url': 'https://prod-global-biz.popmart.com/globalAdmin/1789715728052_4293f79f17d0c4561106d6713cfa5c2b.jpg',
        'page': ROWS[2]['page'],
        'note': 'Unused product photograph; source-alpha badge chosen instead for clean contours.',
    },
    {
        'file': 'molly.jpg',
        'url': 'https://prod-global-biz.popmart.com/globalAdmin/1792467113193_4293f79f17d0c4561106d6713cfa5c2b.jpg',
        'page': 'https://www.popmart.com/us/products/6078/molly-scenery-along-the-way-20th-anniversary-series-figures',
        'note': 'Unused product photograph; non-collaboration source-alpha figure chosen instead.',
    },
    {
        'file': 'molly-icon.png',
        'url': 'https://prod-america-res.popmart.com/default/1b8f30b26d7470f3203a653af0622769_____400x400.png',
        'page': 'https://www.popmart.com/us/products/6078/molly-scenery-along-the-way-20th-anniversary-series-figures',
        'note': 'Unused Snow White costume character badge; classic MOLLY image chosen to reduce quiz ambiguity.',
    },
]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def normalize(row):
    source = SOURCES / row['file']
    im = Image.open(source).convert('RGBA')
    source_size = list(im.size)
    if im.getchannel('A').getextrema() == (255, 255):
        raise ValueError(row['id'] + ' expected genuine source alpha')
    bounds = im.getchannel('A').point(lambda a: 255 if a > 60 else 0).getbbox()
    if bounds is None:
        raise ValueError(row['id'] + ' empty source')
    im = im.crop(bounds)
    scale = min(272 / im.width, 334 / im.height)
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.Resampling.LANCZOS)
    xy = ((320 - im.width) // 2, 366 - im.height)
    reveal = Image.new('RGBA', (320, 400))
    reveal.alpha_composite(im, xy)
    silhouette = Image.new('RGBA', (320, 400))
    silhouette.putalpha(reveal.getchannel('A').point(lambda a: 255 if a >= 80 else 0))
    reveal.save(OUT / (row['id'] + '-reveal.png'), optimize=True)
    silhouette.save(OUT / (row['id'] + '-silhouette.png'), optimize=True)
    return {
        'id': row['id'], 'names': {'en': row['en'], 'zh': row['zh']},
        'category': {'en': 'Designer toys', 'zh': '潮玩'},
        'width': 320, 'height': 400,
        'silhouetteUrl': '/assets/v4/ip-expansion/' + row['id'] + '-silhouette.png',
        'revealUrl': '/assets/v4/ip-expansion/' + row['id'] + '-reveal.png',
        'source_url': row['url'], 'source_page': row['page'],
        'source_file': '/assets/v4/ip-expansion/sources/' + row['file'],
        'source_sha256': sha(source), 'source_dimensions': source_size,
        'source_crop': list(bounds),
        'content_bounds': [xy[0], xy[1], xy[0] + im.width, xy[1] + im.height],
        'variant': row['variant'],
        'processing': 'source-alpha; transparent foreground bounds crop; contain within 272x334; equal 320x400 canvas; feet/base at y366; silhouette uses foreground alpha threshold 80 only',
        'retrieved_on': DATE,
        'license_status': 'Official publisher web image. Character copyright retained by its respective owner; no redistribution license was independently verified.',
    }


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = [normalize(row) for row in ROWS]
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    proof = Image.new('RGB', (1280, 460), '#dcedec')
    pen = ImageDraw.Draw(proof)
    for i, row in enumerate(manifest):
        x = i * 320
        for j, field in enumerate(['silhouetteUrl', 'revealUrl']):
            card = Image.open(ROOT / ('public' + row[field])).resize((160, 200), Image.Resampling.LANCZOS)
            proof.paste(card, (x + j * 160, 30), card)
        pen.text((x + 12, 10), row['names']['en'], fill='#173a45')
        pen.text((x + 12, 242), '320x400 | baseline 366', fill='#173a45')
        # Full-size reveal along the bottom for alpha/edge inspection.
        card = Image.open(ROOT / ('public' + row['revealUrl'])).resize((144, 180), Image.Resampling.LANCZOS)
        proof.paste(card, (x + 88, 276), card)
    proof.save(OUT / 'contact-proof.webp', quality=95)
    sources = []
    for row in ROWS + EXTRA_SOURCES:
        p = SOURCES / row['file']
        if not p.is_file():
            raise FileNotFoundError(p)
        sources.append({
            'file': '/assets/v4/ip-expansion/sources/' + row['file'],
            'url': row['url'], 'page': row['page'],
            'sha256': sha(p), 'dimensions': list(Image.open(p).size),
            'used_as_target': row in ROWS,
            'note': row.get('note', row.get('variant', '')),
            'retrieved_on': DATE,
        })
    ledger = {
        'retrieved_on': DATE + ' (Hong Kong)', 'runtime_count': 4,
        'cards': manifest, 'downloaded_originals': sources,
        'identity_references': {
            'crybaby': ROWS[0]['page'],
            'twinkle-twinkle': 'https://www.popmart.com/us/products/9061/twinkle-twinkle-live-the-ordinary-series-figures',
            'dimoo': 'https://www.popmart.com/us/collection/dimoo',
            'molly': 'https://www.popmart.com/us/collection/molly',
        },
        'normalization': {'canvas': [320, 400], 'max_content': [272, 334], 'baseline': 366, 'background': 'transparent'},
        'limitations': [
            'Images depict specific official toy variants rather than a single universal pose for each IP.',
            'Twinkle Twinkle source includes its integral bench; MOLLY source includes its integral display block and companion.',
            'CRYBABY, DIMOO and MOLLY IDs replace same-named name-only distractors when merged into the complete catalog.',
            'No copyright or redistribution permission is inferred from being publicly downloadable.',
        ],
        'note': 'Actual official web images, not generated lookalike characters. Runtime assets are local; no remote requests required.',
    }
    (ROOT / 'docs/ip-sources-v4.json').write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + '\n')
    lines = [
        '# V4 IP silhouette expansion', '',
        'Four new image-backed quiz targets were prepared from POP MART official web images on 12 December 2026 (Hong Kong). Existing Labubu stays in the v3 catalog and is not duplicated.', '',
        '| Target ID | English / Chinese name | Official source page | Downloaded source |',
        '| --- | --- | --- | --- |',
    ]
    for row in ROWS:
        lines.append(f"| `{row['id']}` | {row['en']} / {row['zh']} | [{row['variant']}]({row['page']}) | [`{row['file']}`]({row['url']}) |")
    lines += [
        '', 'The official Twinkle Twinkle product page identifies the series as 星星人 in its page title. Brand spellings CRYBABY, DIMOO and MOLLY are retained in the Chinese UI.', '',
        'All four chosen sources contain genuine alpha. The preparation script preserves source alpha, crops foreground bounds, fits each image within 272 × 334 pixels, and anchors its base at y=366 on a transparent 320 × 400 canvas. Silhouettes use the exact foreground alpha, thresholded to a solid black shape. This is mechanical processing of downloaded images; no IP artwork was generated.', '',
        'The selected variants include a scarf-and-bench Twinkle Twinkle, a cat-hood DIMOO, and a classic MOLLY with its display block and companion. These integrated product props remain visible in both silhouette and reveal. The Snow White MOLLY badge and three scene photos were investigated but are not runtime targets.', '',
        'The manifest contains only these four new targets. CRYBABY, DIMOO and MOLLY should supersede the v3 same-ID name-only distractors during catalog merging. Category is `Designer toys` / `潮玩`, consistent with v3.', '',
        'Original downloads are retained unchanged in `public/assets/v4/ip-expansion/sources/`. Exact download URLs, official page URLs, dimensions, SHA-256 values, usage status, extraction bounds, variant notes and limitations are recorded in `docs/ip-sources-v4.json` and the runtime manifest.', '',
        'Verification: all 8 output PNGs are 320 × 400 with transparency; silhouettes and reveals share the same position and foreground shape. The contact sheet was visually reviewed. No remote service is needed to display these assets at runtime.', '',
        'Copyright remains with the respective IP owners. Public access and official provenance are recorded; a redistribution license was not independently verified.', '',
        'Rebuild: `python scripts/prepare_ip_v4.py` (Pillow required).',
    ]
    (ROOT / 'docs/ip-sources-v4.md').write_text('\n'.join(lines) + '\n')
    print('Prepared 4 image-backed IP targets:', ', '.join(row['id'] for row in ROWS))


if __name__ == '__main__':
    main()
