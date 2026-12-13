import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {PROFESSOR_MIC_KEYS} from '../src/game/professor-mic-v54.ts';

test('the four microphone expressions are original consistent true-alpha bust assets',()=>{
 const rows=JSON.parse(readFileSync('public/assets/v54/professor/manifest.json','utf8'));
 assert.deepEqual(rows.map((r:{key:string})=>r.key),[...PROFESSOR_MIC_KEYS]);
 assert.equal(new Set(rows.map((r:{runtimeSha256:string})=>r.runtimeSha256)).size,4);
 assert.equal(new Set(rows.map((r:{scale:number})=>r.scale)).size,1);
 for(const r of rows){
  assert.equal(r.width,256);assert.equal(r.height,320);assert.equal(r.baseline,310);
  assert.equal(r.portraitKind,'bust');assert.match(r.origin,/Original builtin image_gen/);
  assert.match(r.url,/^\/assets\/v54\/professor\/prof-mic-[0-3]\.png$/);
 }
 const report=execFileSync('python',['-c',`import json,hashlib
from PIL import Image,ImageChops
rows=json.load(open('public/assets/v54/professor/manifest.json'))
portraits=[]
for r in rows:
 im=Image.open('public'+r['url']);assert im.mode=='RGBA' and im.size==(256,320),r['key']
 a=im.getchannel('A');b=a.getbbox();assert a.getextrema()==(0,255) and b and b[1]>=16 and b[3]==310,r['key']
 assert b[0]>=7 and b[2]<=249,r['key']
 assert list(b)==r['alphaBounds']
 assert hashlib.sha256(open('public'+r['url'],'rb').read()).hexdigest()==r['runtimeSha256']
 source=Image.open(r['sourceFile']);assert source.mode=='RGBA' and min(source.size)>1000
 assert hashlib.sha256(open(r['sourceFile'],'rb').read()).hexdigest()==r['sourceSha256']
 portraits.append(im)
for i,a in enumerate(portraits):
 for b in portraits[i+1:]:
  assert ImageChops.difference(a,b).crop((70,60,220,220)).getbbox()
print('4 distinct original alpha professor busts; common scale and baseline')`],{encoding:'utf8'});
 assert.match(report,/4 distinct original alpha professor busts/);
});
