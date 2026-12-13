#!/usr/bin/env python3
"""Normalize the six V4.8 hero/celebrity quiz cards from retained source alpha.

Normal runs are offline and deterministic. Pass --download to refresh originals.
No subject is procedurally drawn; every foreground originates in a cited image.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path
import urllib.request

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/v48/ip-heroes"
DOCS = ROOT / "docs"
BASE_URL = "/assets/v48/ip-heroes"
SIZE = (320, 400)
CONTAIN = (272, 334)
BASELINE = 366
ALPHA_THRESHOLD = 80
RETRIEVED = "2026-12-12"

SOURCES = [
    {
        "id": "iron-man", "names": {"en": "Iron Man", "zh": "钢铁侠"},
        "category": {"en": "Marvel", "zh": "漫威"},
        "url": "https://pngimg.com/uploads/ironman/ironman_PNG90.png",
        "page": "https://pngimg.com/images/marvel/ironman",
        "variant": "Red-and-gold armored full-body standing pose; helmet on.",
    },
    {
        "id": "captain-america", "names": {"en": "Captain America", "zh": "美国队长"},
        "category": {"en": "Marvel", "zh": "漫威"},
        "url": "https://pngimg.com/uploads/captain_america/captain_america_PNG93.png",
        "page": "https://pngimg.com/images/marvel/captain_america",
        "variant": "Full-body action pose with recognizable circular shield.",
    },
    {
        "id": "thor", "names": {"en": "Thor", "zh": "雷神"},
        "category": {"en": "Marvel", "zh": "漫威"},
        "url": "https://freepngimg.com/download/thor/6-2-thor-png-image.png",
        "page": "https://freepngimg.com/png/17888-thor-png-image",
        "variant": "Full-body long-haired Thor, red cape and Mjolnir.",
    },
    {
        "id": "hulk", "names": {"en": "Hulk", "zh": "浩克"},
        "category": {"en": "Marvel", "zh": "漫威"},
        "url": "https://pngimg.com/uploads/hulk/hulk_PNG118.png",
        "page": "https://pngimg.com/images/marvel/hulk",
        "variant": "Full-body green Hulk in purple trousers; crouched action pose.",
    },
    {
        "id": "doctor-strange", "names": {"en": "Doctor Strange", "zh": "奇异博士"},
        "category": {"en": "Marvel", "zh": "漫威"},
        "url": "https://freepngimg.com/download/doctor_strange/21897-4-doctor-strange-image.png",
        "page": "https://freepngimg.com/png/21897-doctor-strange-image",
        "variant": "Full-body blue costume with red levitation cloak and spell gesture.",
    },
    {
        "id": "donald-trump", "names": {"en": "Donald Trump", "zh": "特朗普"},
        "category": {"en": "Famous faces", "zh": "名人"},
        "url": "https://pngimg.com/uploads/donald_trump/donald_trump_PNG79.png",
        "page": "https://pngimg.com/images/persons/donald_trump",
        "variant": "Neutral cartoon portrait; blond comb-over, raised hands, dark suit, visible red tie.",
    },
]


def download_sources() -> None:
    for row in SOURCES:
        target = OUT / "sources" / f"{row['id']}.png"
        request = urllib.request.Request(row["url"], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=45) as response:
            target.write_bytes(response.read())


def tie_mask(source: Image.Image) -> tuple[Image.Image, dict]:
    # This polygon encloses the actual necktie only, in the retained 600x432
    # portrait. Hue gating excludes the white shirt, suit, skin and fingers.
    polygon = [(261, 305), (282, 298), (312, 303), (313, 322),
               (300, 336), (328, 432), (279, 432), (280, 337)]
    assert source.size == (600, 432), "Review the semantic tie polygon after changing the source."
    region = Image.new("L", source.size, 0)
    ImageDraw.Draw(region).polygon(polygon, fill=255)
    mask = Image.new("L", source.size, 0)
    pixels = source.load()
    active = region.load()
    dest = mask.load()
    for y in range(298, source.height):
        for x in range(261, 329):
            r, g, b, a = pixels[x, y]
            if active[x, y] and a > ALPHA_THRESHOLD and r > 110 and r > g * 1.45 and r > b * 1.15:
                dest[x, y] = 255
    # Fill tiny gradient holes but keep the mask strictly inside the semantic
    # tie polygon and original foreground. This never selects a red background.
    mask = mask.filter(ImageFilter.MaxFilter(3))
    from PIL import ImageChops
    mask = ImageChops.multiply(mask, region)
    mask = ImageChops.multiply(mask, source.getchannel("A"))
    return mask, {
        "mode": "semantic-necktie-polygon-plus-red-hue",
        "source_polygon": [list(p) for p in polygon],
        "hue_test": "r>110, r>g*1.45, r>b*1.15, alpha>80",
        "output_file": f"{BASE_URL}/donald-trump-tie-mask.png",
    }


def normalize(row: dict) -> dict:
    path = OUT / "sources" / f"{row['id']}.png"
    source = Image.open(path).convert("RGBA")
    alpha = source.getchannel("A")
    assert alpha.getextrema() == (0, 255), f"{row['id']}: missing original subject alpha"
    bounds = alpha.point(lambda a: 255 if a > 60 else 0).getbbox()
    assert bounds
    foreground = source.crop(bounds)
    scale = min(CONTAIN[0] / foreground.width, CONTAIN[1] / foreground.height)
    dimensions = (round(foreground.width * scale), round(foreground.height * scale))
    foreground = foreground.resize(dimensions, Image.Resampling.LANCZOS)
    xy = ((SIZE[0] - dimensions[0]) // 2, BASELINE - dimensions[1])
    reveal = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    reveal.alpha_composite(foreground, xy)
    # Discard hidden RGB outside alpha so viewers cannot expose source bleed.
    clean = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    clean.alpha_composite(reveal)
    reveal = clean
    silhouette = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    silhouette.putalpha(reveal.getchannel("A"))
    extra = {}
    if row["id"] == "donald-trump":
        original_tie, metadata = tie_mask(source)
        cropped_tie = original_tie.crop(bounds).resize(dimensions, Image.Resampling.LANCZOS)
        framed_tie = Image.new("L", SIZE, 0)
        framed_tie.paste(cropped_tie, xy)
        framed_tie = framed_tie.point(lambda a: 255 if a >= 100 else 0)
        # Saturated, consistent red makes this deliberate clue legible at card
        # size while the rest of the subject stays entirely black.
        red = Image.new("RGBA", SIZE, (239, 45, 65, 255))
        silhouette.paste(red, (0, 0), framed_tie)
        framed_tie.save(OUT / "donald-trump-tie-mask.png")
        extra["selective_color"] = metadata
        assert sum(framed_tie.histogram()[1:]) > 700
    # The hint must retain exactly the same anti-aliased silhouette boundary.
    silhouette.putalpha(reveal.getchannel("A"))
    reveal.save(OUT / f"{row['id']}-reveal.png", optimize=True)
    silhouette.save(OUT / f"{row['id']}-silhouette.png", optimize=True)
    return {
        "id": row["id"], "names": row["names"], "category": row["category"],
        "width": SIZE[0], "height": SIZE[1],
        "silhouetteUrl": f"{BASE_URL}/{row['id']}-silhouette.png",
        "revealUrl": f"{BASE_URL}/{row['id']}-reveal.png",
        "source_url": row["url"], "source_page": row["page"],
        "source_file": f"{BASE_URL}/sources/{row['id']}.png",
        "source_sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "source_dimensions": list(source.size), "source_crop": list(bounds),
        "content_bounds": [xy[0], xy[1], xy[0] + dimensions[0], xy[1] + dimensions[1]],
        "normalization": {"canvas": list(SIZE), "contain": list(CONTAIN), "baseline_y": BASELINE,
                          "scale": scale, "alpha_crop_threshold": 60,
                          "silhouette_alpha": "exact-reveal-alpha", "resampling": "LANCZOS"},
        "variant": row["variant"], "source_kind": "public-web-image",
        "generated": False, "retrieved_on": RETRIEVED,
        "license_status": "Public image host; character/image rights remain with their owners. No redistribution license independently verified.",
        "processing": "Original foreground alpha retained; crop alpha bounds; contain within 272x334; transparent 320x400; ground at y366; black silhouette (Trump tie selectively red).",
        **extra,
    }


def contact_proof(rows: list[dict]) -> None:
    proof = Image.new("RGB", (960, 864), "#e3f0f1")
    draw = ImageDraw.Draw(proof)
    for i, row in enumerate(rows):
        x, y = (i % 3) * 320, (i // 3) * 432
        # Each source gets the same card framing; show silhouette and reveal
        # beside each other at half size without baking UI into runtime assets.
        draw.rounded_rectangle((x + 8, y + 8, x + 312, y + 408), 16, fill="#fffdf0", outline="#678b91", width=2)
        for j, variant in enumerate(("silhouette", "reveal")):
            im = Image.open(OUT / f"{row['id']}-{variant}.png").convert("RGBA")
            im = im.resize((152, 190), Image.Resampling.LANCZOS)
            proof.paste(im, (x + 8 + j * 152, y + 105), im)
        draw.text((x + 20, y + 28), row["names"]["en"], fill="#173b50")
        draw.text((x + 20, y + 345), "320 x 400 / real subject alpha", fill="#40696e")
        draw.text((x + 20, y + 369), "RED TIE CLUE" if row["id"] == "donald-trump" else row["category"]["en"], fill="#b72742" if row["id"] == "donald-trump" else "#40696e")
    proof.save(OUT / "contact-proof.webp", quality=92)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    (OUT / "sources").mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(exist_ok=True)
    if args.download:
        download_sources()
    rows = [normalize(row) for row in SOURCES]
    serialized = json.dumps(rows, indent=2, ensure_ascii=False) + "\n"
    (OUT / "manifest.json").write_text(serialized)
    (DOCS / "ip-heroes-v48.json").write_text(serialized)
    with (DOCS / "ip-heroes-v48.csv").open("w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=["id", "name_en", "name_zh", "category", "silhouette", "reveal", "source", "source_page", "sha256", "crop", "generated"])
        writer.writeheader()
        for row in rows:
            writer.writerow({"id": row["id"], "name_en": row["names"]["en"], "name_zh": row["names"]["zh"], "category": row["category"]["en"], "silhouette": row["silhouetteUrl"], "reveal": row["revealUrl"], "source": row["source_url"], "source_page": row["source_page"], "sha256": row["source_sha256"], "crop": json.dumps(row["source_crop"]), "generated": False})
    (OUT / "sources/provenance.json").write_text(json.dumps([{"id": row["id"], "url": row["source_url"], "page": row["source_page"], "file": row["source_file"], "sha256": row["source_sha256"], "retrieved_on": row["retrieved_on"]} for row in rows], indent=2) + "\n")
    contact_proof(rows)
    print(f"Prepared {len(rows)} cards: {OUT / 'manifest.json'}")


if __name__ == "__main__":
    main()
