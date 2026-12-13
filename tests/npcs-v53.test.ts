import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

test('janitor and kitten-guardian are separate original registered NPCs with real alpha and floor baselines',()=>{
 const rows=JSON.parse(readFileSync('public/assets/v53/npcs/manifest.json','utf8'));
 assert.deepEqual(rows.map((r:{key:string})=>r.key),['v53-event-janitor','v53-event-lost-kitten']);
 assert.equal(new Set(rows.map((r:{runtimeSha256:string})=>r.runtimeSha256)).size,2);
 assert.equal(new Set(rows.map((r:{sourceSha256:string})=>r.sourceSha256)).size,2);
 for(const row of rows){assert.equal(row.width,256);assert.equal(row.height,384);assert.equal(row.baseline,378);assert.match(row.origin,/Original builtin image_gen/);assert.match(row.url,/^\/assets\/v53\/npcs\/[^/]+\.png$/)}
 const output=execFileSync('python',['-c',`import hashlib,json
from PIL import Image
rows=json.load(open('public/assets/v53/npcs/manifest.json'))
for r in rows:
 im=Image.open('public'+r['url']);assert im.mode=='RGBA' and im.size==(256,384)
 a=im.getchannel('A');box=a.getbbox();assert a.getextrema()==(0,255)
 assert box and box[0]>=2 and box[2]<=254 and box[1]>=8 and box[3]==378
 assert a.getpixel((0,0))==0 and a.getpixel((255,383))==0
 assert hashlib.sha256(open('public'+r['url'],'rb').read()).hexdigest()==r['runtimeSha256']
 assert hashlib.sha256(open(r['sourceFile'],'rb').read()).hexdigest()==r['sourceSha256']
 assert Image.open(r['sourceFile']).size[1]>1000
print('2 complete transparent NPCs, no blank placeholders, matching floor anchors')`],{encoding:'utf8'});
 assert.match(output,/2 complete transparent NPCs/);
});
