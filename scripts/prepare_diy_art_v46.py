"""Mechanical normalization of two generated neutral scene masters. No model or API calls."""
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,argparse
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v46/diy-art'
p=argparse.ArgumentParser();p.add_argument('--room');p.add_argument('--train');a=p.parse_args()
OUT.joinpath('sources').mkdir(parents=True,exist_ok=True)
entries=[]
for key,src in [('room-neutral',a.room),('train-neutral',a.train)]:
 master=OUT/'sources'/f'{key}-master.png'
 if src:shutil.copyfile(src,master)
 if not master.exists():continue
 im=Image.open(master).convert('RGB');im=im.resize((1280,720),Image.Resampling.NEAREST);im.save(OUT/f'{key}.webp',quality=94,method=6)
 entries.append(dict(key='v46-'+key,url=f'/assets/v46/diy-art/{key}.webp',width=1280,height=720,sourceId='generated-neutral-scene-v46',sourceFile=f'/assets/v46/diy-art/sources/{key}-master.png',sourceSha256=hashlib.sha256(master.read_bytes()).hexdigest(),usage='DIY integrated bedroom' if 'room' in key else 'DIY integrated crowded train with reserved bench seat'))
OUT.joinpath('manifest.json').write_text(json.dumps(entries,indent=2)+'\n')
print(json.dumps({'assets':len(entries),'size':sum((OUT/(x['key'][4:]+'.webp')).stat().st_size for x in entries)}))
