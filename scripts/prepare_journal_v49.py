#!/usr/bin/env python3
"""Export V4.9 journal scenes and storytelling professor from retained generated masters.

This deterministic offline processor performs resizing/cropping only. The images
were generated with the built-in image tool; exact prompts remain with the masters.
Professor regions follow visually inspected alpha gaps rather than equal thirds.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import hashlib
import json
import csv

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v49/journal'
SOURCES = OUT / 'sources'
DOCS = ROOT / 'docs'
BASE = '/assets/v49/journal/'
OUT.mkdir(parents=True, exist_ok=True)
DOCS.mkdir(parents=True, exist_ok=True)

def checksum(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

rows = []
for name in ['day', 'rain', 'sunset']:
    source = SOURCES / f'journal-{name}-master.png'
    image = Image.open(source).convert('RGB')
    result = image.resize((1280, 720), Image.Resampling.NEAREST)
    filename = f'journal-{name}.webp'
    result.save(OUT / filename, 'WEBP', quality=94, method=6)
    rows.append({
        'key': f'v49-journal-{name}', 'url': BASE + filename,
        'width': 1280, 'height': 720,
        'sourceId': 'generated-journal-v49',
        'sourceFile': BASE + 'sources/' + source.name,
        'sourceSha256': checksum(source),
        'sourceDimensions': list(image.size),
        'note': 'Full generated pixel-art desk scene. Blank journal pages for real DOM UI; no people or baked UI. Nearest-neighbour normalization.',
    })

source = SOURCES / 'professor-story-master.png'
atlas = Image.open(source).convert('RGBA')
# Transparent gaps were visually checked at x575–655 and x1271–1322.
regions = [(0, 0, 610, 819), (610, 0, 1296, 819), (1296, 0, 1920, 819)]
poses = []
for region in regions:
    cell = atlas.crop(region)
    bounds = cell.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
    assert bounds, 'Missing professor pose'
    actual = [bounds[0]+region[0], bounds[1], bounds[2]+region[0], bounds[3]]
    poses.append((cell.crop(bounds), actual))

# One shared scale keeps the head, tie and torso the same size between poses.
scale = min(360 / max(p[0].width for p in poses), 454 / max(p[0].height for p in poses))
for name, (image, bounds) in zip(['close', 'ask', 'caught'], poses):
    dimensions = (round(image.width*scale), round(image.height*scale))
    image = image.resize(dimensions, Image.Resampling.NEAREST)
    result = Image.new('RGBA', (384, 480), (0, 0, 0, 0))
    origin = ((384-image.width)//2, 472-image.height)
    result.alpha_composite(image, origin)
    filename = f'prof-{name}.png'
    result.save(OUT / filename, optimize=True)
    rows.append({
        'key': f'v49-prof-{name}', 'url': BASE + filename,
        'width': 384, 'height': 480,
        'sourceId': 'generated-professor-story-v49',
        'sourceFile': BASE + 'sources/' + source.name,
        'sourceSha256': checksum(source),
        'sourceDimensions': list(atlas.size), 'sourceCrop': bounds,
        'normalization': {'scale': scale, 'bottomBaseline': 472, 'offset': list(origin)},
        'note': 'True-alpha professor bust. Same approved glasses, black hair, navy suit and striped tie; microphone storytelling pose.',
    })

(OUT / 'manifest.json').write_text(json.dumps(rows, indent=2)+'\n')
(DOCS / 'journal-v49.json').write_text(json.dumps(rows, indent=2)+'\n')
layout = {
    'canvas': [1280, 720],
    'leftPageText': {'x': 235, 'y': 225, 'width': 255, 'height': 305},
    'rightPageText': {'x': 565, 'y': 235, 'width': 210, 'height': 260},
    'wholeJournalText': {'x': 235, 'y': 215, 'width': 540, 'height': 315},
    'packingStudent': {'x': 935, 'y': 470, 'width': 275, 'height': 235},
    'note': 'Suggested live-UI regions, not baked controls. Keep text off stickers and the fold at x525.',
}
(OUT / 'layout.json').write_text(json.dumps(layout, indent=2)+'\n')

with (DOCS / 'journal-v49.csv').open('w', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=['key','runtime','dimensions','source','sha256','purpose'])
    writer.writeheader()
    for row in rows:
        writer.writerow({'key':row['key'],'runtime':row['url'],'dimensions':f"{row['width']}x{row['height']}",
                         'source':row['sourceFile'],'sha256':row['sourceSha256'],
                         'purpose':'loading journal theme' if 'journal-' in row['key'] else 'classroom call-out story'})

proof = Image.new('RGB',(1280,1080),'#d9ece7')
draw = ImageDraw.Draw(proof)
for i,name in enumerate(['day','rain','sunset']):
    im=Image.open(OUT/f'journal-{name}.webp').resize((426,240),Image.Resampling.NEAREST)
    proof.paste(im,(i*426,24));draw.text((i*426+12,7),name,fill='#244f58')
for i,name in enumerate(['close','ask','caught']):
    im=Image.open(OUT/f'prof-{name}.png')
    x=20+i*426;proof.paste(im,(x,316),im);draw.text((x+12,292),name,fill='#244f58')
draw.text((24,850),'3 matching journal scenes / 3 alpha professor storytelling poses / no baked game UI',fill='#244f58')
proof.save(OUT/'contact-proof.webp',quality=94)

for row in rows:
    with Image.open(ROOT/('public'+row['url'])) as image:
        assert image.size==(row['width'],row['height']),row['key']
        if 'prof-' in row['key']:
            assert image.mode=='RGBA' and image.getchannel('A').getextrema()==(0,255),row['key']
print(json.dumps({'entries':len(rows),'scenes':3,'professorPoses':3,'manifest':str(OUT/'manifest.json')}))
