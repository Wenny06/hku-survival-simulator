#!/usr/bin/env python3
"""Offline transparent sprite preparation for generated U06-U10 run/emote atlases.
Actual connected foregrounds are inspected, grouped by row, then ordered by x.
Every run/peace pose within an identity atlas shares ONE scale; independently generated hug/called sheets are normalized to standing height. Flight offsets register the head against the contact-frame median, rather than dropping the torso when knees tuck.
No bodies, faces or limbs are procedurally redrawn or synthesized here.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
import hashlib,json,csv
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v49/motion-b';SOURCE=OUT/'sources';DOCS=ROOT/'docs'
SIZE=(192,288);BASELINE=282;POSES=[f'run{i}' for i in range(6)]+['peace','hug'];IDS=[f'U{i:02}' for i in range(6,11)]
NAMES=dict(zip(IDS,['Sienna','Rowan','Aria','Hugo','Luna']))

def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def foregrounds(im,minimum=1800):
 a=np.array(im.getchannel('A'));lab,n=ndimage.label(a>=60);sizes=np.bincount(lab.ravel());parts=[]
 for i,sl in enumerate(ndimage.find_objects(lab),1):
  if sizes[i]<minimum:continue
  x0,y0,x1,y1=sl[1].start,sl[0].start,sl[1].stop,sl[0].stop
  # Dilate the opaque connected subject only to retain antialiased contour.
  mask=ndimage.binary_dilation(lab==i,iterations=2)&(a>=12)
  yy,xx=np.nonzero(mask);box=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1))
  rgb=np.array(im);rgb[~mask,3]=0;rgb[rgb[:,:,3]>=244,3]=255
  rgb[rgb[:,:,3]==0,:3]=0
  parts.append({'bounds':box,'image':Image.fromarray(rgb).crop(box),'area':int(sizes[i])})
 return parts

def export(im,cid,pose,source,box,scale,lift=0):
 w,h=im.size;scaled=im.resize((round(w*scale),round(h*scale)),Image.Resampling.NEAREST)
 assert scaled.width<=180 and scaled.height<=276,(cid,pose,scaled.size)
 dest=Image.new('RGBA',SIZE);x=(SIZE[0]-scaled.width)//2;y=BASELINE-scaled.height-lift;assert x>=0 and y>=0,(cid,pose,x,y)
 dest.alpha_composite(scaled,(x,y));file=f'{cid}-{pose}.png';dest.save(OUT/file,optimize=True)
 return {'key':f'v49-{cid}-{pose}','url':f'/assets/v49/motion-b/{file}','width':SIZE[0],'height':SIZE[1],'sourceId':f'generated-motion-{cid}-v49','sourceFile':'/'+str(source.relative_to(ROOT/'public')),'sourceSha256':digest(source),'sourceCrop':list(box),'scale':scale,'baseline':BASELINE,'flightLift':lift,'note':('Genuine generated standing pose; real alpha; normalized to common standing height.' if pose in ['hug','called'] else 'Genuine generated pose; real subject alpha; one shared scale for the identity atlas; no repeated two-frame substitution.')}

def main():
 OUT.mkdir(parents=True,exist_ok=True);DOCS.mkdir(exist_ok=True);rows=[];metadata={}
 called_path=SOURCE/'called-master.png';called=foregrounds(Image.open(called_path).convert('RGBA'));assert len(called)==5
 called.sort(key=lambda p:p['bounds'][0])
 hug_path=SOURCE/'hug-corrected-master.png';hugs=foregrounds(Image.open(hug_path).convert('RGBA'));assert len(hugs)==5;hugs.sort(key=lambda p:p['bounds'][0])
 for j,cid in enumerate(IDS):
  src=SOURCE/f'{cid}-master.png';master=Image.open(src).convert('RGBA');parts=foregrounds(master);assert len(parts)==8,(cid,len(parts))
  top=sorted([p for p in parts if p['bounds'][1]<master.height/2],key=lambda p:p['bounds'][0]);bottom=sorted([p for p in parts if p['bounds'][1]>=master.height/2],key=lambda p:p['bounds'][0]);assert len(top)==4 and len(bottom)==4
  ordered=top+bottom
  scale=min(180/max(p['image'].width for p in ordered),270/max(p['image'].height for p in ordered))
  metadata[cid]={'name':NAMES[cid],'atlas':str(src.relative_to(ROOT)),'atlasSha256':digest(src),'sharedScale':scale,'poses':{}}
  contact_height=float(np.median([ordered[i]['image'].height for i in [0,1,3,4]]))
  flight_head_top=BASELINE-round(contact_height*scale)-2
  for p,pose in zip(ordered,POSES):
   lift=max(0,BASELINE-round(p['image'].height*scale)-flight_head_top) if pose in ['run2','run5'] else 0
   if pose=='hug':
    hp=hugs[j];hug_scale=min(180/hp['image'].width,270/hp['image'].height);row=export(hp['image'],cid,pose,hug_path,hp['bounds'],hug_scale);metadata[cid]['poses'][pose]={'actualAlphaBounds':list(hp['bounds']),'scale':hug_scale,'source':'hug-corrected-master.png','correction':'Duplicate hip bags removed; exactly one chest-held bag.'}
   else:
    row=export(p['image'],cid,pose,src,p['bounds'],scale,lift);metadata[cid]['poses'][pose]={'actualAlphaBounds':list(p['bounds']),'scale':scale,'flightLift':lift}
   rows.append(row)
  cp=called[j];called_scale=min(180/cp['image'].width,270/cp['image'].height)
  rows.append(export(cp['image'],cid,'called',called_path,cp['bounds'],called_scale))
  metadata[cid]['poses']['called']={'actualAlphaBounds':list(cp['bounds']),'scale':called_scale,'source':'called-master.png'}
 # Atlas frames must be genuine distinct pixels, with usable alpha and margins.
 for cid in IDS:
  assert len({digest(OUT/f'{cid}-run{i}.png') for i in range(6)})==6
 for row in rows:
  im=Image.open(ROOT/('public'+row['url']));assert im.size==SIZE and im.mode=='RGBA';assert im.getchannel('A').getextrema()==(0,255)
 (OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');(OUT/'crop-metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n');(DOCS/'motion-b-v49.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
 with (DOCS/'motion-b-v49.csv').open('w',newline='') as f:
  fields=['key','url','width','height','sourceFile','sourceSha256','scale','flightLift'];w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({k:r[k] for k in fields} for r in rows)
 proof=Image.new('RGB',(9*192,5*322),'#dff0e9');draw=ImageDraw.Draw(proof)
 for y,cid in enumerate(IDS):
  for x,pose in enumerate(POSES+['called']):
   im=Image.open(OUT/f'{cid}-{pose}.png');proof.paste(im,(x*192,y*322+25),im);draw.text((x*192+10,y*322+7),f'{cid} {pose}',fill='#29485b');draw.line((x*192,y*322+307,x*192+191,y*322+307),fill='#9bbcae')
 proof.save(OUT/'contact-proof.webp',quality=92)
 print(json.dumps({'sprites':len(rows),'characters':IDS,'runFramesPerCharacter':6,'sharedScalePerAtlas':True,'dimensions':SIZE,'alphaValidated':True}))
if __name__=='__main__':main()
