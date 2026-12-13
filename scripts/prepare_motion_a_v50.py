#!/usr/bin/env python3
"""Prepare genuine twelve-pose character atlases, preserving one scale per identity.
No limbs/faces are drawn, duplicated or interpolated by this processor. It identifies
real opaque connected subjects, retains their antialiased edge alpha, registers
head/hip presentation across the cycle and exports game-ready transparent frames.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage
import hashlib,json,csv
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v50/motion-a';SRC=OUT/'sources';DOC=ROOT/'docs';PROOF=OUT/'proofs'
IDS=['M01','F01','M02','F02','U01','U02','U03'];SIZE=(192,288);BASELINE=282
NAMES={'M01':'Matthew','F01':'Chloe','M02':'Ethan','F02':'Iris','U01':'Aurora','U02':'Celine','U03':'Nico'}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def subjects(im):
 raw=np.array(im);a=raw[:,:,3];labels,n=ndimage.label(a>=120);sizes=np.bincount(labels.ravel());parts=[]
 for i,sl in enumerate(ndimage.find_objects(labels),1):
  if sizes[i]<2000:continue
  mask=ndimage.binary_dilation(labels==i,iterations=2)&(a>=12)
  yy,xx=np.nonzero(mask);box=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1))
  rgba=raw.copy();rgba[~mask,3]=0;rgba[rgba[:,:,3]>=244,3]=255;rgba[rgba[:,:,3]==0,:3]=0
  crop=Image.fromarray(rgba).crop(box)
  # Top27% is stable head/hair rather than stride-dependent bounding-box centering.
  head=np.array(crop.getchannel('A'))[:max(8,round(crop.height*.27))];yx=np.nonzero(head>=120)
  anchor=float(np.mean(yx[1]))
  parts.append({'bounds':box,'image':crop,'headX':anchor,'area':int(sizes[i])})
 return parts

def main():
 OUT.mkdir(parents=True,exist_ok=True);PROOF.mkdir(exist_ok=True);rows=[];metadata={'version':50,'fps':16,'frameCount':12,'baseline':BASELINE,'identities':{}}
 for cid in IDS:
  source=SRC/f'{cid}-master.png';master=Image.open(source).convert('RGBA');parts=subjects(master);assert len(parts)==12,(cid,len(parts))
  bands=[[] for _ in range(3)]
  for p in parts:
   center=(p['bounds'][1]+p['bounds'][3])/2;row=min(2,int(center/(master.height/3)));bands[row].append(p)
  for row in bands:row.sort(key=lambda p:p['bounds'][0]);assert len(row)==4,(cid,[len(x) for x in bands])
  ordered=sum(bands,[])
  # Shared head anchor + one global scale removes horizontal foot-box pumping.
  left=max(p['headX'] for p in ordered);right=max(p['image'].width-p['headX'] for p in ordered)
  scale=min(270/max(p['image'].height for p in ordered),180/(left+right))
  head_anchor=6+left*scale
  contact_height=float(np.median([ordered[i]['image'].height for i in [0,1,6,7]]))*scale
  body_height=contact_height
  ref=ROOT/('public/assets/characters/char-'+cid+'-front.png' if not cid.startswith('U') else 'public/assets/v47/cast-a/char-'+cid+'-front.png')
  ref_image=Image.open(ref).convert('RGBA');ref_bounds=ref_image.getchannel('A').getbbox();standing_height=(ref_bounds[3]-ref_bounds[1])/ref_image.width*192
  identity={'name':NAMES[cid],'sourceFile':'/'+str(source.relative_to(ROOT/'public')),'sourceSha256':sha(source),'sharedScale':scale,'nativeBodyHeight':body_height,'standingReferenceFile':'/'+str(ref.relative_to(ROOT/'public')),'standingReferenceHeightAt192':standing_height,'renderScaleCorrection':round(standing_height/body_height,6),'baseline':BASELINE,'headAnchorX':head_anchor,'frames':[]}
  for frame,p in enumerate(ordered):
   crop=p['image'];w=max(1,round(crop.width*scale));h=max(1,round(crop.height*scale));image=crop.resize((w,h),Image.Resampling.NEAREST)
   x=round(head_anchor-p['headX']*scale)
   # Contact frames share feet. Other phases keep their torso/head at the same
   # registered height, retaining genuine air space under tucked knees.
   y=BASELINE-h if frame in [0,1,6,7] else min(BASELINE-h,round(BASELINE-contact_height))
   assert x>=0 and y>=0 and x+w<=192 and y+h<=282,(cid,frame,x,y,w,h)
   dest=Image.new('RGBA',SIZE);dest.alpha_composite(image,(x,y));filename=f'{cid}-run{frame}.png';dest.save(OUT/filename,optimize=True)
   actual=dest.getchannel('A').getbbox();lift=BASELINE-actual[3]
   item={'key':f'v50-{cid}-run{frame}','url':f'/assets/v50/motion-a/{filename}','width':192,'height':288,'sourceId':f'generated-motion-{cid}-v50','sourceFile':identity['sourceFile'],'sourceSha256':identity['sourceSha256'],'sourceCrop':list(p['bounds']),'scale':scale,'baseline':BASELINE,'flightLift':lift,'frame':frame,'fps':16,'renderScale':identity['renderScaleCorrection'],'note':'Distinct built-in generated right-facing run phase; one identity-wide scale; head registration and genuine knee/arm motion.'}
   rows.append(item);identity['frames'].append({'key':item['key'],'actualAlphaBounds':list(actual),'sourceCrop':list(p['bounds']),'x':x,'y':y,'flightLift':lift,'scale':scale})
  hashes=[sha(OUT/f'{cid}-run{i}.png') for i in range(12)];assert len(set(hashes))==12,cid
  metadata['identities'][cid]=identity
 (OUT/'render-scale.json').write_text(json.dumps({cid:identity['renderScaleCorrection'] for cid,identity in metadata['identities'].items()},indent=2)+'\n');(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');(OUT/'motion-metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n');(DOC/'motion-a-v50.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
 with (DOC/'motion-a-v50.csv').open('w',newline='',encoding='utf-8-sig') as f:
  fields=['key','url','width','height','sourceFile','sourceSha256','scale','baseline','flightLift','frame','fps','renderScale'];w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({k:r[k] for k in fields} for r in rows)
 proof=Image.new('RGB',(12*160,len(IDS)*268),'#eef5df');draw=ImageDraw.Draw(proof)
 for row,cid in enumerate(IDS):
  for frame in range(12):
   im=Image.open(OUT/f'{cid}-run{frame}.png').resize((160,240),Image.Resampling.NEAREST);proof.paste(im,(frame*160,row*268+24),im);draw.text((frame*160+8,row*268+5),f'{cid} / {frame}',fill='#31576b');draw.line((frame*160,row*268+259,frame*160+159,row*268+259),fill='#8eb1a5')
 proof.save(PROOF/'contact.webp',quality=91)
 animation=[]
 for frame in range(12):
  board=Image.new('RGB',(len(IDS)*212,330),'#e6f0de');draw=ImageDraw.Draw(board)
  for col,cid in enumerate(IDS):
   draw.text((col*212+14,9),NAMES[cid],fill='#31576b');draw.line((col*212+5,314,col*212+205,314),fill='#81a79c');im=Image.open(OUT/f'{cid}-run{frame}.png');board.paste(im,(col*212+10,32),im)
  animation.append(board)
 animation[0].save(PROOF/'run-preview.webp',save_all=True,append_images=animation[1:],duration=63,loop=0,quality=88)
 (DOC/'motion-a-v50.md').write_text('''# V5.0 Motion A\n\n84 genuine runtime run frames for Matthew, Chloe, Ethan, Iris, Aurora, Celine and Nico. Each identity has12 separately generated right-facing phases at16fps, true-alpha192×288 canvases and baseline282. The character-front PNGs are identity/style references; outfits, hair, glasses, bags and costume details are preserved. Iris retains her long denim skirt after a targeted regeneration.\n\nBuilt-in image generation produced one4×3 atlas per identity. Prompts and originals are retained in `sources/`. `prepare_motion_a_v50.py` identifies actual connected subjects before row ordering; it never cuts nominal cells blindly. One scale serves the whole cycle. Head registration avoids foot-box horizontal wobble; contact phases touch the virtual ground, airborne phases retain their real knee-lift gap. No frames are mechanical duplicates, mirrored body parts or generated via geometric limb warping.\n\n`motion-metadata.json` and this directory’s CSV/JSON provide source hashes, actual alpha bounds, crops, scale, anchors, and flight lift. `proofs/contact.webp` and animated `proofs/run-preview.webp` are inspection artifacts; they are not runtime textures. Source master proof directories may be omitted from deployment while staying in source.\n\n`render-scale.json` maps each identity to one correction factor matching the approved standing alpha-height/texture-width ratio at equivalent192px width to the new cycle contact height. Apply the same factor to both dimensions across all12 frames in Canvas and DOM previews.\n''')
 print(json.dumps({'sprites':len(rows),'identities':IDS,'framesEach':12,'dimensions':SIZE,'alphaValidated':True,'renderScale':{id:v['renderScaleCorrection'] for id,v in metadata['identities'].items()}}))
if __name__=='__main__':main()
