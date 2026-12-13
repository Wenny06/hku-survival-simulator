#!/usr/bin/env python3
"""Normalize the eight original generated V4.3 low-resource poses.

No art is drawn or reconstructed here. Input PNGs come from the built-in image
generator with the approved individual idle PNG as an identity-preserving edit
reference. Crop uses observed foreground alpha, never atlas/grid positions.
Run from any cwd: python scripts/prepare_vitals_v43.py
"""
from pathlib import Path
import json
import shutil
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v43/vitals'
SOURCES = OUT / 'sources'
CANVAS = (384, 320)
BASELINE = 310
# Measured hair/head width in reference and generated sprites, independently
# checked on the contact proof. These preserve the original head scale to
# within about 5%; total subject height may shrink slightly due to slumping.
HEAD_SCALE = {'M01': .274, 'F01': .274, 'M02': .270, 'F02': .262}


def font(size):
    for path in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def foreground(image):
    """Remove only generator's near-invisible alpha haze (<8 / 255)."""
    image = image.convert('RGBA')
    alpha = image.getchannel('A').point(lambda a: 0 if a < 8 else a)
    image.putalpha(alpha)
    bounds = alpha.getbbox()
    if not bounds:
        raise ValueError('Input has no visible alpha foreground')
    return image.crop(bounds), bounds


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    SOURCES.mkdir(parents=True, exist_ok=True)
    inputs = json.loads((OUT / 'generation-inputs.json').read_text())
    manifest = []
    measurements = []
    tiles = {}
    for item in inputs['items']:
        char, pose = item['id'], item['pose']
        source_id = f'v43-gen-{char}-{pose}'
        source = SOURCES / f'{source_id}.png'
        if not source.exists():
            shutil.copy2(item['sourcePath'], source)
        (SOURCES / f'{source_id}.prompt.txt').write_text(item['prompt'] + '\n')
        im, bounds = foreground(Image.open(source))
        scale = min(HEAD_SCALE[char], 300 / im.height, 360 / im.width)
        size = tuple(round(dim * scale) for dim in im.size)
        im = im.resize(size, Image.Resampling.NEAREST)
        # Sparse subpixel tips can vanish under nearest-neighbor reduction;
        # remeasure the final visible bounds before setting the shared baseline.
        im = im.crop(im.getchannel('A').getbbox())
        target = Image.new('RGBA', CANVAS, (0, 0, 0, 0))
        placement = ((CANVAS[0] - im.width) // 2, BASELINE - im.height)
        target.alpha_composite(im, placement)
        filename = f'{char}-{pose}.png'
        target.save(OUT / filename, optimize=True)
        actual = target.getchannel('A').getbbox()
        histogram = target.getchannel('A').histogram()
        assert target.size == CANVAS and actual[3] == BASELINE
        assert histogram[0] > 0 and sum(histogram[8:]) > 0
        assert actual[0] > 0 and actual[1] >= 0 and actual[2] < CANVAS[0]
        entry = {
            'key': f'v43-{char}-{pose}',
            'url': f'/assets/v43/vitals/{filename}',
            'width': 384, 'height': 320, 'baseline': BASELINE,
            'sourceId': source_id,
            'characterId': char, 'pose': pose,
            'source': f'public/assets/v43/vitals/sources/{source_id}.png',
            'reference': f'public/assets/characters/char-{char}-class_idle.png',
            'status': 'generated-and-normalized',
        }
        manifest.append(entry)
        measurements.append({
            'key': entry['key'], 'sourceCanvas': Image.open(source).size,
            'sourceForegroundBounds': bounds, 'scale': scale,
            'outputForegroundBounds': actual, 'placement': placement,
            'alphaMin': 0, 'alphaMax': target.getchannel('A').getextrema()[1],
            'transparentPixels': histogram[0],
            'alphaPolicy': 'near-invisible generator haze alpha<8 removed; all other alpha preserved',
        })
        tiles[(char, pose)] = target
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    (OUT / 'normalization.json').write_text(json.dumps(measurements, indent=2) + '\n')
    # 4 rows x (original/tired/hungry). Grid is a human QA comparison only;
    # runtime sprites are individual 384x320 PNGs and never cut from this proof.
    proof = Image.new('RGB', (1184, 1490), '#e5f2ed')
    d = ImageDraw.Draw(proof)
    d.text((22, 12), 'V4.3 classroom poses — approved idle / tired / hungry', font=font(22), fill='#163c50')
    for column, label in enumerate(('Approved idle reference', 'Tired — awake, half-open eyes', 'Hungry — hand on stomach')):
        d.text((column*392+8, 49), label, font=font(17), fill='#1d5965')
    for row, char in enumerate(('M01', 'F01', 'M02', 'F02')):
        y = 80 + row * 350
        d.text((8, y), char, font=font(17), fill='#163c50')
        ref = Image.open(ROOT / f'public/assets/characters/char-{char}-class_idle.png').convert('RGBA')
        for column, im in enumerate((ref, tiles[(char, 'tired')], tiles[(char, 'hungry')])):
            x = column * 392 + 4
            # Checkerboard demonstrates real transparent alpha edges.
            for cy in range(0, 320, 16):
                for cx in range(0, 384, 16):
                    fill = '#f2f6f3' if (cx//16 + cy//16) % 2 else '#dbe7e3'
                    d.rectangle((x+cx, y+22+cy, x+cx+15, y+22+cy+15), fill=fill)
            proof.paste(im, (x, y+22), im)
            d.line((x, y+22+BASELINE, x+384, y+22+BASELINE), fill='#42a998', width=1)
    proof.save(OUT / 'contact-proof.png', optimize=True)
    print(json.dumps({'runtimeSprites': len(manifest), 'canvas': CANVAS, 'baseline': BASELINE,
                      'manifest': str(OUT / 'manifest.json'), 'allTrueAlpha': True}, indent=2))


if __name__ == '__main__':
    main()
