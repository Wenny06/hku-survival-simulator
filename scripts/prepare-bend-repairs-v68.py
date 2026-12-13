"""Normalize the three reviewed complete bend sprites and update their aliases.

Requires the named built-in image_gen source PNGs in workspace/generated_images.
Old source images are preserved. ImageMagick only crops empty outer margins,
resamples with nearest-neighbour and pads to the existing 384x320 game canvas.
"""
from pathlib import Path
from PIL import Image
import json,hashlib,subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
SOURCES={
'U01':('exec-9df300e2-56ae-435e-8d8d-698674e3ab87.png',(183,36,1069,1103)),
'U02':('exec-c1a5841f-03da-4d57-93aa-19b859ca5387.png',(257,64,1074,1109)),
'U03':('exec-e1e0950f-e6d7-4c78-9d0f-cb2ab2085f72.png',(242,62,1043,1093)),
}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def integrate():
 out=ROOT/'public/assets/v68/poses';out.mkdir(parents=True,exist_ok=True)
 provenance={};bounds={}
 for char,(name,rect) in SOURCES.items():
  source=ROOT.parents[2]/'generated_images'/name;dest=out/f'{char}-class_bend.png';l,t,r,b=rect
  subprocess.run(['magick',str(source),'-crop',f'{r-l}x{b-t}+{l}+{t}','+repage','-filter','point','-resize','320x300>','-background','none','-gravity','south','-extent','384x312','-gravity','north','-extent','384x320','-define','png:color-type=6',str(dest)],check=True)
  im=Image.open(dest).convert('RGBA');a=np.asarray(im)[:,:,3];yy,xx=np.where(a>0);left,top,right,bottom=int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1);hb=top+round((bottom-top)*.32);yy,xx=np.where((a>0)&(np.indices(a.shape)[0]<hb))
  url='/assets/v68/poses/'+dest.name;bounds[url]=[384,320,left,top,right,bottom,int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)]
  old=ROOT/f'public/assets/v47/cast-a/char-{char}-class_bend.png'
  provenance[char]={'generatedSource':name,'generatedSHA256':sha(source),'sourceClip':[l,t,r-l,b-t],'url':url,'runtimeSHA256':sha(dest),'runtimeSize':[384,320],'previousSourceURL':'/assets/v47/cast-a/'+old.name,'previousSourceSHA256':sha(old),'retainedBoundsPixels':bounds[url],'action':'Complete awake crouch reaching for a yellow pencil, preserving both legs, both shoes and the character identity.','mode':'built-in image_gen transparent edit using identity front and complete U05 pencil-reach reference'}
 (out/'provenance.json').write_text(json.dumps(provenance,indent=2)+'\n')
 manifest=ROOT/'public/assets/v47/cast-a/manifest.json';entries=json.loads(manifest.read_text());changed=[]
 for entry in entries:
  for char in SOURCES:
   if entry['key'] in [f'char-{char}-class_bend',f'char-{char}-packing2']:
    entry.update(url=provenance[char]['url'],width=384,height=320,sourceId=f'generated-complete-bend-{char}-v68',note='Full crouch with complete legs and shoes. Repairs the old truncated pencil-reach image and its packing alias only.',provenanceFile='/assets/v68/poses/provenance.json')
    for field in ['sourceFile','sourceSha256','sourceCrop']:entry.pop(field,None)
    changed.append(entry['key'])
 assert len(changed)==6,changed
 manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
 ts=ROOT/'src/sprite-crop-v63.ts';s=ts.read_text();marker='function sourcePath(url:string):string {'
 insert='/** Complete V6.8 floor poses share the same near-head alpha-bound contract. */\nconst REPAIRED_BEND_PIXELS_V68:Record<string,PixelBounds>='+json.dumps(bounds,separators=(',',':'))+';\nObject.assign(CORRECTED_PIXELS,REPAIRED_BEND_PIXELS_V68);\nexport const REPAIRED_BEND_URLS_V68=Object.freeze(Object.keys(REPAIRED_BEND_PIXELS_V68));\n'
 assert marker in s
 start=s.find('/** Complete V6.8 floor poses')
 if start>=0:s=s[:start]+insert+s[s.index(marker,start):]
 else:s=s.replace(marker,insert+marker)
 ts.write_text(s)
 print(json.dumps({'replacedKeys':changed,'bounds':bounds}))
if __name__=='__main__':integrate()
