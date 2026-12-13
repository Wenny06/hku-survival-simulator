"""Normalize the three original generated desk scenes; no UI text is baked in.

Use source PNGs retained in public/assets/v51/sources. CSS creates the actual
three-dimensional moving book; these images contain only its environments.
"""
from pathlib import Path
import hashlib, json, csv
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v51'
SOURCES = OUT / 'sources'
SCENES = {'day': 'Morning study room', 'rain': 'Rainy glazed transit shelter', 'sunset': 'Indoor golden-hour library'}

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def main():
    rows = []
    for scene, title in SCENES.items():
        source = SOURCES / f'loading-{scene}-master.png'
        dest = OUT / f'loading-{scene}.webp'
        image = Image.open(source).convert('RGB')
        # All source compositions are approximately 16:9. One centered fit
        # preserves perspective, unlike stretching an icon into the preview.
        image = ImageOps.fit(image, (1280, 720), Image.Resampling.LANCZOS)
        image.save(dest, 'WEBP', quality=94, method=6)
        rows.append({'key': f'v51-loading-{scene}', 'url': f'/assets/v51/loading-{scene}.webp', 'width': 1280, 'height': 720, 'source_file': f'public/assets/v51/sources/loading-{scene}-master.png', 'source_sha256': digest(source), 'sha256': digest(dest), 'source_kind': 'original built-in image generation', 'use': f'{title}; full loader and exact matching shop product preview'})
    (OUT/'manifest.json').write_text(json.dumps(rows, indent=2)+'\n')
    docs = ROOT/'docs'
    (docs/'book-scenes-v51.json').write_text(json.dumps(rows, indent=2)+'\n')
    with (docs/'book-scenes-v51.csv').open('w', newline='') as f:
        writer=csv.DictWriter(f, fieldnames=list(rows[0])); writer.writeheader(); writer.writerows(rows)
    proofs=OUT/'proofs'; proofs.mkdir(exist_ok=True)
    proof=Image.new('RGB',(960,600),'#e9eee2');d=ImageDraw.Draw(proof)
    for i,scene in enumerate(SCENES):
        thumb=Image.open(OUT/f'loading-{scene}.webp').resize((320,180),Image.Resampling.LANCZOS)
        proof.paste(thumb,(i*320,28));d.text((i*320+8,8),scene,fill='#335e57')
        # Larger inset of the empty desk, to inspect absence of UI/people.
        crop=Image.open(OUT/f'loading-{scene}.webp').crop((600,355,1280,720)).resize((320,172),Image.Resampling.LANCZOS)
        proof.paste(crop,(i*320,245));d.text((i*320+8,225),'clear right desk',fill='#335e57')
    proof.crop((0,0,960,417)).save(proofs/'contact.webp','WEBP',quality=92)
    print(json.dumps({'outputs':len(rows),'dimensions':[1280,720],'bytes':sum((OUT/f'loading-{s}.webp').stat().st_size for s in SCENES)}))

if __name__=='__main__':
    main()
