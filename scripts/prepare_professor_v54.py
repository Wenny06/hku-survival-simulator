"""Normalize four original generated alpha portraits; no drawing or reconstruction.

Run from repository root. Generation masters and exact prompts live beside the
runtime assets for reproducibility, and are excluded from runtime registration.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v54/professor'
SOURCES = OUT / 'sources'
SIZE = (256, 320)
BASELINE = 310
EXPRESSIONS = ['absurdly-polite', 'knowing-grin', 'game-show-host', 'deadpan-pressure']

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    rows = []
    # Same scale across all four originals preserves a readable expression cycle.
    masters = [Image.open(SOURCES / f'prof-mic-{i}-master.png').convert('RGBA') for i in range(4)]
    boxes = [im.getchannel('A').getbbox() for im in masters]
    scale = min(240 / max(b[2] - b[0] for b in boxes), 294 / max(b[3] - b[1] for b in boxes))
    for i, (im, box) in enumerate(zip(masters, boxes)):
        piece = im.crop(box)
        size = (round(piece.width * scale), round(piece.height * scale))
        piece = piece.resize(size, Image.Resampling.NEAREST)
        canvas = Image.new('RGBA', SIZE)
        left, top = (SIZE[0] - size[0]) // 2, BASELINE - size[1]
        canvas.alpha_composite(piece, (left, top))
        path = OUT / f'prof-mic-{i}.png'
        canvas.save(path, optimize=True)
        source = SOURCES / f'prof-mic-{i}-master.png'
        rows.append({
            'key': f'v54-prof-mic-{i}', 'url': f'/assets/v54/professor/{path.name}',
            'width': SIZE[0], 'height': SIZE[1], 'baseline': BASELINE,
            'sourceId': 'v54-professor-microphone', 'expression': EXPRESSIONS[i],
            'portraitKind': 'bust', 'origin': 'Original builtin image_gen identity-preserve generation',
            'sourceFile': str(source.relative_to(ROOT)), 'sourceSha256': sha(source),
            'sourceCrop': list(box), 'scale': scale, 'runtimeSha256': sha(path),
            'anchor': [left, top], 'alphaBounds': list(canvas.getchannel('A').getbbox()),
        })
    (OUT / 'manifest.json').write_text(json.dumps(rows, indent=2) + '\n')
    proof = Image.new('RGB', (4 * 288, 380), '#eee5cf')
    draw = ImageDraw.Draw(proof)
    for i in range(4):
        proof.paste(Image.open(OUT / f'prof-mic-{i}.png'), (i * 288 + 16, 20), Image.open(OUT / f'prof-mic-{i}.png'))
        draw.text((i * 288 + 16, 350), f'{i}: {EXPRESSIONS[i]}', fill='#1b4f49')
    (OUT / 'proofs').mkdir(exist_ok=True)
    proof.save(OUT / 'proofs/contact.webp', quality=93)
    print(f'4 original true-alpha professor busts; {sum((OUT / f"prof-mic-{i}.png").stat().st_size for i in range(4))} runtime bytes')

if __name__ == '__main__':
    main()
