#!/usr/bin/env python3
"""Prepare84 real raster running poses from7 generated identity atlases.
Segments actual connected alpha subjects; grid is checked for ordering only.
Uses one pixel scale per student and registers airborne frames by head height,
so a tucked leg does not cause the torso to sink. No limbs are redrawn or warped.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage
import hashlib,json,csv
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/assets/v50/motion-b';SOURCE=OUT/'sources';DOCS=ROOT/'docs';PROOFS=OUT/'proofs'
SIZE=(192,288);BASELINE=282;IDS=[f'U{i:02}' for i in range(4,11)]
NAMES=dict(zip(IDS,['Jade','Felix','Sienna','Rowan','Aria','Hugo','Luna']))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def segment(im):
 rgb=np.array(im.convert('RGBA'));a=rgb[:,:,3];lab,n=ndimage.label(a>=80);sizes=np.bincount(lab.ravel());parts=[]
 for i,sl in enumerate(ndimage.find_objects(lab),1):
  if sizes[i]<2500:continue
  # Retain source edge alpha belonging to the chosen character; exclude floating
  # low-opacity generation noise in gutters, not holes or legitimate accessories.
  mask=ndimage.binary_dilation(lab==i,iterations=2)&(a>=12)
  yy,xx=np.nonzero(mask);box=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1));clean=rgb.copy();clean[~mask,3]=0;clean[clean[:,:,3]>=244,3]=255;clean[clean[:,:,3]==0,:3]=0
  parts.append({'box':box,'image':Image.fromarray(clean).crop(box),'area':int(sizes[i])})
 assert len(parts)==12,('subjects',len(parts))
 rows=[]
 for k in range(3):
  group=[p for p in parts if int((p['box'][1]+p['box'][3])/2)//(im.height//3)==k];assert len(group)==4,(k,len(group));rows+=sorted(group,key=lambda p:p['box'][0])
 return rows

def main():
 OUT.mkdir(parents=True,exist_ok=True);PROOFS.mkdir(exist_ok=True);DOCS.mkdir(exist_ok=True);rows=[];metadata={};render={}
 for cid in IDS:
  src=SOURCE/f'{cid}-master.png';master=Image.open(src).convert('RGBA');parts=segment(master)
  # Register horizontally to the head, not the whole changing leg silhouette.
  # The upper32% alpha contains the head/hat consistently across this identity.
  anchors=[]
  for part in parts:
   a=np.array(part['image'].getchannel('A'));band=a[:max(1,round(a.shape[0]*.32))];yy,xx=np.nonzero(band>=80);anchors.append(float(np.median(xx)))
  left=max(anchors);right=max(part['image'].width-anchor for part,anchor in zip(parts,anchors))
  scale=min(180/(left+right),270/max(p['image'].height for p in parts))
  head_x=(192-(left+right)*scale)/2+left*scale
  contact=np.median([parts[i]['image'].height for i in [0,1,2,6,7,8]])
  head_top=BASELINE-round(max(p['image'].height for p in parts)*scale)-2
  frames=[]
  record={'name':NAMES[cid],'atlas':str(src.relative_to(ROOT)),'atlasSha256':digest(src),'sharedScale':scale,'baseline':BASELINE,'contactBodyHeight':round(contact*scale),'runRenderCorrection':270/round(contact*scale),'fps':16,'poses':{}}
  render[cid]=record['runRenderCorrection']
  for i,p in enumerate(parts):
   pose=f'run{i}';im=p['image'];scaled=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST)
   # Keep head/torso registration stable even when reaching/flight poses shorten
   # the leg silhouette. Only a tiny controlled1px gait bob remains.
   bob=[0,1,1,0,-1,-1,0,1,1,0,-1,-1][i]
   y=head_top+bob;lift=BASELINE-(y+scaled.height)
   canvas=Image.new('RGBA',SIZE);x=round(head_x-anchors[i]*scale);assert x>=0 and y>=0 and x+scaled.width<=192 and lift>=0,(cid,pose,x,y,lift)
   canvas.alpha_composite(scaled,(x,y));file=f'{cid}-{pose}.png';canvas.save(OUT/file,optimize=True);frames.append(canvas)
   row={'key':f'v50-{cid}-{pose}','url':f'/assets/v50/motion-b/{file}','width':192,'height':288,'sourceId':f'generated-motion-{cid}-v50','sourceFile':'/'+str(src.relative_to(ROOT/'public')),'sourceSha256':digest(src),'sourceCrop':list(p['box']),'scale':scale,'baseline':BASELINE,'flightLift':lift,'runRenderCorrection':record['runRenderCorrection'],'fps':16,'headAnchorX':round(head_x,3),'sourceHeadAnchorX':anchors[i],'note':'Genuine new raster pose, same identity scale over all12; alpha segmentation; airborne head registration; no pose duplication or limb warping.'}
   rows.append(row);record['poses'][pose]={'bounds':list(p['box']),'scale':scale,'flightLift':lift,'sha256':digest(OUT/file)}
  assert len({digest(OUT/f'{cid}-run{i}.png') for i in range(12)})==12
  # Readable proof uses the actual runtime frame canvases and their shared baseline.
  contactproof=Image.new('RGB',(12*192,322),'#e2f0e5');d=ImageDraw.Draw(contactproof)
  for i,frame in enumerate(frames):contactproof.paste(frame,(i*192,25),frame);d.text((i*192+8,7),f'{cid} run{i}',fill='#294f58');d.line((i*192,307,(i+1)*192-1,307),fill='#8fb1a3')
  contactproof.save(PROOFS/f'{cid}-contact.webp',quality=93)
  anim=[]
  for frame in frames:
   proof=Image.new('RGBA',(288,326),'#e1efe6');proof.alpha_composite(frame,(48,28));ImageDraw.Draw(proof).line((18,310,270,310),fill='#8eb4a0',width=2);anim.append(proof.convert('RGB'))
  anim[0].save(PROOFS/f'{cid}-run.webp',save_all=True,append_images=anim[1:],duration=[63]*12,loop=0,quality=92,method=4)
  metadata[cid]=record
 for a in rows:
  im=Image.open(ROOT/('public'+a['url']));alpha=im.getchannel('A');assert im.mode=='RGBA' and im.size==SIZE and alpha.getextrema()==(0,255);assert abs(alpha.getbbox()[3]-(BASELINE-a['flightLift']))<=1
 (OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');(OUT/'motion-metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n');(OUT/'render-scale.json').write_text(json.dumps(render,indent=2)+'\n');(DOCS/'motion-b-v50.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
 with (DOCS/'motion-b-v50.csv').open('w',newline='') as f:
  fields=['key','url','width','height','sourceFile','sourceSha256','scale','baseline','flightLift','runRenderCorrection','fps'];w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({k:a[k] for k in fields} for a in rows)
 allproof=Image.new('RGB',(12*192,7*322),'#e2f0e5')
 for j,cid in enumerate(IDS):allproof.paste(Image.open(PROOFS/f'{cid}-contact.webp'),(0,j*322))
 allproof.save(PROOFS/'all-contact.webp',quality=91)

 animations=[]
 for n in range(12):
  proof=Image.new('RGBA',(7*204,340),'#e2f1e5');d=ImageDraw.Draw(proof)
  for j,cid in enumerate(IDS):
   f=Image.open(OUT/f'{cid}-run{n}.png');proof.alpha_composite(f,(j*204+6,35));d.text((j*204+75,12),cid,fill='#285361');d.line((j*204,317,j*204+204,317),fill='#8ab5a3',width=2)
  animations.append(proof.convert('RGB'))
 animations[0].save(PROOFS/'all-runs.webp',save_all=True,append_images=animations[1:],duration=[63]*12,loop=0,quality=92)
 print(json.dumps({'sprites':len(rows),'characters':IDS,'runFramesPerCharacter':12,'trueAlpha':True,'commonScale':True,'render':render}))
if __name__=='__main__':main()
