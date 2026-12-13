"""Mechanical V3 exports only. Original images were made with built-in image_gen.
Run from the repository root: python scripts/prepare_scene_v3.py
"""
from pathlib import Path
import json
from PIL import Image, ImageOps
ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'public/assets/v3'
scenes = BASE / 'scenes'
props = BASE / 'props'
scene_entries = []
for route in ['admiralty', 'hku']:
    source = scenes / 'sources' / f'arrival-{route}-master.png'
    im = Image.open(source).convert('RGB')
    final = ImageOps.fit(im, (1280, 720), method=Image.Resampling.NEAREST)
    final.save(scenes / f'arrival-{route}.webp', quality=94)
    scene_entries.append(dict(key=f'v3-arrival-{route}',url=f'/assets/v3/scenes/arrival-{route}.webp',width=1280,height=720,sourceId=f'generated-arrival-{route}-v3',sourceFile=f'/assets/v3/scenes/sources/arrival-{route}-master.png',note='New complete generated arrival scene; Traditional Chinese station lettering is part of the generated tiled wall, not a code overlay.',stationText='金鐘' if route=='admiralty' else '香港大學',englishText='Admiralty' if route=='admiralty' else 'HKU'))
(scenes / 'manifest.json').write_text(json.dumps(scene_entries,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

source = props / 'sources/obstacles-master.png'
atlas = Image.open(source).convert('RGBA')
# Crops follow real alpha-separated object bounds, not five blind equal columns.
# Alpha >16 was used only to identify extents; actual alpha is preserved.
bands = [(68,338),(399,779),(866,1278),(1363,1698),(1791,2132)]
entries = []
for name,(left,right) in zip(['fries','coffee','dog','cone','bag'],bands):
    column = atlas.crop((left,0,right,atlas.height))
    bounds = column.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
    actual = (left+bounds[0],bounds[1],left+bounds[2],bounds[3])
    part = atlas.crop(actual)
    part.thumbnail((176,168),Image.Resampling.NEAREST)
    canvas = Image.new('RGBA',(192,184),(0,0,0,0))
    position = ((192-part.width)//2,176-part.height)
    canvas.alpha_composite(part,position)
    filename = f'obstacle-{name}.png'
    canvas.save(props / filename)
    entries.append(dict(key=f'v3-obstacle-{name}',url=f'/assets/v3/props/{filename}',width=192,height=184,baseline=176,sourceId='generated-obstacle-atlas-v3',sourceFile='/assets/v3/props/sources/obstacles-master.png',sourceCrop=list(actual),contentPlacement=[*position,part.width,part.height],transparent=True,note='Generated illustrated game prop. Brand-style colors only; no official logo or source recording claimed. Original alpha retained.'))
# A distinct success pose, preserving the v2 encounter frame size/baseline.
im = Image.open(props / 'sources/grandmother-helped-master.png').convert('RGBA')
bounds = im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
part = im.crop(bounds)
part.thumbnail((230,300),Image.Resampling.NEAREST)
canvas = Image.new('RGBA',(240,320),(0,0,0,0))
position = ((240-part.width)//2,312-part.height)
canvas.alpha_composite(part,position)
canvas.save(props / 'grandmother-helped.png')
entries.append(dict(key='v3-grandmother-helped',url='/assets/v3/props/grandmother-helped.png',width=240,height=320,baseline=312,sourceId='generated-grandmother-helped-v3',sourceFile='/assets/v3/props/sources/grandmother-helped-master.png',sourceCrop=list(bounds),contentPlacement=[*position,part.width,part.height],transparent=True,note='Grandmother now safely upright holding her walking stick, supported at elbow by a student. New generated success pose preserving the v2 grandmother identity.'))
(props / 'manifest.json').write_text(json.dumps(entries,indent=2)+'\n',encoding='utf-8')
print(f'Exported {len(scene_entries)} arrival plates and {len(entries)} transparent prop/outcome sprites.')
