#!/usr/bin/env python3
"""Normalize inspected imagegen eating sheets; never redraw game artwork.

Requires Pillow. The six foreground components are found from actual alpha runs,
checked against inspected bounds, and sorted into the documented food/pose map.
Only alpha <= 8/255 haze is cleared. All retained RGB and alpha are preserved,
apart from nearest-neighbour normalization to the runtime 384 x 320 canvas.
"""
from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path
import re
from statistics import median

from PIL import Image, ImageChops, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/v44/eating"
SOURCES = OUT / "sources"
PROOFS = OUT / "proofs"
CANVAS = (384, 320)
BASELINE = 310
HAZE_MAX = 8
IDS = ("M01", "F01", "M02", "F02")
FOODS = ("burger", "fries", "cola")

# These are observed foreground bounds, not equal atlas cells. Locked after
# inspecting each generated sheet, so a future source change cannot silently
# split a head, hand, straw, or carton at a grid boundary.
INSPECTED = {
    "M01": [(47, 24, 419, 459), (560, 24, 957, 458),
            (46, 542, 441, 975), (560, 543, 957, 975),
            (47, 1066, 421, 1503), (561, 1070, 943, 1503)],
    "F01": [(46, 19, 400, 432), (585, 19, 942, 432),
            (46, 541, 415, 951), (585, 541, 951, 951),
            (46, 1068, 398, 1486), (585, 1068, 934, 1486)],
    "M02": [(41, 17, 423, 446), (576, 18, 962, 446),
            (40, 542, 442, 975), (575, 542, 963, 975),
            (41, 1079, 424, 1515), (575, 1080, 962, 1514)],
    "F02": [(81, 34, 435, 464), (585, 35, 947, 464),
            (76, 543, 446, 979), (581, 543, 957, 979),
            (76, 1059, 440, 1502), (579, 1058, 944, 1501)],
}


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def components(alpha: Image.Image) -> list[dict]:
    """Find 8-connected foreground by row runs, using only Pillow + stdlib."""
    width, height = alpha.size
    binary = alpha.point([0 if a <= HAZE_MAX else 255 for a in range(256)])
    raw = binary.tobytes()
    parents: list[int] = []
    runs: list[tuple[int, int, int, int]] = []

    def find(label: int) -> int:
        while parents[label] != label:
            parents[label] = parents[parents[label]]
            label = parents[label]
        return label

    def union(a: int, b: int) -> None:
        a, b = find(a), find(b)
        if a != b:
            parents[max(a, b)] = min(a, b)

    previous: list[tuple[int, int, int]] = []
    for y in range(height):
        row = raw[y * width:(y + 1) * width]
        current: list[tuple[int, int, int]] = []
        start_previous = 0
        for match in re.finditer(b"\xff+", row):
            x0, x1 = match.span()
            label = len(parents)
            parents.append(label)
            while start_previous < len(previous) and previous[start_previous][1] < x0:
                start_previous += 1
            for px0, px1, plabel in previous[start_previous:]:
                if px0 > x1:
                    break
                if px1 >= x0 and px0 <= x1:
                    union(label, plabel)
            current.append((x0, x1, label))
            runs.append((x0, x1, y, label))
        previous = current

    groups: dict[int, dict] = {}
    for x0, x1, y, label in runs:
        key = find(label)
        if key not in groups:
            groups[key] = {"bbox": [x0, y, x1, y + 1], "pixels": 0}
        item = groups[key]
        box = item["bbox"]
        box[0], box[1] = min(box[0], x0), min(box[1], y)
        box[2], box[3] = max(box[2], x1), max(box[3], y + 1)
        item["pixels"] += x1 - x0
    return list(groups.values())


def ordered_main_components(alpha: Image.Image) -> tuple[list[dict], list[dict]]:
    all_components = components(alpha)
    main = sorted((c for c in all_components if c["pixels"] > 500),
                  key=lambda c: (c["bbox"][1], c["bbox"][0]))
    assert len(main) == 6, f"Expected six isolated complete poses, found {len(main)}"
    ordered: list[dict] = []
    for row in range(3):
        ordered.extend(sorted(main[row * 2:row * 2 + 2], key=lambda c: c["bbox"][0]))
    return ordered, [c for c in all_components if c["pixels"] <= 500]


def alpha_stats(im: Image.Image) -> dict:
    alpha = im.getchannel("A")
    hist = alpha.histogram()
    total = im.width * im.height
    return {
        "mode": im.mode, "size": list(im.size), "alphaRange": list(alpha.getextrema()),
        "transparentPixels": hist[0], "nonzeroAlphaPixels": total - hist[0],
        "partiallyTransparentPixels": sum(hist[1:255]),
        "bbox": list(alpha.getbbox()) if alpha.getbbox() else None,
        "cornerAlpha": [alpha.getpixel(p) for p in [(0, 0), (im.width - 1, 0),
                         (0, im.height - 1), (im.width - 1, im.height - 1)]],
    }


def checker(size: tuple[int, int]) -> Image.Image:
    image = Image.new("RGBA", size, "#eee8de")
    draw = ImageDraw.Draw(image)
    step = 16
    for y in range(0, size[1], step):
        for x in range(0, size[0], step):
            if (x // step + y // step) % 2:
                draw.rectangle((x, y, x + step - 1, y + step - 1), fill="#d9d5cf")
    return image


def write_proofs() -> None:
    labels = ["Approved original", "Burger: hold", "Burger: bite",
              "Fries: hold", "Fries: eat", "Cola: hold", "Cola: sip"]
    names = {"M01": "Matthew", "F01": "Chloe", "M02": "Ethan", "F02": "Iris"}
    font_path = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    font = ImageFont.truetype(str(font_path), 18) if font_path.exists() else ImageFont.load_default()
    row_height, label_height = 358, 38
    combined = Image.new("RGB", (CANVAS[0] * 7, row_height * 4), "#f6f2e9")
    for row, cid in enumerate(IDS):
        contact = Image.new("RGB", (CANVAS[0] * 7, row_height), "#f6f2e9")
        draw = ImageDraw.Draw(contact)
        files = [SOURCES / f"{cid}-approved-class_idle.png"] + [
            OUT / f"{cid}-{food}-{frame}.png" for food in FOODS for frame in range(2)]
        for col, path in enumerate(files):
            tile = checker(CANVAS)
            tile.alpha_composite(Image.open(path).convert("RGBA"))
            contact.paste(tile.convert("RGB"), (col * CANVAS[0], label_height))
            draw.text((col * CANVAS[0] + 10, 9), f"{cid} {names[cid]} | {labels[col]}",
                      font=font, fill="#302b35")
        contact.save(PROOFS / f"{cid}-original-and-eating.png")
        combined.paste(contact, (0, row * row_height))
    combined.save(PROOFS / "eating-contact.png")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PROOFS.mkdir(exist_ok=True)
    manifest: list[dict] = []
    metadata = {"generator": "built-in imagegen", "canvas": list(CANVAS),
                "baseline": BASELINE, "alphaHazeMaxCleared": HAZE_MAX,
                "resampling": "nearest-neighbour", "characters": {}}
    for cid in IDS:
        source = SOURCES / f"{cid}-six-poses-generated.png"
        reference = SOURCES / f"{cid}-approved-class_idle.png"
        original = Image.open(reference).convert("RGBA")
        sheet = Image.open(source).convert("RGBA")
        assert sheet.size == (1024, 1536)
        detected, minor = ordered_main_components(sheet.getchannel("A"))
        observed = [tuple(c["bbox"]) for c in detected]
        assert observed == INSPECTED[cid], f"Inspect changed source bounds for {cid}: {observed}"
        clean = sheet.copy()
        clean.putalpha(sheet.getchannel("A").point([0 if a <= HAZE_MAX else a for a in range(256)]))
        coverage = Image.new("L", sheet.size, 0)
        coverage_draw = ImageDraw.Draw(coverage)
        for x0, y0, x1, y1 in observed:
            coverage_draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=255)
        visible = sheet.getchannel("A").point([0 if a <= HAZE_MAX else 255 for a in range(256)])
        outside = ImageChops.subtract(visible, coverage)
        assert outside.getbbox() is None, f"Visible foreground lies outside inspected crops: {cid}"
        ref_bbox = original.getchannel("A").getbbox()
        assert ref_bbox is not None
        reference_height = BASELINE + 1 - ref_bbox[1]
        scale = reference_height / median([b[3] - b[1] for b in observed])
        center_x = (ref_bbox[0] + ref_bbox[2]) / 2
        sheet_alpha = sheet.getchannel("A").histogram()
        character = {
            "reference": str(reference.relative_to(ROOT)), "referenceSha256": digest(reference),
            "source": str(source.relative_to(ROOT)), "sourceSha256": digest(source),
            "sourceStats": alpha_stats(sheet), "referenceStats": alpha_stats(original),
            "detectedMainComponents": detected, "minorComponentCount": len(minor),
            "hazePixelsCleared": sum(sheet_alpha[1:HAZE_MAX + 1]),
            "visiblePixelsOutsideInspectedCrops": 0,
            "uniformCharacterScale": scale, "referenceHeadTop": ref_bbox[1], "frames": [],
        }
        for i, bounds in enumerate(observed):
            food, frame = FOODS[i // 2], i % 2
            crop = clean.crop(bounds)
            size = (round(crop.width * scale), round(crop.height * scale))
            normalized = crop.resize(size, Image.Resampling.NEAREST)
            x, y = round(center_x - size[0] / 2), BASELINE + 1 - size[1]
            assert x >= 0 and y >= 0 and x + size[0] <= CANVAS[0]
            assert y + size[1] == BASELINE + 1
            canvas = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
            canvas.alpha_composite(normalized, (x, y))
            path = OUT / f"{cid}-{food}-{frame}.png"
            canvas.save(path)
            stats = alpha_stats(canvas)
            assert stats["size"] == [384, 320] and stats["cornerAlpha"] == [0, 0, 0, 0]
            assert stats["bbox"][3] == BASELINE + 1
            assert stats["alphaRange"][0] == 0 and stats["alphaRange"][1] > 250
            # Crop contains every visible pixel for this pose, including minor
            # components inside the inspected silhouette bounds (e.g. a glint).
            others = [b for j, b in enumerate(observed) if j != i]
            assert all(bounds[2] <= b[0] or bounds[0] >= b[2] or
                       bounds[3] <= b[1] or bounds[1] >= b[3] for b in others)
            entry = {
                "key": f"v44-{cid}-eat-{food}-{frame}",
                "url": f"/assets/v44/eating/{cid}-{food}-{frame}.png",
                "width": 384, "height": 320, "baseline": BASELINE,
                "sourceId": f"v44-gen-{cid}-eating-sheet", "characterId": cid,
                "food": food, "frame": frame, "pose": "hold" if frame == 0 else "consume",
                "sourceFile": f"/assets/v44/eating/sources/{source.name}",
                "sourceCrop": list(bounds), "sourceSha256": digest(source),
                "reference": f"/assets/characters/char-{cid}-class_idle.png",
                "uniformScale": scale, "contentPlacement": [x, y, *size],
                "transparent": True, "alphaHazeMaxCleared": HAZE_MAX,
                "status": "generated-and-normalized",
            }
            manifest.append(entry)
            character["frames"].append({"key": entry["key"], "file": path.name,
                                         "sourceCrop": list(bounds), "placement": [x, y, *size],
                                         "sha256": digest(path), "stats": stats})
        metadata["characters"][cid] = character
    assert len(manifest) == 24 and len({a["key"] for a in manifest}) == 24
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    (OUT / "normalization.json").write_text(json.dumps(metadata, indent=2) + "\n")
    write_proofs()
    print(f"Prepared {len(manifest)} RGBA sprites, all 384x320, baseline {BASELINE}.")
    for cid, c in metadata["characters"].items():
        print(cid, "scale", round(c["uniformCharacterScale"], 6),
              "final alpha bounds", [f["stats"]["bbox"] for f in c["frames"]])


if __name__ == "__main__":
    main()
