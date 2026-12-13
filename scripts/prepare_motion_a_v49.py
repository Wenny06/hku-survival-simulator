#!/usr/bin/env python3
"""Reproduce V4.9 identity-preserving motion assets from retained generated atlases.

Cell rectangles are inspected search ROIs, not output slices. The actual subject
is recovered from alpha connected components, including a 2px antialias margin.
Each identity uses one uniform scale across its new run and celebration poses.
"""
from pathlib import Path
import csv, hashlib, json
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label, binary_dilation, find_objects

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v49/motion-a'
SOURCES = OUT / 'sources'
DOCS = ROOT / 'docs'
BASE = '/assets/v49/motion-a'
SIZE = (192, 288)
BASELINE = 282
POSES = [f'run{i}' for i in range(6)] + ['peace', 'hug']
IDS = ['U01', 'U02', 'U03', 'U04', 'U05']
ORIGINALS = ['M01', 'F01', 'M02', 'F02']


def crop_subject(master, roi):
    part = master.crop(roi).convert('RGBA')
    data = np.array(part)
    alpha = data[:, :, 3]
    components, count = label(alpha > 80)
    assert count, f'No subject in {roi}'
    sizes = np.bincount(components.ravel()); sizes[0] = 0
    subject = components == sizes.argmax()
    # Keep true generated edges close to the opaque body; discard the generator's
    # very faint canvas haze and detached decorative marks above expressions.
    mask = binary_dilation(subject, iterations=2)
    data[:, :, 3] = np.where(mask & (alpha >= 24), alpha, 0)
    data[:, :, 3][data[:, :, 3] >= 240] = 255
    data[data[:, :, 3] == 0, :3] = 0
    image = Image.fromarray(data)
    bounds = image.getbbox()
    assert bounds
    absolute = [roi[0] + bounds[0], roi[1] + bounds[1], roi[0] + bounds[2], roi[1] + bounds[3]]
    return image.crop(bounds), absolute, {'roi': list(roi), 'alpha_component_area': int(sizes.max()), 'removed_components': int(count - 1)}


def subject_rois(master, cols, rows):
    # Detect bodies in the WHOLE inspected atlas. Several generated figures cross
    # nominal cell boundaries; a 4x2 blind cut would remove Aurora's crown/wings.
    a = np.array(master.convert('RGBA'))[:, :, 3]
    components, count = label(a > 80)
    sizes = np.bincount(components.ravel()); sizes[0] = 0
    boxes = find_objects(components)
    selected = []
    for index in sizes.argsort()[-cols*rows:]:
        assert sizes[index] > 5000
        y, x = boxes[index-1]
        box = [max(0,x.start-4),max(0,y.start-4),min(master.width,x.stop+4),min(master.height,y.stop+4)]
        row = min(rows-1,int(((y.start+y.stop)/2)/master.height*rows))
        selected.append((row,(x.start+x.stop)/2,box))
    selected.sort(key=lambda item:(item[0],item[1]))
    assert len(selected)==cols*rows
    assert all(sum(item[0]==r for item in selected)==cols for r in range(rows))
    return [item[2] for item in selected]


def fit(image, scale):
    w, h = max(1, round(image.width * scale)), max(1, round(image.height * scale))
    # A single scale is shared for all poses; never stretch each pose to its box.
    assert w <= 182 and h <= 270, (image.size, scale, (w, h))
    image = image.resize((w, h), Image.Resampling.NEAREST)
    result = Image.new('RGBA', SIZE)
    result.alpha_composite(image, ((SIZE[0] - w)//2, BASELINE-h))
    return result


def main():
    OUT.mkdir(parents=True, exist_ok=True); DOCS.mkdir(exist_ok=True)
    generations = json.loads((SOURCES / 'generation.json').read_text()) + [json.loads((SOURCES/'original-called-generation.json').read_text())]
    subjects = {id: {} for id in IDS + ORIGINALS}
    generation_by_id = {g['id']: g for g in generations}
    for id in IDS:
        source = SOURCES / f'{id}-master.png'
        master = Image.open(source).convert('RGBA')
        for pose, roi in zip(POSES, subject_rois(master, 4, 2)):
            image, bounds, info = crop_subject(master, roi)
            subjects[id][pose] = (image, bounds, source, info)
    source = SOURCES / 'original-emotes-master.png'; master = Image.open(source).convert('RGBA')
    for index, roi in enumerate(subject_rois(master, 4, 2)):
        id = ORIGINALS[index % 4]; pose = 'peace' if index < 4 else 'hug'
        image, bounds, info = crop_subject(master, roi)
        subjects[id][pose] = (image, bounds, source, info)
    source = SOURCES / 'called-master.png'; master = Image.open(source).convert('RGBA')
    for id, roi in zip(IDS, subject_rois(master, 5, 1)):
        image, bounds, info = crop_subject(master, roi)
        subjects[id]['called'] = (image, bounds, source, info)

    source = SOURCES / 'original-called-master.png'; master = Image.open(source).convert('RGBA')
    for id, roi in zip(ORIGINALS, subject_rois(master, 4, 1)):
        image, bounds, info = crop_subject(master, roi)
        subjects[id]['called'] = (image, bounds, source, info)

    entries, details, identity = [], [], {}
    for id, poses in subjects.items():
        # The called atlas has a different native resolution. Calibrate it to the
        # standing celebration median, then share one final rendering scale.
        reference_height = np.median([poses[p][0].height for p in ['peace', 'hug']])
        pre_scales = {p: reference_height/data[0].height if p == 'called' else 1 for p, data in poses.items()}
        uniform_scale = min(270 / max(data[0].height*pre_scales[p] for p, data in poses.items()), 182 / max(data[0].width*pre_scales[p] for p, data in poses.items()))
        run_heights = []
        for pose, (image, bounds, source, info) in poses.items():
            scale = uniform_scale * pre_scales[pose]
            result = fit(image, scale)
            name = f'{id}-{pose}.png'; result.save(OUT/name, optimize=True)
            alpha_bounds = result.getbbox()
            if pose.startswith('run'): run_heights.append(alpha_bounds[3]-alpha_bounds[1])
            entry = {'key': f'v49-{id}-{pose}', 'url': f'{BASE}/{name}', 'width': SIZE[0], 'height': SIZE[1], 'sourceId': 'generated-motion-a-v49', 'note': 'New identity-preserving raster pose; shared per-character run scale; foot baseline282; alpha component crop.'}
            entries.append(entry)
            details.append({**entry, 'studentId': id, 'pose': pose, 'sourceFile': '/'+str(source.relative_to(ROOT/'public')), 'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'sourceCrop': bounds, 'sourceDimensions': list(Image.open(source).size), 'normalizationScale': scale, 'generatedAlphaCleanup': 'largest subject component +2px edge; alpha<24 removed, alpha>=240 opaque', 'contentBounds': list(alpha_bounds), **info})
        identity[id] = {'uniformScale': uniform_scale, 'nativeBodyHeight': float(np.median(run_heights)) if run_heights else 270, 'renderScaleCorrection': round(267 / float(np.median(run_heights)), 6) if run_heights else 1, 'baseline': BASELINE, 'runFrames': len(run_heights), 'frameOrder': [0, 1, 2, 3, 4, 5] if run_heights else [], 'calledSourceHeightCalibrated': True}
    (OUT/'manifest.json').write_text(json.dumps(entries, indent=2)+'\n')
    (OUT/'motion-metadata.json').write_text(json.dumps({'version':49,'identities':identity,'frames':details},indent=2)+'\n')
    (DOCS/'motion-a-v49.json').write_text(json.dumps({'tool':'built-in image_gen','generations':generations,'identities':identity,'frames':details},indent=2)+'\n')
    with (DOCS/'motion-a-v49.csv').open('w', newline='') as f:
        fields=['key','studentId','pose','url','sourceFile','sourceSha256','sourceCrop','contentBounds','normalizationScale']; writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader()
        for d in details: writer.writerow({k: d[k] if not isinstance(d[k],list) else json.dumps(d[k]) for k in fields})
    # Inspect both a full unscaled contact sheet and representative loop previews.
    proof = Image.new('RGB', (9*192, len(subjects)*318), '#dcefe7'); draw = ImageDraw.Draw(proof)
    for row, (id, poses) in enumerate(subjects.items()):
        draw.text((8,row*318+3),id,fill='#29545a')
        for col, pose in enumerate(poses):
            image=Image.open(OUT/f'{id}-{pose}.png').convert('RGBA');proof.paste(image,(col*192,row*318+25),image);draw.text((col*192+8,row*318+9),pose,fill='#29545a')
    (OUT/'proofs').mkdir(exist_ok=True);proof.save(OUT/'proofs/contact.webp', quality=94)
    for id in IDS:
        frames=[]
        for frame in range(6):
            im=Image.new('RGBA',(384,360),'#e2f4ed');sprite=Image.open(OUT/f'{id}-run{frame}.png');im.alpha_composite(sprite,(96,42));frames.append(im.convert('RGB'))
        frames[0].save(OUT/f'proofs/{id}-run.gif',save_all=True,append_images=frames[1:],duration=90,loop=0)
    print(json.dumps({'entries':len(entries),'identities':identity,'manifest':str(OUT/'manifest.json')}))


if __name__ == '__main__': main()
