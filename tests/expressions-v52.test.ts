import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

test('all fourteen approved students have three distinct registered large dialogue busts with consistent anchors and real alpha',()=>{
 const rows=JSON.parse(readFileSync('public/assets/v52/expressions/manifest.json','utf8'));
 const ids=['M01','F01','M02','F02',...Array.from({length:10},(_,i)=>'U'+String(i+1).padStart(2,'0'))];
 assert.equal(rows.length,42);assert.equal(new Set(rows.map((r:{key:string})=>r.key)).size,42);
 for(const id of ids){const portraits=rows.filter((r:{key:string})=>r.key.startsWith(`v52-portrait-${id}-`));assert.equal(portraits.length,3,id);assert.equal(new Set(portraits.map((r:{scale:number})=>r.scale)).size,1,id);for(const emotion of ['happy','worried','determined']){const r=portraits.find((p:{emotion:string})=>p.emotion===emotion);assert.ok(r);assert.equal(r.width,256);assert.equal(r.height,320);assert.equal(r.baseline,310);assert.equal(r.sourceCrop.length,4);assert.match(r.origin,/Original builtin image_gen/);assert.match(r.url,new RegExp(`/assets/v52/expressions/${id}-${emotion}\\.png$`));}}
 const report=execFileSync('python',['-c',`import json,hashlib
from PIL import Image,ImageChops
rows=json.load(open('public/assets/v52/expressions/manifest.json'))
identities={}
for r in rows:
 im=Image.open('public'+r['url']);assert im.mode=='RGBA' and im.size==(256,320),r['key']
 a=im.getchannel('A');b=a.getbbox();assert a.getextrema()==(0,255) and b and b[1]>=16 and b[3]==310,r['key']
 assert b[0]>=7 and b[2]<=249,r['key']
 assert hashlib.sha256(open('public'+r['url'],'rb').read()).hexdigest()==r['runtimeSha256']
 identities.setdefault(r['sourceId'],[]).append(im)
for identity,images in identities.items():
 assert len({hashlib.sha256(im.tobytes()).hexdigest() for im in images})==3,identity
 for a,b in zip(images,images[1:]):
  # The face/upper-torso region changes too, rather than only a detached sticker.
  diff=ImageChops.difference(a,b).crop((30,16,226,232));assert diff.getbbox(),identity
print('42 true-alpha busts, 14 identities, 3 distinct expressions each')`],{encoding:'utf8'});
 assert.match(report,/42 true-alpha busts/);
});
