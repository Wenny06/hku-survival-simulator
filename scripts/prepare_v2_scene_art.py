#!/usr/bin/env python3
"""Mechanically crop/split generated scenes into runtime plates; never composite actors."""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/v2"
SOURCES = OUT / "sources"
SIZE = (1280, 720)
STUDENTS = ("M01", "F01", "M02", "F02")

def wide_crop(image, *, bottom=False):
    """Fit 16:9 by cropping, preserving anatomy and all pixels' aspect ratio."""
    width, height = image.size
    if width / height < 16 / 9:
        crop_h = round(width * 9 / 16)
        y = height - crop_h if bottom else (height - crop_h) // 2
        box = (0, y, width, y + crop_h)
    else:
        crop_w = round(height * 16 / 9)
        x = (width - crop_w) // 2
        box = (x, 0, x + crop_w, height)
    return box

def save_plate(source, box, name):
    plate = source.crop(box).convert("RGB").resize(SIZE, Image.Resampling.NEAREST)
    path = OUT / f"{name}.webp"
    plate.save(path, "WEBP", quality=94, method=6)
    return path

def prepare():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    for student in STUDENTS:
        source_name = f"bedroom-{student}-sheet.png"
        with Image.open(SOURCES / source_name) as source:
            width, height = source.size
            mid = height // 2
            for frame, (start, end) in enumerate(((0, mid), (mid, height))):
                panel = source.crop((0, start, width, end))
                local = wide_crop(panel, bottom=True)
                box = (local[0], start + local[1], local[2], start + local[3])
                key = f"v2-bedroom-{student}-{frame}"
                save_plate(source, box, key)
                manifest.append({
                    "key": key, "url": f"/assets/v2/{key}.webp",
                    "width": SIZE[0], "height": SIZE[1],
                    "scene": "bedroom", "student": student, "frame": frame,
                    "sourceId": f"generated-bedroom-{student}",
                    "sourceFile": f"/assets/v2/sources/{source_name}",
                    "sourceCrop": list(box),
                    "integratedCharacter": True,
                    "note": "Complete generated room and student; mechanical split/crop only. No actor overlay."
                })
    for student in STUDENTS:
        source_name = f"train-{student}-source.png"
        with Image.open(SOURCES / source_name) as source:
            box = wide_crop(source)
            key = f"v2-train-{student}"
            save_plate(source, box, key)
            manifest.append({
                "key": key, "url": f"/assets/v2/{key}.webp",
                "width": SIZE[0], "height": SIZE[1],
                "scene": "train", "student": student,
                "sourceId": f"generated-train-{student}",
                "sourceFile": f"/assets/v2/sources/{source_name}",
                "sourceCrop": list(box), "integratedCharacter": True,
                "note": "New cohesive carriage, seated student and rush-hour crowd; no actor overlay."
            })
    geometry_path = OUT / "scene-geometry.json"
    if geometry_path.exists():
        geometry = json.loads(geometry_path.read_text())
        for item in manifest:
            item["anchors"] = geometry[item["key"]]
    (OUT / "scenes-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Prepared {len(manifest)} cohesive runtime plates in {OUT}")

if __name__ == "__main__":
    prepare()
