#!/usr/bin/env python3
"""Reproduce V4.5 loading assets from inspected built-in imagegen sources.

This script only crops, clears near-invisible alpha haze, scales with nearest
neighbour, and positions complete generated poses. It does not draw game art.
"""
from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path
import re

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/v45/loading"
SOURCES = OUT / "sources"
PROOFS = OUT / "proofs"
CANVAS = (384, 384)
BASELINE = 365
HAZE_MAX = 8
IDS = ("M01", "F01", "M02", "F02")
POSES = ("hold-book", "lower-book-into-open-bag", "close-bag")
BAGS = {"M01": "navy backpack", "F01": "burgundy shoulder bag",
        "M02": "dark-gray crossbody bag", "F02": "yellow backpack"}

# Actual observed alpha bounds, locked after inspecting complete source sheets.
# M02's final crop includes an 87-pixel detached bottom-edge fragment of the
# generated tabletop at y=1533..1534. No visible source foreground is omitted.
INSPECTED = {
    "M01": [(212, 16, 807, 526), (212, 544, 807, 1008), (212, 1021, 807, 1521)],
    "F01": [(240, 12, 782, 503), (240, 526, 783, 990), (241, 1017, 783, 1509)],
    "M02": [(218, 12, 806, 514), (218, 524, 806, 1011), (218, 1026, 806, 1535)],
    "F02": [(209, 23, 815, 512), (209, 529, 815, 1013), (209, 1035, 816, 1527)],
}


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def alpha_stats(im: Image.Image) -> dict:
    a = im.getchannel("A")
    hist = a.histogram()
    return {"mode": im.mode, "size": list(im.size), "alphaRange": list(a.getextrema()),
            "bbox": list(a.getbbox()) if a.getbbox() else None,
            "transparentPixels": hist[0], "nonzeroAlphaPixels": im.width * im.height - hist[0],
            "partiallyTransparentPixels": sum(hist[1:255]),
            "cornerAlpha": [a.getpixel(p) for p in ((0, 0), (im.width - 1, 0),
                             (0, im.height - 1), (im.width - 1, im.height - 1))]}


def components(alpha: Image.Image) -> list[dict]:
    """Find actual 8-connected alpha components using row runs, not atlas cells."""
    width, height = alpha.size
    raw = alpha.point([0 if a <= HAZE_MAX else 255 for a in range(256)]).tobytes()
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
    return sorted(groups.values(), key=lambda c: (c["bbox"][1], c["bbox"][0]))


def checker(size: tuple[int, int]) -> Image.Image:
    tile = Image.new("RGBA", size, "#eee8de")
    d = ImageDraw.Draw(tile)
    for y in range(0, size[1], 16):
        for x in range(0, size[0], 16):
            if (x // 16 + y // 16) % 2:
                d.rectangle((x, y, x + 15, y + 15), fill="#d9d5cf")
    return tile


def write_proofs() -> None:
    font_path = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    font = ImageFont.truetype(str(font_path), 17) if font_path.exists() else ImageFont.load_default()
    labels = ("Approved seated", "Approved full outfit", "0: Hold book", "1: Put book inside", "2: Close bag")
    row_height, label_height = 420, 36
    contact = Image.new("RGB", (384 * 5, row_height * 4), "#f6f2e9")
    for row, cid in enumerate(IDS):
        strip = Image.new("RGB", (384 * 5, row_height), "#f6f2e9")
        draw = ImageDraw.Draw(strip)
        for col, path in enumerate([SOURCES / f"{cid}-approved-class_idle.png",
                                    SOURCES / f"{cid}-approved-front.png"] +
                                   [OUT / f"{cid}-pack-{i}.png" for i in range(3)]):
            im = Image.open(path).convert("RGBA")
            tile = checker(CANVAS)
            if col < 2:
                bbox = im.getchannel("A").getbbox()
                im = im.crop(bbox)
                if col == 1:
                    scale = 340 / im.height
                    im = im.resize((round(im.width * scale), 340), Image.Resampling.NEAREST)
                tile.alpha_composite(im, ((384 - im.width) // 2, BASELINE + 1 - im.height))
            else:
                tile.alpha_composite(im)
            strip.paste(tile.convert("RGB"), (col * 384, label_height))
            draw.text((col * 384 + 10, 9), f"{cid} | {labels[col]}", font=font, fill="#302b35")
        strip.save(PROOFS / f"{cid}-original-and-packing.png", optimize=True)
        contact.paste(strip, (0, row * row_height))
    contact.save(PROOFS / "packing-contact.png", optimize=True)
    # Review-only animated WebP, four characters side by side. Not preloaded.
    animated = []
    for frame in range(3):
        display = Image.new("RGBA", (384 * 4, 420), "#e9f6f4")
        draw = ImageDraw.Draw(display)
        for col, cid in enumerate(IDS):
            display.alpha_composite(Image.open(OUT / f"{cid}-pack-{frame}.png").convert("RGBA"),
                                    (384 * col, 36))
            draw.text((384 * col + 12, 10), f"{cid} | {POSES[frame]}", font=font, fill="#24454d")
        animated.append(display.convert("RGB"))
    animated[0].save(PROOFS / "packing-animation.webp", save_all=True,
                     append_images=animated[1:], duration=[480, 480, 780],
                     loop=0, quality=90, method=6)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PROOFS.mkdir(exist_ok=True)
    manifest: list[dict] = []
    metadata = {"generator": "built-in imagegen", "canvas": list(CANVAS),
                "baseline": BASELINE, "alphaHazeMaxCleared": HAZE_MAX,
                "resampling": "nearest-neighbour", "characters": {}}
    cover_source = SOURCES / "cover-generated.png"
    cover = Image.open(cover_source).convert("RGB")
    ImageOps.fit(cover, (1280, 720), Image.Resampling.NEAREST).save(
        OUT / "cover.webp", quality=92, method=6)
    metadata["cover"] = {"source": str(cover_source.relative_to(ROOT)),
                         "sourceSha256": digest(cover_source), "sourceSize": list(cover.size),
                         "size": [1280, 720], "method": "center fit, nearest-neighbour, WebP quality 92",
                         "sha256": digest(OUT / "cover.webp")}
    metadata["cover"]["references"] = {}
    for scene in ("B07", "B13"):
        original = ROOT / f"public/assets/backgrounds/bg-{scene}.webp"
        reference = SOURCES / f"approved-bg-{scene}.webp"
        assert digest(reference) == digest(original), f"Background reference changed: {scene}"
        metadata["cover"]["references"][scene] = {
            "path": str(reference.relative_to(ROOT)), "sha256": digest(reference)}
    manifest.append({"key": "v45-loading-cover", "url": "/assets/v45/loading/cover.webp",
                     "width": 1280, "height": 720, "sourceId": "v45-gen-loading-cover",
                     "sourceFile": "/assets/v45/loading/sources/cover-generated.png",
                     "sourceSha256": digest(cover_source), "transparent": False,
                     "status": "generated-and-normalized"})

    for cid in IDS:
        source = SOURCES / f"{cid}-three-poses-generated.png"
        sheet = Image.open(source).convert("RGBA")
        assert sheet.size == (1024, 1536), (cid, sheet.size)
        all_components = components(sheet.getchannel("A"))
        main_components = [c for c in all_components if c["pixels"] > 500]
        assert len(main_components) == 3, f"Expected three complete packing poses: {cid}"
        observed = INSPECTED[cid]
        for component, crop in zip(main_components, observed):
            b = component["bbox"]
            assert crop[0] <= b[0] and crop[1] <= b[1] and crop[2] >= b[2] and crop[3] >= b[3]
        clean = sheet.copy()
        clean.putalpha(sheet.getchannel("A").point([0 if a <= HAZE_MAX else a for a in range(256)]))
        coverage = Image.new("L", sheet.size, 0)
        coverage_draw = ImageDraw.Draw(coverage)
        for x0, y0, x1, y1 in observed:
            coverage_draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=255)
        visible = clean.getchannel("A").point([0 if a == 0 else 255 for a in range(256)])
        outside = ImageChops.subtract(visible, coverage)
        assert outside.getbbox() is None, f"Foreground outside inspected crop: {cid}"
        scale = min(360 / max(b[2] - b[0] for b in observed),
                    344 / max(b[3] - b[1] for b in observed))
        hist = sheet.getchannel("A").histogram()
        character = {"source": str(source.relative_to(ROOT)), "sourceSha256": digest(source),
                     "sourceStats": alpha_stats(sheet), "detectedComponents": all_components,
                     "hazePixelsCleared": sum(hist[1:HAZE_MAX + 1]),
                     "visiblePixelsOutsideInspectedCrops": 0,
                     "uniformCharacterScale": scale, "bag": BAGS[cid], "frames": [],
                     "references": {}}
        for pose in ("front", "class_idle"):
            original = ROOT / f"public/assets/characters/char-{cid}-{pose}.png"
            reference = SOURCES / f"{cid}-approved-{pose}.png"
            assert digest(reference) == digest(original), f"Reference changed: {cid} {pose}"
            character["references"][pose] = {"path": str(reference.relative_to(ROOT)),
                                            "sha256": digest(reference)}
        normalized_frames = []
        for i, bounds in enumerate(observed):
            crop = clean.crop(bounds)
            size = (round(crop.width * scale), round(crop.height * scale))
            normalized = crop.resize(size, Image.Resampling.NEAREST)
            # Trim only transparent padding created when a faint edge is not
            # selected during nearest-neighbour sampling; no foreground is cut.
            normalized = normalized.crop(normalized.getchannel("A").getbbox())
            x, y = (CANVAS[0] - normalized.width) // 2, BASELINE + 1 - normalized.height
            assert x >= 0 and y >= 0 and x + normalized.width < CANVAS[0]
            canvas = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
            canvas.alpha_composite(normalized, (x, y))
            path = OUT / f"{cid}-pack-{i}.png"
            canvas.save(path, optimize=True)
            stats = alpha_stats(canvas)
            assert stats["size"] == [384, 384] and stats["cornerAlpha"] == [0, 0, 0, 0]
            assert stats["bbox"][3] == BASELINE + 1
            assert 0 < stats["bbox"][0] < stats["bbox"][2] < CANVAS[0]
            assert 0 < stats["bbox"][1] < stats["bbox"][3] < CANVAS[1]
            assert stats["alphaRange"][0] == 0 and stats["alphaRange"][1] > 250
            frame = {"frame": i, "pose": POSES[i], "sourceCrop": list(bounds),
                     "contentPlacement": [x, y, normalized.width, normalized.height],
                     "stats": stats, "sha256": digest(path)}
            character["frames"].append(frame)
            normalized_frames.append(canvas)
            manifest.append({"key": f"v45-pack-{cid}-{i}",
                             "url": f"/assets/v45/loading/{cid}-pack-{i}.png",
                             "width": 384, "height": 384, "baseline": BASELINE,
                             "sourceId": f"v45-gen-{cid}-packing-sheet", "characterId": cid,
                             "bag": BAGS[cid], "frame": i, "pose": POSES[i],
                             "sourceFile": f"/assets/v45/loading/sources/{source.name}",
                             "sourceCrop": list(bounds), "sourceSha256": digest(source),
                             "reference": f"/assets/characters/char-{cid}-class_idle.png",
                             "uniformScale": scale, "contentPlacement": frame["contentPlacement"],
                             "transparent": True, "alphaHazeMaxCleared": HAZE_MAX,
                             "status": "generated-and-normalized"})
        pairs = []
        for a, b in ((0, 1), (1, 2), (0, 2)):
            diff = ImageChops.difference(normalized_frames[a], normalized_frames[b]).convert("RGB")
            mask = diff.point(lambda v: 255 if v else 0).convert("L").point(lambda v: 255 if v else 0)
            count = mask.histogram()[255]
            assert count > 25000, f"Insufficient material frame change: {cid} {a}-{b}"
            pairs.append({"frames": [a, b], "changedPixels": count})
        character["frameDifferences"] = pairs
        metadata["characters"][cid] = character

    assert len(manifest) == 13
    assert len({m["key"] for m in manifest}) == 13
    assert len({m["url"] for m in manifest}) == 13
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    (OUT / "normalization.json").write_text(json.dumps(metadata, indent=2) + "\n")
    write_proofs()
    print(json.dumps({"assets": len(manifest), "manifest": str((OUT / "manifest.json").relative_to(ROOT)),
                      "runtimeBytes": sum((ROOT / "public" / m["url"].lstrip("/")).stat().st_size
                                          for m in manifest)}, indent=2))


if __name__ == "__main__":
    main()
