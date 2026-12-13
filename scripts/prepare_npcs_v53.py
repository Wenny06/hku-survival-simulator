"""Normalize two original generated NPCs; no body drawing or palette substitution.
The generated masters and exact prompts are retained beside the runtime assets.
"""
from pathlib import Path
import csv, hashlib, json
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v53/npcs'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
rows=[]
for identity in ['janitor','lost-kitten']:
    source=OUT/'sources'/f'{identity}-master.png'
    original=Image.open(source).convert('RGBA')
    alpha=original.getchannel('A').point(lambda n:n if n>8 else 0)
    original.putalpha(alpha)
    box=alpha.getbbox();assert box
    subject=original.crop(box)
    scale=min(252/subject.width,368/subject.height)
    size=tuple(round(n*scale) for n in subject.size)
    subject=subject.resize(size,Image.Resampling.NEAREST)
    canvas=Image.new('RGBA',(256,384))
    anchor=(round((256-size[0])/2),378-size[1])
    canvas.alpha_composite(subject,anchor)
    path=OUT/f'{identity}.png';canvas.save(path,optimize=True)
    rows.append({'key':f'v53-event-{identity}','url':f'/assets/v53/npcs/{identity}.png','width':256,'height':384,'sourceId':f'v53-generated-npc-{identity}','sourceFile':str(source.relative_to(ROOT)),'sourceSha256':digest(source),'sourceCrop':list(box),'runtimeSha256':digest(path),'baseline':378,'scale':scale,'anchor':list(anchor),'normalization':'Generated true alpha; imperceptible alpha<=8 fringe discarded; nearest-neighbour downsample; no redraw, recolor or joint warp','origin':'Original builtin image_gen; existing approved campus NPCs are style references only'})
(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
DOC=ROOT/'docs';(DOC/'npcs-v53.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (DOC/'npcs-v53.csv').open('w',newline='') as f:
    fields=['key','url','sourceId','sourceFile','sourceSha256','runtimeSha256','baseline','scale'];w=csv.DictWriter(f,fields);w.writeheader();w.writerows({k:r[k] for k in fields} for r in rows)
proof=Image.new('RGB',(576,440),'#eaf0db');draw=ImageDraw.Draw(proof)
for i,r in enumerate(rows):
    im=Image.open(ROOT/'public'/r['url'].lstrip('/'));proof.paste(im,(16+i*288,40),im);draw.text((16+i*288,14),r['key'],fill='#31584c')
(OUT/'proofs').mkdir(exist_ok=True);proof.save(OUT/'proofs/contact.webp',quality=96)
print(json.dumps({'npcs':len(rows),'runtimeBytes':sum((ROOT/'public'/r['url'].lstrip('/')).stat().st_size for r in rows)}))
