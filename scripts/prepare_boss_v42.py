#!/usr/bin/env python3
"""Export eight alpha-preserving sprites from the generated coursework atlas.

The rectangles below were inspected against the actual image. This is not a
blind grid split. The second generated master has extraneous alpha speckles in
its outer gutters: bounds exclude those and the largest foreground component
removes disconnected generator speckles. Foreground alpha is never flattened.
"""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public/assets/v42/boss'
SOURCE = DEST / 'sources/coursework-atlas-master-v2.png'
BASELINE = 240
BOXES = {
    'assignment': (119, 104, 401, 385),
    'paper': (519, 106, 803, 385),
    'group': (935, 117, 1226, 385),
    'presentation': (1328, 114, 1652, 390),
    'case': (115, 498, 403, 780),
    'review': (525, 490, 801, 785),
    'final': (931, 505, 1228, 785),
    'reading': (1334, 507, 1654, 778),
}


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE).convert('RGBA')
    manifest = []
    contact = Image.new('RGB', (1024, 574), '#e5f1ed')
    draw = ImageDraw.Draw(contact)
    digest = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    for n, (name, bounds) in enumerate(BOXES.items()):
        sprite = source.crop(bounds)
        alpha = np.asarray(sprite.getchannel('A')).copy()
        components, _ = label(alpha > 8)
        counts = np.bincount(components.ravel())
        counts[0] = 0
        keep = components == int(counts.argmax())
        alpha[~keep] = 0
        sprite.putalpha(Image.fromarray(alpha.astype('uint8')))
        bbox = sprite.getbbox()
        if not bbox:
            raise ValueError('Empty sprite: ' + name)
        sprite = sprite.crop(bbox)
        scale = min(224 / sprite.width, 224 / sprite.height)
        size = (round(sprite.width * scale), round(sprite.height * scale))
        sprite = sprite.resize(size, Image.Resampling.NEAREST)
        frame = Image.new('RGBA', (256, 256))
        placement = ((256 - size[0]) // 2, BASELINE - size[1])
        frame.alpha_composite(sprite, placement)
        filename = 'work-' + name + '.png'
        frame.save(DEST / filename)
        assert frame.getchannel('A').getextrema() == (0, 255)
        assert frame.getbbox()[3] == BASELINE
        assert min(frame.getbbox()[:2]) >= 16
        manifest.append({
            'key': 'v42-work-' + name,
            'url': '/assets/v42/boss/' + filename,
            'width': 256, 'height': 256, 'baseline': BASELINE,
            'sourceId': 'generated-coursework-atlas-v42',
            'sourceFile': '/assets/v42/boss/sources/coursework-atlas-master-v2.png',
            'sourceCrop': list(bounds),
            'foregroundCrop': list(bbox),
            'contentPlacement': [*placement, *size],
            'sourceSha256': digest,
            'transparent': True,
            'note': 'Original built-in imagegen art; inspected bounds, disconnected alpha-gutter speckles removed, retained true foreground alpha, nearest-neighbor normalization. No official logo or baked words.'
        })
        x, y = (n % 4) * 256, (n // 4) * 287
        contact.paste(frame, (x, y), frame)
        draw.text((x + 16, y + 257), name, fill='#23475b')
    (DEST / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    contact.save(DEST / 'contact-proof.webp', quality=96)
    print(json.dumps({'sprites': len(manifest), 'dimensions': '256x256', 'baseline': BASELINE, 'alpha': 'real', 'sourceSha256': digest}))


if __name__ == '__main__':
    main()
