#!/usr/bin/env python3
"""Crop genuine generated RGBA atlases into individually registered V5.0 sprites.

Grid regions only identify the intended object. Every runtime crop follows the
actual alpha silhouette within that region; no grid gutters enter the sprite.
This script does not draw replacement art or remove an opaque background.
"""
from pathlib import Path
import csv, hashlib, json, shutil
from PIL import Image, ImageDraw
import numpy as np
from scipy.ndimage import label, find_objects

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v50/icons-fx'
SOURCE=OUT/'sources'
SOURCE.mkdir(parents=True,exist_ok=True)
GENERATED=ROOT.parents[2]/'generated_images'
MASTERS={
 'skills':('exec-f9a749be-37fb-41a6-996a-e4ee1d473fe2.png',3,2,['shield','laser','slow','pulse','aegis','supernova']),
 'shop':('exec-b88fb80c-8950-421a-89ff-a1008b6c48da.png',5,2,['victory-classic','victory-peace','victory-hug','victory-confetti','report-journal','report-ticket','report-student','loading-day','loading-rain','loading-sunset']),
 'games':('exec-1a61fe66-2a47-4d0d-b22b-2b2ff20c3234.png',3,3,['rps-rock','rps-paper','rps-scissors','match-0','match-1','match-2','match-3','match-4','match-5']),
 'fx':('exec-3080f3b9-57b3-4d82-aa97-2930d882ba0b.png',3,2,['shield','laser','slow','pulse','aegis','supernova']),
}
sha=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
rows=[]
for part,(generated,cols,lines,names) in MASTERS.items():
 master=SOURCE/(part+'-master.png')
 if not master.exists():
  original=GENERATED/generated
  if not original.exists():
   original=Path('/workspace/scratch/f0d0931a00af/generated_images')/generated
  shutil.copy2(original,master)
 im=Image.open(master).convert('RGBA')
 for i,name in enumerate(names):
  col,row=i%cols,i//cols
  region=(round(col*im.width/cols),round(row*im.height/lines),round((col+1)*im.width/cols),round((row+1)*im.height/lines))
  tile=im.crop(region)
  pixels=np.array(tile)
  # Generation sometimes leaves almost invisible alpha specks in the gutters.
  # Exclude only those, retaining all visible generated glow and subject alpha.
  pixels[:,:,3][pixels[:,:,3]<=8]=0
  removed=[]
  # The generated atlas can place a neighbour's tiny sparkle across a cell
  # boundary. Keep complete components; discard only small visibly truncated
  # boundary components, never the principal illustrated object.
  if part in ['skills','fx']:
   labels,count=label(pixels[:,:,3]>40)
   sizes=np.bincount(labels.ravel())
   for n,b in enumerate(find_objects(labels),1):
    if not b or sizes[n]>=5000:continue
    y,x=b;w,h=pixels.shape[1],pixels.shape[0]
    if x.start<=1 or y.start<=1 or x.stop>=w-1 or y.stop>=h-1:
     box2=(max(0,x.start-5),max(0,y.start-5),min(w,x.stop+5),min(h,y.stop+5))
     pixels[box2[1]:box2[3],box2[0]:box2[2],3]=0
     removed.append(list(box2))
  if part!='fx':pixels[:,:,3][pixels[:,:,3]>=245]=255
  tile=Image.fromarray(pixels,'RGBA')
  box=tile.getchannel('A').getbbox()
  if not box:raise ValueError(name+' has no subject')
  crop=tile.crop(box)
  size=512 if part=='fx' else 128 if name.startswith('match-') else 160
  pad=12 if part=='fx' else 8
  scale=min((size-2*pad)/crop.width,(size-2*pad)/crop.height)
  crop=crop.resize((max(1,round(crop.width*scale)),max(1,round(crop.height*scale))),Image.Resampling.NEAREST)
  canvas=Image.new('RGBA',(size,size))
  anchor=((size-crop.width)//2,(size-crop.height)//2)
  canvas.alpha_composite(crop,anchor)
  key=('v50-fx-'+name if part=='fx' else 'v50-'+name if part=='games' else 'v50-icon-'+name)
  path=OUT/(key.removeprefix('v50-')+'.png')
  canvas.save(path,optimize=True)
  actual=(region[0]+box[0],region[1]+box[1],region[0]+box[2],region[1]+box[3])
  rows.append({'key':key,'url':'/'+str(path.relative_to(ROOT/'public')),'width':size,'height':size,'sourceId':'generated-icons-fx-v50','sourceFile':'/'+str(master.relative_to(ROOT/'public')),'sourceSha256':sha(master),'sourceCrop':list(actual),'registrationBox':list(region),'scale':scale,'anchor':list(anchor),'removedTruncatedNeighbourComponents':removed,'alphaCleanup':'Alpha≤8 gutter noise discarded; small neighbour components truncated at cell edges excluded; opaque icon interiors≥245 normalized255; VFX glow preserved.','note':'Original built-in-generated pixel-art illustration; no emoji or symbol-font glyph.'})
(OUT/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
(ROOT/'docs/icons-fx-v50.json').write_text(json.dumps(rows,indent=2)+'\n')
with (ROOT/'docs/icons-fx-v50.csv').open('w',newline='',encoding='utf-8-sig') as f:
 fields=['key','url','width','height','sourceFile','sourceSha256','sourceCrop','note']
 writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader();writer.writerows({k:a[k] for k in fields} for a in rows)
proof=Image.new('RGB',(7*190,5*212),'#f3f2de');draw=ImageDraw.Draw(proof)
for i,a in enumerate(rows):
 sprite=Image.open(ROOT/'public'/a['url'].lstrip('/')).convert('RGBA');sprite.thumbnail((170,175),Image.Resampling.NEAREST)
 x=(i%7)*190+(190-sprite.width)//2;y=(i//7)*212+8
 proof.paste(sprite,(x,y),sprite);draw.text(((i%7)*190+8,(i//7)*212+187),a['key'].removeprefix('v50-'),fill='#285d61')
(OUT/'proofs').mkdir(exist_ok=True);proof.save(OUT/'proofs/contact.webp',quality=92)
print(json.dumps({'runtimeImages':len(rows),'manifest':str(OUT/'manifest.json')}))
