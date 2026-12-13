"""Normalize generated V4.7 fixed-cast atlases. No drawing/model/API calls.
Sources are immutable. Crop boundaries were checked from actual image positions,
not inferred from a title saying 6x4. Generated low-alpha RGB residue is cleared.
"""
from pathlib import Path
from PIL import Image,ImageOps
import numpy as np,json,hashlib
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v47/cast-b'
SOURCES=OUT/'sources'
ROWS={'U06':[0,260,524,776,1024],'U07':[0,272,528,770,1024],'U08':[0,298,592,812,1024],'U09':[0,290,584,812,1024],'U10':[0,264,516,752,1024]}
entries=[]
metadata={}
def clean(im):
 a=np.array(im.convert('RGBA'));a[a[:,:,3]<20,3]=0;a[a[:,:,3]>=244,3]=255
 return Image.fromarray(a)
def fitted(im,size,limit,baseline=None):
 # thumbnail() never enlarges small generated cells. Normalize the actual alpha
 # crop in both directions so classmates, faces and top-down sprites share scale.
 ratio=min(limit[0]/im.width,limit[1]/im.height)
 im=im.resize((max(1,round(im.width*ratio)),max(1,round(im.height*ratio))),Image.Resampling.NEAREST)
 out=Image.new('RGBA',size);out.alpha_composite(im,((size[0]-im.width)//2,(baseline or size[1]-4)-im.height));return out
for cid,ys in ROWS.items():
 master=SOURCES/f'{cid}-master.png'
 if not master.exists(): continue
 atlas=clean(Image.open(master));cells=[];boxes=[]
 for row in range(4):
  for col in range(6):
   box=(col*256,ys[row],(col+1)*256,ys[row+1]);im=atlas.crop(box);bbox=im.getbbox()
   if not bbox:raise ValueError((cid,row,col,'empty'))
   cells.append(im.crop(bbox));boxes.append([box[0]+bbox[0],box[1]+bbox[1],box[0]+bbox[2],box[1]+bbox[3]])
 metadata[cid]={'source':str(master.relative_to(ROOT/'public')),'sha256':hashlib.sha256(master.read_bytes()).hexdigest(),'actualCrops':boxes}
 def put(pose,im,kind='body'):
  if kind=='class':dest=fitted(im,(384,320),(360,300),316)
  elif kind=='portrait':dest=fitted(im,(192,192),(178,184),188)
  else:dest=fitted(im,(192,288),(180,276),284)
  file=f'{cid}-{pose}.png';dest.save(OUT/file)
  entries.append({'key':f'char-{cid}-{pose}','url':f'/assets/v47/cast-b/{file}','width':dest.width,'height':dest.height,'sourceId':f'generated-fixed-cast-{cid}-v47','note':'Normalized hand-authored crop of generated raster pose; no DIY rig.'})
 for pose,index in [('front',0),('idle_right',1),('run0',2),('run1',3),('run2',2),('run3',3),('jump',4),('back',5),('stumble',10),('victory',11)]:put(pose,cells[index])
 put('idle_left',ImageOps.mirror(cells[1]))
 # Portrait uses the front head crop, stopping at the shoulders in native pixels.
 front=cells[0];put('portrait',front.crop((0,0,front.width,int(front.height*.46))),'portrait')
 for direction,index in [('down',6),('up',7 if cid!='U06' else 5),('left',8),('right',9)]:
  for frame in [0,1]:put(f'top_{direction}{frame}',cells[index])
 for pose,index in [('idle',12),('notes',13),('water',14),('thinking',15),('laptop',16),('book',17),('bend',21),('called',15),('sleep',21),('tired',21),('hungry',15)]:put('class_'+pose,cells[index],'class')
 for food,index in [('burger',18),('fries',19),('cola',20)]:
  for frame in [0,1]:put(f'class_eat_{food}-{frame}',cells[index],'class')
 for frame,index in [(0,12),(1,13),(2,17)]:put('packing'+str(frame),cells[index],'class')
 # Reusable genuine lying poses for documentation and scene compositing.
 for pose,index in [('lying_sleep',22),('lying_reach',23)]:
  file=f'{cid}-{pose}.png';cells[index].save(OUT/file)
  entries.append({'key':f'char-{cid}-{pose}','url':f'/assets/v47/cast-b/{file}','width':cells[index].width,'height':cells[index].height,'sourceId':f'generated-fixed-cast-{cid}-v47'})
OUT.joinpath('sprite-manifest.json').write_text(json.dumps(entries,indent=2)+'\n')
OUT.joinpath('crop-metadata.json').write_text(json.dumps(metadata,indent=2)+'\n')
# Complete generated scene boards. Their actual panel boundaries and 16:9 trims
# are recorded explicitly; no proportional stretching or character overlays.
scene_crops={}
for cid in ROWS:
 src=SOURCES/f'{cid}-scene-master.png'
 if not src.exists():continue
 board=Image.open(src).convert('RGB')
 if cid=='U06':
  boxes={'sleep0':(0,125,788,568),'sleep1':(0,125,788,568),'reach0':(0,790,788,1233),'reach1':(0,790,788,1233),'train':(0,1415,788,1858)}
 else:
  boxes={'sleep0':(0,40,768,472),'sleep1':(0,552,768,984),'reach0':(768,40,1536,472),'reach1':(768,40,1536,472),'train':(768,552,1536,984)}
 scene_crops[cid]={'source':str(src.relative_to(ROOT/'public')),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'actualCrops':boxes}
 for state,box in boxes.items():
  im=board.crop(box).resize((1280,720),Image.Resampling.NEAREST)
  if state=='train':key=f'v47-train-{cid}';file=f'{cid}-train.webp'
  else:
   pose=state[:-1];frame=state[-1];key=f'v47-bedroom-{cid}-{pose}-{frame}';file=f'{cid}-bedroom-{pose}-{frame}.webp'
  im.save(OUT/file,quality=94,method=6)
  entries.append({'key':key,'url':f'/assets/v47/cast-b/{file}','width':1280,'height':720,'sourceId':f'generated-integrated-scene-{cid}-v47','sourceFile':str(src.relative_to(ROOT/'public')),'sourceCrop':list(box),'integratedCharacter':True,'note':'Complete generated scene, mechanically split/cropped; no pasted hero.'})
OUT.joinpath('scene-crop-metadata.json').write_text(json.dumps(scene_crops,indent=2)+'\n')
OUT.joinpath('manifest.json').write_text(json.dumps(entries,indent=2)+'\n')
print(json.dumps({'sprites':sum(x['key'].startswith('char-') for x in entries),'completeScenes':sum(x['key'].startswith('v47-') for x in entries),'total':len(entries)}))
