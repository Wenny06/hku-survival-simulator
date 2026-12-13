#!/usr/bin/env python3
"""Normalize genuine image_gen scene/card masters; never paint over the art.

Run from any directory after the checked-in masters exist. Initial capture paths
in prompts.json are optional: they are used only if a master has not yet been
copied into this repository. Runtime processing is full-frame nearest-neighbour
normalization and WebP encoding; all live typography remains in the application.
"""
from pathlib import Path
import csv
import hashlib
import json
import shutil
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
DEST=ROOT/'public/assets/v50/scenes-cards'
SOURCES=DEST/'sources'
SIZE=(1280,720)
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def write_json(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def main():
    prompts=json.loads((SOURCES/'prompts.json').read_text())
    rows=[]
    for name,spec in prompts.items():
        source=SOURCES/(name+'-master.png')
        if not source.exists():
            origin=Path(spec['path'])
            if not origin.exists():
                raise FileNotFoundError(f'Missing retained master: {source}')
            shutil.copy2(origin,source)
        with Image.open(source) as raw:
            dims=list(raw.size)
            normalized=raw.convert('RGB').resize(SIZE,Image.Resampling.NEAREST)
        runtime=DEST/(name+'.webp')
        normalized.save(runtime,format='WEBP',quality=94,method=6)
        rows.append(dict(key='v50-'+name,url='/assets/v50/scenes-cards/'+runtime.name,width=SIZE[0],height=SIZE[1],sourceId='generated-scenes-cards-v50',sourceFile='/assets/v50/scenes-cards/sources/'+source.name,sourceSha256=digest(source),sourceDimensions=dims,sourceCrop=[0,0,*dims],note='Genuine generated raster art. Full-frame nearest-neighbour normalization. No baked UI text; runtime DOM data overlays remain interactive.'))
    write_json(DEST/'manifest.json',rows)
    write_json(ROOT/'docs/scenes-cards-v50.json',rows)
    with (ROOT/'docs/scenes-cards-v50.csv').open('w',newline='',encoding='utf-8-sig') as f:
        fields=['key','url','width','height','sourceFile','sourceSha256','note']
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
        w.writerows({k:r[k] for k in fields} for r in rows)
    layout={
      'coordinateSystem':{'width':1280,'height':720},
      'loading':{
        'sharedTitleSafe':{'x':110,'y':155,'w':480,'h':250},
        'sharedProgressSafe':{'x':110,'y':430,'w':450,'h':55},
        'packingSprite':{'centerX':1040,'feetY':720,'w':340,'h':365},
        'rainClip':{'x':745,'y':70,'w':535,'h':570},
        'windLeafClip':{'x':0,'y':0,'w':1280,'h':150},
        'notes':'Boards stay blank for real type. Keep decorative particles out of title/progress regions. Rain belongs beyond the shelter/window; its animation is a runtime effect.'
      },
      'reports':{
        'journal':{'contentSafe':{'x':95,'y':85,'w':1080,'h':545},'portraitFrame':{'x':111,'y':120,'w':150,'h':166},'busyDecorations':[{'x':1060,'y':65,'w':140,'h':140},{'x':40,'y':485,'w':115,'h':140}]},
        'ticket':{'contentSafe':{'x':70,'y':100,'w':1095,'h':530},'portraitFrame':{'x':71,'y':136,'w':160,'h':185},'stub':{'x':1184,'y':0,'w':96,'h':720}},
        'student':{'contentSafe':{'x':75,'y':150,'w':1130,'h':435},'portraitFrame':{'x':105,'y':197,'w':185,'h':214},'lanyardArea':{'x':0,'y':0,'w':1280,'h':125}},
        'notes':'Physical skins are distinct, primarily cream paper. All data, labels, stars and controls must be real DOM. Portrait frames are empty outlines; align the live student within each theme-specific zone, or use the skin purely as an outer frame with a clean inner viewport.'
      }
    }
    write_json(DEST/'layout.json',layout)
    proof=Image.new('RGB',(1280,1080),'#e9eee3')
    for n,r in enumerate(rows):
        with Image.open(ROOT/'public'/r['url'].lstrip('/')) as im:
            proof.paste(im.resize((640,360),Image.Resampling.NEAREST),((n%2)*640,(n//2)*360))
    (DEST/'proofs').mkdir(exist_ok=True)
    proof.save(DEST/'proofs/contact-proof.webp',quality=93)
    print(json.dumps({'images':len(rows),'runtimeSize':SIZE,'mastersRetained':True}))

if __name__=='__main__':main()
