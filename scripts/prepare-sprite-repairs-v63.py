"""Build explicit render-clip metadata and normalize five newly generated poses.

Existing v47/v49/v50 image bytes are never edited. Only the five v63 poses are
normalized, using ImageMagick nearest-neighbour resampling of generated art.
"""
from pathlib import Path
import hashlib
import json
import subprocess
from PIL import Image
import numpy as np
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / 'public'
CLIPS = {}

def add(cast, char, poses, rect):
    for pose in poses.split():
        name = ('char-' if cast == 'a' else '') + char + '-' + pose + '.png'
        CLIPS[f'/assets/v47/cast-{cast}/{name}'] = list(rect)

# Reviewed against the complete sprite, not a rule that removes small parts.
add('a','U01','class_thinking',(0,0,315,320))
add('a','U01','class_eat_cola-0 class_eat_cola-1',(0,0,320,320))
add('a','U01','class_eat_burger-0 class_eat_burger-1',(60,0,324,320))
add('a','U02','class_eat_burger-0 class_eat_burger-1',(78,0,306,320))
add('a','U02','class_eat_cola-0 class_eat_cola-1',(0,0,291,320))
add('a','U02','class_thinking',(0,0,305,320))
add('a','U03','class_book packing0 class_laptop',(0,20,384,300))
add('a','U03','class_eat_cola-0 class_eat_cola-1 class_thinking',(0,0,300,320))
add('a','U03','top_down0 top_down1 top_left0 top_left1',(0,20,128,140))
add('a','U04','class_book packing0 class_laptop',(0,35,384,285))
add('a','U04','class_eat_cola-0 class_eat_cola-1',(0,0,275,320))
add('a','U04','class_eat_fries-0 class_eat_fries-1',(0,0,305,320))
add('a','U04','class_sleep class_tired',(66,0,318,320))
add('a','U04','class_thinking',(0,0,280,320))
add('a','U04','class_eat_burger-0 class_eat_burger-1',(72,0,312,320))
add('a','U04','top_down0 top_down1 top_left0 top_left1 top_right0 top_right1',(0,20,128,140))
add('a','U04','victory',(0,0,180,288))
add('a','U05','class_bend packing2',(0,0,312,320))
add('a','U05','class_eat_cola-0 class_eat_cola-1',(0,0,298,320))
add('a','U05','class_thinking',(0,0,300,320))
add('a','U05','class_book packing0',(71,0,313,320))
add('a','U05','class_eat_burger-0 class_eat_burger-1',(0,0,312,320))
add('b','U07','lying_sleep',(0,0,225,144))
add('b','U08','class_sleep class_tired',(0,0,315,320))
add('b','U08','class_called class_hungry class_thinking class_eat_cola-0 class_eat_cola-1',(0,0,320,320))
add('b','U08','lying_sleep',(0,0,212,139))
add('b','U09','class_sleep class_tired',(0,0,310,320))
add('b','U09','class_called class_hungry class_thinking class_eat_cola-0 class_eat_cola-1',(0,0,320,320))
add('b','U09','lying_sleep',(0,0,185,122))

GENERATED = {
 'U06':('exec-a75458f5-1094-4c93-a61c-02908178bc30.png',(283,97,1029,1071)),
 'U07':('exec-35b359f3-d647-4660-9a64-76579f10c118.png',(287,68,1068,1075)),
 'U08':('exec-13645ae3-95b2-4927-8c44-192e689b17f8.png',(290,86,1038,1067)),
 'U09':('exec-6bb97f67-4b31-4c08-9a8a-7a89f3e31677.png',(236,28,1109,1106)),
 'U10':('exec-4b4258f2-e71e-4893-a230-1c8a435aeabc.png',(274,36,1127,1105)),
}

def alpha_pixels(url, clip=None):
    image = Image.open(PUB / url.lstrip('/')).convert('RGBA')
    alpha = np.array(image)[:,:,3]
    if clip:
        x,y,w,h=clip
        assert x>=0 and y>=0 and x+w<=image.width and y+h<=image.height,(url,clip,image.size)
        retained=np.zeros_like(alpha);retained[y:y+h,x:x+w]=alpha[y:y+h,x:x+w];alpha=retained
    ys,xs=np.where(alpha>0)
    left,top,right,bottom=int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)
    head_bottom=top+max(1,round((bottom-top)*.32))
    hy,hx=np.where((alpha>0)&(np.indices(alpha.shape)[0]<head_bottom))
    return [image.width,image.height,left,top,right,bottom,int(hx.min()),int(hy.min()),int(hx.max()+1),int(hy.max()+1)]

def normalize_generated():
    generated_dir=ROOT.parents[2]/'generated_images'
    output=PUB/'assets/v63/poses';output.mkdir(parents=True,exist_ok=True)
    provenance={}
    for char,(filename,(l,t,r,b)) in GENERATED.items():
        source=generated_dir/filename
        dest=output/f'{char}-class_bend.png'
        subprocess.run(['magick',str(source),'-crop',f'{r-l}x{b-t}+{l}+{t}','+repage','-filter','point','-resize','320x300>','-background','none','-gravity','south','-extent','384x312','-gravity','north','-extent','384x320','-define','png:color-type=6',str(dest)],check=True)
        provenance[char]={'generatedSource':filename,'generatedSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceClip':[l,t,r-l,b-t],'url':f'/assets/v63/poses/{dest.name}','runtimeSHA256':hashlib.sha256(dest.read_bytes()).hexdigest(),'runtimeSize':[384,320],'action':'Awake three-quarter crouch reaching down for a yellow pencil; both eyes open, complete limbs and shoes.'}
    (output/'provenance.json').write_text(json.dumps(provenance,indent=2)+'\n')
    for name in ['manifest.json','sprite-manifest.json']:
        path=PUB/'assets/v47/cast-b'/name
        entries=json.loads(path.read_text())
        for entry in entries:
            if entry['key'] in {f'char-{char}-class_bend' for char in GENERATED}:
                char=entry['key'].split('-')[1]
                entry.update(url=f'/assets/v63/poses/{char}-class_bend.png',width=384,height=320,sourceId=f'generated-correct-bend-{char}-v63',note='New generated awake pencil-reach pose; preserves original character identity. Replaces the incorrect sleeping pose only.')
        path.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')

def build_metadata():
    keys={}
    for path in (PUB/'assets').rglob('*manifest.json'):
        try: entries=json.loads(path.read_text())
        except (ValueError,UnicodeDecodeError): continue
        if not isinstance(entries,list): continue
        for entry in entries:
            if isinstance(entry,dict) and entry.get('url') in CLIPS:
                keys[entry['key']]=entry['url']
    pixels={url:alpha_pixels(url,clip) for url,clip in CLIPS.items()}
    for char in GENERATED:
        url=f'/assets/v63/poses/{char}-class_bend.png';pixels[url]=alpha_pixels(url)
    # Verify every deliberate clip retains the entire connected character,
    # including food, limbs, bags and hats. Disconnected Z/gesture art survives.
    evidence=[]
    for url,clip in CLIPS.items():
        image=Image.open(PUB/url.lstrip('/')).convert('RGBA');a=np.array(image)[:,:,3]>32
        labels,n=ndimage.label(ndimage.binary_dilation(a,iterations=2))
        counts=np.bincount(labels[a]);counts[0]=0;label=int(counts.argmax())
        ys,xs=np.where(a&(labels==label));x,y,w,h=clip
        assert xs.min()>=x and xs.max()<x+w and ys.min()>=y and ys.max()<y+h,(url,'clip cuts character')
        mask=np.zeros_like(a);mask[y:y+h,x:x+w]=True
        removed=int(np.count_nonzero(a&~mask));assert removed>0,(url,'empty clip')
        evidence.append({'url':url,'clip':clip,'sourceSHA256':hashlib.sha256((PUB/url.lstrip('/')).read_bytes()).hexdigest(),'removedOpaquePixels':removed,'retainedMainComponentPixels':int(counts[label]),'retainedBoundsPixels':pixels[url][2:6]})
    (ROOT/'docs/sprite-crop-evidence-v63.json').write_text(json.dumps(evidence,indent=2)+'\n')
    prefix='''/** Audited render-only source clips. Existing source rasters stay unchanged.
 * Coordinates remain in each original canvas; callers must not tight-fit them.
 */
export interface SpriteSourceClip { x:number; y:number; width:number; height:number }
export interface CorrectedSpriteBounds { x:number; y:number; width:number; height:number; sourceWidth:number; sourceHeight:number }
type PixelBounds=readonly [number,number,number,number,number,number,number,number,number,number];
'''
    source=prefix+'const CLIP_PIXELS:Record<string,readonly [number,number,number,number]>='+json.dumps(CLIPS,separators=(',',':'))+';\n'
    source+='const KEY_URLS:Record<string,string>='+json.dumps(keys,separators=(',',':'))+';\n'
    source+='const CORRECTED_PIXELS:Record<string,PixelBounds>='+json.dumps(pixels,separators=(',',':'))+';\n'
    source+='''function sourcePath(url:string):string {
 const path=url.replace(/^[a-z][a-z0-9+.-]*:\\/\\/[^/]+/i,'').split(/[?#]/,1)[0];
 try{return decodeURIComponent(path)}catch{return path}
}
export const AUDITED_SPRITE_CLIP_URLS=Object.freeze(Object.keys(CLIP_PIXELS));
export const CORRECTED_BEND_URLS=Object.freeze(Object.keys(CORRECTED_PIXELS).filter(url=>url.startsWith('/assets/v63/poses/')));
export function spriteClipForURL(url:string):SpriteSourceClip|null {
 const p=CLIP_PIXELS[sourcePath(url)];return p?{x:p[0],y:p[1],width:p[2],height:p[3]}:null;
}
export function spriteClipForKey(key:string):SpriteSourceClip|null {
 const url=KEY_URLS[key];return url?spriteClipForURL(url):null;
}
/** Retained silhouette/head band in original-canvas normalized coordinates. */
export function correctedSpriteBoundsForURL(url:string,head=false):CorrectedSpriteBounds|null {
 const p=CORRECTED_PIXELS[sourcePath(url)];if(!p)return null;
 const i=head?6:2;return {x:p[i]/p[0],y:p[i+1]/p[1],width:(p[i+2]-p[i])/p[0],height:(p[i+3]-p[i+1])/p[1],sourceWidth:p[0],sourceHeight:p[1]};
}
'''
    (ROOT/'src/sprite-crop-v63.ts').write_text(source)
    print(f'{len(CLIPS)} audited URL clips, {len(keys)} key aliases, {len(pixels)} bounds overrides')

if __name__=='__main__':
    normalize_generated()
    build_metadata()
