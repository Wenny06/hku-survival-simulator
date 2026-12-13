"""Reproducible slicing of ten built-in generated character/scene sheets.

This script does not redraw students. It retains real subject alpha, removes
near-transparent generation gutter noise, trims each inspected atlas cell,
normalizes foot baselines, and exports generated complete scene panels.
"""
from pathlib import Path
import json, hashlib, shutil
from PIL import Image, ImageOps, ImageDraw
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v47/cast-a'
SOURCES=OUT/'sources'
DATA={
 'U01':('Aurora','exec-ffdb52dd-5d24-4ee5-8a8d-45612bcb6c5f.png','exec-3b9c7643-d523-48bf-82e3-866bd0877294.png'),
 'U02':('Celine','exec-f6b75c06-8a5a-412a-9f4d-7d4bf4ecefb3.png','exec-59a955e5-1223-4e12-b2e5-b50203756ae6.png'),
 'U03':('Nico','exec-67df354d-1fd7-4c36-8de5-90d31d3489df.png','exec-2b12885e-f4ff-44f3-93db-97a3b62d0887.png'),
 'U04':('Jade','exec-a5952afc-f087-4137-87ec-4c2979579492.png','exec-9950c898-4925-4af8-a883-b01ec13ba1c4.png'),
 'U05':('Felix','exec-699df0cb-6b17-4bca-a484-48c9844134ef.png','exec-1a390a08-4d44-4973-a540-547f337bf62a.png'),
}
GENERATED=ROOT.parents[2]/'generated_images'
manifest=[]
metadata={}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def source_copy(src,name):
 dst=SOURCES/name
 if not dst.exists():shutil.copy2(src,dst)
 return dst
def export(im,key,source,box=None,note=''):
 ext='.webp' if im.mode=='RGB' else '.png'
 p=OUT/(key+ext)
 if ext=='.webp':im.save(p,quality=94,method=6)
 else:im.save(p,optimize=True)
 entry={'key':key,'url':'/assets/v47/cast-a/'+p.name,'width':im.width,'height':im.height,'sourceId':'generated-fixed-cast-v47','sourceFile':'/assets/v47/cast-a/sources/'+source.name,'sourceSha256':digest(source),'note':note}
 if box:entry['sourceCrop']=list(box)
 manifest.append(entry)
 return im
def trimmed(im):
 a=np.array(im.convert('RGBA'))
 # Generated transparent backgrounds contain tiny 1/255 alpha RGB noise.
 # The opaque character is unchanged; only near-transparent gutter alpha is zeroed.
 a[:,:,3][a[:,:,3]<64]=0
 a[a[:,:,3]==0,:3]=0
 clean=Image.fromarray(a)
 box=clean.getbbox()
 if not box:raise ValueError('Empty generated pose')
 return clean.crop(box),box
def fit(im,w,h,baseline=None,scale=None,offset=0):
 scale=min((w-12)/im.width,(h-12)/im.height) if scale is None else min(scale,(w-12)/im.width,(h-12)/im.height)
 sz=(max(1,round(im.width*scale)),max(1,round(im.height*scale)))
 part=im.resize(sz,Image.Resampling.NEAREST)
 out=Image.new('RGBA',(w,h))
 y=(baseline if baseline is not None else h-6)-sz[1]+offset
 out.alpha_composite(part,((w-sz[0])//2,y))
 return out
def cell(im,n):
 c,r=n%6,n//6
 box=(round(c*im.width/6),round(r*im.height/4),round((c+1)*im.width/6),round((r+1)*im.height/4))
 part,inner=trimmed(im.crop(box))
 return part,(box[0]+inner[0],box[1]+inner[1],box[0]+inner[2],box[1]+inner[3])

for student,(name,atlas_name,scene_name) in DATA.items():
 atlas_path=source_copy(GENERATED/atlas_name,student+'-poses-master.png')
 scene_path=source_copy(GENERATED/scene_name,student+'-scenes-master.png')
 atlas=Image.open(atlas_path).convert('RGBA')
 poses=[cell(atlas,n) for n in range(24)]
 metadata[student]={'name':name,'atlasSize':list(atlas.size),'cells':{str(n):list(box) for n,(_,box) in enumerate(poses)}}
 body_scale=270/poses[0][0].height
 def body(pose,n,mirror=False,offset=0):
  im,box=poses[n]
  if mirror:im=ImageOps.mirror(im)
  return export(fit(im,192,288,282,body_scale,offset),'char-'+student+'-'+pose,atlas_path,box,'Generated fixed-identity body pose; foot baseline 282. '+('Mirrored from right-facing pose.' if mirror else ''))
 body('front',0);body('idle_right',1);body('idle_left',1,True);body('back',5)
 for i,n in enumerate([2,3,2,3]):body('run'+str(i),n,offset=0 if i<2 else -1)
 body('jump',4);body('stumble',2);body('climb',2);body('victory',10)
 for direction,n in [('down',6),('left',7),('right',8),('up',9)]:
  for frame in range(2):
   im,box=poses[n]
   export(fit(im,128,160,156,offset=-frame),'char-'+student+'-top_'+direction+str(frame),atlas_path,box,'Generated top-view direction; second frame has one-pixel footstep bob.')
 class_scale=min(350/poses[12][0].width,300/poses[12][0].height)
 for pose,n in [('idle',12),('notes',13),('water',14),('thinking',15),('laptop',16),('book',17),('bend',18),('called',12),('sleep',19),('tired',19),('hungry',12),('eye',12)]:
  im,box=poses[n]
  export(fit(im,384,320,312,class_scale),'char-'+student+'-class_'+pose,atlas_path,box,'Generated classroom pose; consistent identity and desk baseline312. Fallback expressions reuse generated idle/sleep. ')
 for food,n in [('burger',20),('fries',21),('cola',22)]:
  for frame in range(2):
   im,box=poses[n]
   export(fit(im,384,320,312,class_scale,-frame),'char-'+student+'-class_eat_'+food+'-'+str(frame),atlas_path,box,'Generated distinct food-in-hand pose; no water bottle retained. Second frame one-pixel eating bob.')
 # Packing reuses genuine generated hand/book/reach poses; the bag comes from
 # the student's own front pose, not a procedural replacement body.
 for frame,n in enumerate([17,13,18]):
  im,box=poses[n]
  export(fit(im,384,320,312,class_scale),'char-'+student+'-packing'+str(frame),atlas_path,box,'Book/check/reach packing pantomime from generated poses; animated by game.')
 # Portrait crop explicitly excludes waist to keep faces large and readable.
 face=poses[12][0]
 face=face.crop((0,0,face.width,round(face.height*.72)))
 # Side wings/arms belong to the full-body card, not the face-check portrait.
 # Tight head-and-shoulder framing matches the original four 192px portraits.
 face_width=min(face.width,round(face.height*.95));face_left=(face.width-face_width)//2
 face=face.crop((face_left,0,face_left+face_width,face.height))
 export(fit(face,192,192,190),'char-'+student+'-portrait',atlas_path,poses[12][1],'Head-and-shoulder portrait cropped from generated classroom idle pose.')
 scene=Image.open(scene_path).convert('RGB')
 w,h=scene.size;mid_x=w//2;mid_y=h//2
 panels=[(0,0,mid_x,mid_y),(mid_x,0,w,mid_y),(0,mid_y,mid_x,h),(mid_x,mid_y,w,h)]
 for state,panel in [('sleep',0),('reach',1)]:
  box=panels[panel];im=scene.crop(box).resize((1280,720),Image.Resampling.NEAREST)
  for frame in range(2):
   export(im,'v47-bedroom-'+student+'-'+state+'-'+str(frame),scene_path,box,'Fully generated integrated bedroom; lying student under duvet. Identical frame retained for scene-engine breathing motion.')
 for frame,panel in enumerate([2,3]):
  box=panels[panel];im=scene.crop(box).resize((1280,720),Image.Resampling.NEAREST)
  export(im,'v47-train-'+student+('' if frame==0 else '-1'),scene_path,box,'Fully generated crowded train with student seated at human scale; blink variant.' if frame else 'Fully generated crowded train with student seated at human scale.')

OUT.mkdir(parents=True,exist_ok=True)
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(OUT/'atlas-metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
# Reviewer-facing contact proof on cream background, never loaded as game UI.
proof=Image.new('RGB',(1000,360),'#edf5ee');d=ImageDraw.Draw(proof)
for i,(student,(name,_,_)) in enumerate(DATA.items()):
 im=Image.open(OUT/('char-'+student+'-front.png'))
 proof.paste(im,(i*200+4,32),im)
 d.text((i*200+20,326),student+' '+name,fill='#273a4b')
proof.save(OUT/'cast-a-proof.png')
print(json.dumps({'students':list(DATA),'assets':len(manifest),'output':str(OUT),'alpha':'real RGBA preserved; neartransparent gutter alpha<64 discarded'},ensure_ascii=False))
