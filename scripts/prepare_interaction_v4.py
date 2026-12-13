"""Mechanically crop and normalize imagegen V4 props; never repaint source art.

Generated master PNGs remain untouched in public/assets/v4/interaction/sources.
Crop cells are visually checked isolation bounds, not assumed equal atlas cells.
Run from any directory with: python scripts/prepare_interaction_v4.py
"""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v4/interaction'
SOURCE_DIR = OUT / 'sources'

# Each tuple: key suffix, master, inspected isolation bounds, canvas, baseline.
SPECS = [
    ('alarm-grip', 'alarm-grip-master.png', None, (320, 300), 288),
    ('food-burger', 'breakfast-master.png', (0, 0, 755, 724), (192, 192), 180),
    ('food-fries', 'breakfast-master.png', (755, 0, 1480, 724), (192, 192), 180),
    ('food-cola', 'breakfast-master.png', (1480, 0, 2172, 724), (192, 192), 180),
    ('item-student-card', 'student-life-master.png', (0, 0, 470, 724), (192, 192), 180),
    ('item-travel-card', 'student-life-master.png', (470, 0, 910, 724), (192, 192), 180),
    ('item-umbrella', 'student-life-master.png', (910, 0, 1308, 724), (192, 192), 180),
    ('item-laptop', 'student-life-master.png', (1308, 0, 1770, 724), (192, 192), 180),
    ('item-noodles', 'student-life-master.png', (1770, 0, 2172, 724), (192, 192), 180),
]


def export():
    OUT.mkdir(parents=True, exist_ok=True)
    entries = []
    proof = Image.new('RGB', (960, 660), '#e7f3ef')
    for i, (suffix, master, cell, canvas_size, baseline) in enumerate(SPECS):
        source = Image.open(SOURCE_DIR / master).convert('RGBA')
        cell = cell or (0, 0, source.width, source.height)
        isolated = source.crop(cell)
        # The alpha mask may contain near-transparent imagegen export noise.
        # Use alpha > 24 ONLY to find the actual content bounds. The cropped
        # source pixels retain their original alpha, without white-key removal.
        box = isolated.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
        if not box:
            raise ValueError(f'Empty asset: {suffix}')
        crop = [cell[0] + box[0], cell[1] + box[1], cell[0] + box[2], cell[1] + box[3]]
        content = source.crop(crop)
        cw, ch = canvas_size
        scale = min((cw - 24) / content.width, (baseline - 12) / content.height)
        size = (round(content.width * scale), round(content.height * scale))
        normalized = content.resize(size, Image.Resampling.NEAREST)
        at = ((cw - size[0]) // 2, baseline - size[1])
        output = Image.new('RGBA', canvas_size)
        output.alpha_composite(normalized, at)
        output.save(OUT / f'{suffix}.png', optimize=True)
        alpha = output.getchannel('A')
        assert alpha.getextrema() == (0, 255), suffix
        assert alpha.getbbox()[3] <= baseline, suffix
        assert alpha.getbbox()[0] >= 0 and alpha.getbbox()[2] <= cw, suffix
        entry = {
            'key': f'v4-{suffix}',
            'url': f'/assets/v4/interaction/{suffix}.png',
            'width': cw,
            'height': ch,
            'baseline': baseline,
            'sourceId': f'generated-v4-{master.removesuffix("-master.png")}',
            'sourceFile': f'/assets/v4/interaction/sources/{master}',
            'sourceCrop': crop,
            'contentPlacement': [at[0], at[1], size[0], size[1]],
            'transparent': True,
            'note': 'Imagegen original art; mechanically alpha-trimmed and nearest-neighbor resized. Original pixel alpha retained within crop. No official brand logo.',
        }
        entries.append(entry)
        # Review-only contact sheet: compositing exports on one pale background.
        tile = output.copy()
        tile.thumbnail((296, 210), Image.Resampling.NEAREST)
        x = (i % 3) * 320 + (320 - tile.width) // 2
        y = (i // 3) * 220 + (220 - tile.height) // 2
        proof.paste(tile, (x, y), tile)
    (OUT / 'manifest.json').write_text(json.dumps(entries, indent=2) + '\n')
    proof.save(OUT / 'review-contact.webp', quality=95)
    print(json.dumps({'assets': len(entries), 'output': str(OUT), 'dimensions': {e['key']: [e['width'], e['height'], e['baseline']] for e in entries}}, indent=2))


if __name__ == '__main__':
    export()
