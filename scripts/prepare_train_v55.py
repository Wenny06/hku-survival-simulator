#!/usr/bin/env python3
"""Normalize the three image_gen scene edits; never paint or overlay actors."""
from pathlib import Path
from PIL import Image, ImageOps
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v55/train'
STUDENTS = ('U01', 'U03', 'U04')


def prepare():
    manifest = []
    for student in STUDENTS:
        source = OUT / 'sources' / f'{student}-train-fixed-master.png'
        with Image.open(source) as image:
            dimensions = list(image.size)
            plate = ImageOps.fit(image.convert('RGB'), (1280, 720), method=Image.Resampling.NEAREST)
        path = OUT / f'{student}-train-fixed.webp'
        plate.save(path, 'WEBP', quality=96, method=6)
        manifest.append({
            'key': 'v55-train-' + student,
            'url': '/assets/v55/train/' + path.name,
            'width': 1280, 'height': 720, 'scene': 'train', 'student': student,
            'sourceId': 'imagegen-v55-missing-leg-repair-' + student,
            'sourceFile': '/assets/v55/train/sources/' + source.name,
            'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
            'sourceDimensions': dimensions,
            'integratedCharacter': True,
            'note': 'Original complete train plate edited through image_gen to restore the navy-uniform seated NPC’s missing lower legs. Runtime uses only aspect-preserving fit and format conversion; no actor overlays or hand-painted limb patches.'
        })
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'Prepared {len(manifest)} repaired complete train scenes.')


if __name__ == '__main__':
    prepare()
