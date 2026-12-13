"""Normalize user-requested web IP images into equal 4:5 reveal/silhouette cards.

Mechanical image processing only. This script does not generate character artwork.
Original downloaded bytes stay in public/assets/v3/ip/sources/.
"""
from collections import deque
from pathlib import Path
import hashlib,json
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v3/ip'
SRC=OUT/'sources'
ROWS=[
 ('labubu','Labubu','拉布布','Designer toys','潮玩','labubu.jpg','https://prod-america-res.popmart.com/default/20240703_182402_236712____the-monsters-flip-with-me-vinyl-plush-doll-plush-toys-pop-mart-us-1_____1200x1200.jpg','https://www.popmart.com/us/products/1371','edge-white'),
 ('cinnamoroll','Cinnamoroll','大耳狗','Sanrio','三丽鸥','cinnamoroll.png','https://www.sanrio.co.jp/wp-content/uploads/2022/06/list-cinnamon.png','https://www.sanrio.co.jp/characters/cinnamon/','source-alpha'),
 ('kuromi','Kuromi','酷洛米','Sanrio','三丽鸥','kuromi-0.png','https://www.sanrio.co.jp/wp-content/uploads/2022/06/list-kuromi.png','https://www.sanrio.co.jp/characters/kuromi/','source-alpha'),
 ('hello-kitty','Hello Kitty','凯蒂猫','Sanrio','三丽鸥','hello-kitty.png','https://www.sanrio.co.jp/wp-content/uploads/2022/06/list-hellokitty.png','https://www.sanrio.co.jp/characters/hellokitty/','source-alpha'),
 ('pompompurin','Pompompurin','布丁狗','Sanrio','三丽鸥','pompompurin-0.png','https://www.sanrio.co.jp/wp-content/uploads/2022/06/list-pompompurin.png','https://www.sanrio.co.jp/characters/pompompurin/','source-alpha'),
 ('my-melody','My Melody','美乐蒂','Sanrio','三丽鸥','mymelody-0.png','https://www.sanrio.co.jp/wp-content/uploads/2022/06/list-mymelody.png','https://www.sanrio.co.jp/characters/mymelody/','source-alpha'),
 ('pikachu','Pikachu','皮卡丘','Pokémon','宝可梦','pikachu.png','https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full/025.png','https://www.pokemon.com/us/pokedex/pikachu','source-alpha'),
 ('pooh','Winnie the Pooh','维尼熊','Disney','迪士尼','pooh.png','https://pngimg.com/uploads/winnie_pooh/winnie_pooh_PNG37627.png','https://pngimg.com/images/heroes/winnie_pooh','source-alpha'),
 ('spider-man','Spider-Man','蜘蛛侠','Marvel','漫威','spider-man.png','https://pngimg.com/uploads/spider_man/spider_man_PNG1.png','https://pngimg.com/image/28883','source-alpha'),
 ('stitch','Stitch','史迪仔','Disney','迪士尼','stitch.png','https://pngimg.com/uploads/stitch/stitch_PNG71.png','https://pngimg.com/images/disney/stitch','source-alpha'),
 ('milk-frog','Milk Frog (Naiwa)','奶蛙','Internet memes','网络热梗','s033.webp','https://cdn.naiwa.meme/thumbs/stickers/s033.webp','https://naiwa.meme/wiki/naiwa/','source-alpha'),
 ('capylulu','CapyLulu','水豚噜噜','Internet memes','网络热梗','capylulu-x.jpeg','https://pbs.twimg.com/profile_images/1986076137269919744/h_WvdPRC.jpg','https://x.com/Capy_LuLu','yellow-foreground'),
]

def flood(mask,seeds):
 h,w=mask.shape;seen=np.zeros((h,w),dtype=bool);todo=deque()
 for x,y in seeds:
  if 0<=x<w and 0<=y<h and mask[y,x] and not seen[y,x]:seen[y,x]=True;todo.append((x,y))
 while todo:
  x,y=todo.popleft()
  for nx,ny in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
   if 0<=nx<w and 0<=ny<h and mask[ny,nx] and not seen[ny,nx]:seen[ny,nx]=True;todo.append((nx,ny))
 return seen

def connected(mask):
 h,w=mask.shape;seen=np.zeros((h,w),dtype=bool);parts=[]
 for y,x in np.argwhere(mask):
  if seen[y,x]:continue
  todo=deque([(int(x),int(y))]);seen[y,x]=True;pixels=[]
  while todo:
   px,py=todo.popleft();pixels.append((px,py))
   for nx,ny in [(px-1,py),(px+1,py),(px,py-1),(px,py+1)]:
    if 0<=nx<w and 0<=ny<h and mask[ny,nx] and not seen[ny,nx]:seen[ny,nx]=True;todo.append((nx,ny))
  parts.append(pixels)
 return sorted(parts,key=len,reverse=True)

def extract(im,method):
 im=im.convert('RGBA');a=np.asarray(im);h,w=a.shape[:2]
 edges=[(x,0) for x in range(w)]+[(x,h-1) for x in range(w)]+[(0,y) for y in range(h)]+[(w-1,y) for y in range(h)]
 if method=='edge-white':
  rgb=a[:,:,:3].astype('int16');near=(rgb.min(axis=2)>208)&((rgb.max(axis=2)-rgb.min(axis=2))<42)
  bg=flood(near,edges);alpha=np.where(bg,0,255).astype('uint8');im.putalpha(Image.fromarray(alpha))
  # Keep only the main connected product, rejecting tiny detached floor noise.
  parts=connected(alpha>0);keep=np.zeros((h,w),dtype='uint8')
  if parts:
   for x,y in parts[0]:keep[y,x]=255
  im.putalpha(Image.fromarray(keep))
 elif method=='yellow-foreground':
  rgb=a[:,:,:3].astype('float32');r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
  yellow=(r>125)&(g>70)&(r>b*1.18)&(g>b*1.08)&(r>g*.98)
  roi=np.zeros_like(yellow);roi[25:380,65:378]=True;yellow&=roi
  mask=Image.fromarray((yellow*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
  parts=connected(np.asarray(mask)>0);keep=np.zeros((h,w),dtype=bool)
  for part in parts:
   if len(part)<220:continue
   # Main body and orange on top; reject any yellow background flecks.
   cx=sum(p[0] for p in part)/len(part);cy=sum(p[1] for p in part)/len(part)
   if len(part)>1500 or (160<cx<235 and 25<cy<75):
    for x,y in part:keep[y,x]=True
  outline=Image.new('L',(w,h));pen=ImageDraw.Draw(outline)
  # Region masks reject grass/sky while preserving the photographed face/body.
  for bounds in [(105,81,331,273),(102,84,151,145),(281,89,325,148),(117,225,318,352),(79,226,139,307),(293,215,368,306),(120,311,193,366),(241,309,308,366),(166,28,232,80)]:pen.ellipse(bounds,fill=255)
  keep &= np.asarray(outline)>0
  outside=flood(~keep,edges);keep=~outside
  alpha=Image.fromarray((keep*255).astype('uint8')).filter(ImageFilter.MaxFilter(3));im.putalpha(alpha)
 return im

manifest=[]
for id,en,zh,cat,catzh,file,url,page,method in ROWS:
 source=SRC/file
 if not source.is_file():raise FileNotFoundError(source)
 im=extract(Image.open(source),method);bounds=im.getchannel('A').point(lambda a:255 if a>60 else 0).getbbox()
 if not bounds:raise ValueError(id+' empty foreground')
 im=im.crop(bounds);scale=min(272/im.width,334/im.height);im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.NEAREST if id=='milk-frog' else Image.Resampling.LANCZOS)
 xy=((320-im.width)//2,366-im.height)
 reveal=Image.new('RGBA',(320,400));reveal.alpha_composite(im,xy)
 silhouette=Image.new('RGBA',(320,400));silhouette.putalpha(reveal.getchannel('A').point(lambda a:255 if a>=80 else 0))
 reveal.save(OUT/(id+'-reveal.png'),optimize=True);silhouette.save(OUT/(id+'-silhouette.png'),optimize=True)
 manifest.append({'id':id,'names':{'en':en,'zh':zh},'category':{'en':cat,'zh':catzh},'width':320,'height':400,'silhouetteUrl':'/assets/v3/ip/'+id+'-silhouette.png','revealUrl':'/assets/v3/ip/'+id+'-reveal.png','source_url':url,'source_page':page,'source_file':'/assets/v3/ip/sources/'+file,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'source_crop':list(bounds),'content_bounds':[xy[0],xy[1],xy[0]+im.width,xy[1]+im.height],'processing':method+'; transparent foreground bounds crop; contain within 272x334; equal 320x400 canvas; silhouette uses foreground alpha only','retrieved_on':'2026-12-12','license_status':'Character copyright retained by its respective owner; no redistribution license was independently verified.'})
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
proof=Image.new('RGB',(4*320,3*240),'#edf5ee');d=ImageDraw.Draw(proof)
for i,row in enumerate(manifest):
 x=(i%4)*320;y=(i//4)*240
 for j,field in enumerate(['silhouetteUrl','revealUrl']):
  im=Image.open(ROOT/('public'+row[field]));im=im.resize((160,200),Image.Resampling.LANCZOS);proof.paste(im,(x+j*160,y),im)
 d.text((x+12,y+211),row['names']['en'],fill='#203e50')
proof.save(OUT/'contact-proof.webp',quality=94)
(ROOT/'docs/ip-sources-v3.json').write_text(json.dumps({'retrieved_on':'2026-12-12 (Hong Kong)','runtime_count':len(manifest),'cards':manifest,'identity_references':{'milk-frog':['https://m.dutenews.com/n/article/60130922','https://news.southcn.com/node_08203b6b14/5c38574ae9.shtml','https://naiwa.meme/wiki/naiwa/'],'capylulu':['https://www.chinalicensingexpo.com/cn/product/Cartoon-Animation-1849','https://www.ip365x.com/ip/info/1849'],'current_sanrio_ranking':'https://corporate.sanrio.co.jp/en/news/20260628_03.html'},'note':'Mixed official and third-party web imagery, not generated replacement IP drawings. No remote runtime requests.'},ensure_ascii=False,indent=2)+'\n')
print('Prepared',len(manifest),'pairs of 320x400 cards.')
