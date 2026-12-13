"""Mechanical exports of the generated four-student pickup atlas; no repainting."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v3/bend'
SOURCE = OUT / 'sources/bend-atlas.png'
IDS = ['M01', 'F01', 'M02', 'F02']
im = Image.open(SOURCE).convert('RGBA')
parts = []
for i, student in enumerate(IDS):
    left = i % 2 * im.width // 2
    top = i // 2 * im.height // 2
    right = (i % 2 + 1) * im.width // 2
    bottom = (i // 2 + 1) * im.height // 2
    cell = im.crop((left, top, right, bottom))
    box = cell.getchannel('A').point(lambda a: 255 if a > 32 else 0).getbbox()
    if not box:
        raise ValueError(f'Empty pose: {student}')
    part = cell.crop(box)
    parts.append((student, part, [left + box[0], top + box[1], left + box[2], top + box[3]]))

scale = min(360 / max(p.width for _, p, _ in parts), 296 / max(p.height for _, p, _ in parts))
entries = []
contact = Image.new('RGB', (768, 640), '#e9f3e8')
draw = ImageDraw.Draw(contact)
for i, (student, part, crop) in enumerate(parts):
    size = (round(part.width * scale), round(part.height * scale))
    part = part.resize(size, Image.Resampling.NEAREST)
    canvas = Image.new('RGBA', (384, 320))
    at = ((384 - part.width) // 2, 312 - part.height)
    canvas.alpha_composite(part, at)
    canvas.save(OUT / f'bend-{student}.png')
    assert canvas.getchannel('A').getextrema()[0] == 0
    assert canvas.getchannel('A').getextrema()[1] == 255
    assert canvas.getchannel('A').getbbox()[3] <= 312
    contact.paste(canvas, (i % 2 * 384, i // 2 * 320), canvas)
    draw.text((i % 2 * 384 + 8, i // 2 * 320 + 5), student, fill='#224754')
    entries.append({
        'key': f'v3-bend-{student}',
        'url': f'/assets/v3/bend/bend-{student}.png',
        'width': 384, 'height': 320, 'baseline': 312,
        'student': student, 'action': 'class_bend',
        'sourceId': 'generated-pickup-atlas-v3',
        'sourceFile': '/assets/v3/bend/sources/bend-atlas.png',
        'sourceCrop': crop,
        'contentPlacement': [at[0], at[1], part.width, part.height],
        'uniformScale': scale, 'transparent': True,
        'note': 'Full seated body and chair; use a lower floor anchor and larger display height than half-body class_idle poses. The hand reaches a dropped pen, eyes open.'
    })
(OUT / 'manifest.json').write_text(json.dumps(entries, indent=2) + '\n')
contact.save(OUT / 'review-contact.webp', quality=94)
print(json.dumps({'poses': len(entries), 'size': [384, 320], 'baseline': 312, 'scale': scale, 'sourceSize': im.size}))
