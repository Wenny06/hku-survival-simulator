import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {REPAIRED_BEND_URLS_V68,correctedSpriteBoundsForURL,spriteClipForURL} from '../src/sprite-crop-v63.ts';
import {worldSpriteThoughtAnchor} from '../src/world-thought-v61.ts';
import {placeThought} from '../src/thought-anchor-v61.ts';

const provenance=JSON.parse(readFileSync(new URL('../public/assets/v68/poses/provenance.json',import.meta.url),'utf8'));
const root=new URL('../public',import.meta.url).pathname;
const entries=JSON.parse(readFileSync(root+'/assets/v47/cast-a/manifest.json','utf8'));
const sha=(data:Buffer)=>createHash('sha256').update(data).digest('hex');
const ids=['U01','U02','U03'];

test('three formerly knee-cropped pencil reaches and their identical packing aliases use complete corrected art',()=>{
 assert.equal(REPAIRED_BEND_URLS_V68.length,3);
 for(const id of ids){
  const p=provenance[id],url=`/assets/v68/poses/${id}-class_bend.png`;
  assert.equal(p.url,url);assert.ok(REPAIRED_BEND_URLS_V68.includes(url));
  for(const action of ['class_bend','packing2']){
   const entry=entries.find((e:{key:string})=>e.key===`char-${id}-${action}`);
   assert.equal(entry.url,url);assert.equal(entry.width,384);assert.equal(entry.height,320);
   assert.equal(entry.provenanceFile,'/assets/v68/poses/provenance.json');assert.equal(entry.sourceFile,undefined,'new art must not retain old-master provenance');
  }
  for(const action of ['class_sleep','class_idle','front','packing0','packing1'])assert.ok(entries.find((e:{key:string})=>e.key===`char-${id}-${action}`).url.startsWith('/assets/v47/cast-a/'));
  assert.equal(sha(readFileSync(root+p.previousSourceURL)),p.previousSourceSHA256,'original asset retained');
  assert.equal(sha(readFileSync(root+url)),p.runtimeSHA256,'reviewed complete anatomy retained');
  assert.notEqual(p.previousSourceSHA256,p.runtimeSHA256);
  const bytes=readFileSync(root+url);assert.equal(bytes.readUInt32BE(16),384);assert.equal(bytes.readUInt32BE(20),320);assert.equal(bytes[25],6);
  assert.equal(spriteClipForURL(url),null,'complete source needs no fragment crop');
 }
});

test('new full-body sprites retain transparent margins and exact silhouette/head metadata',()=>{
 for(const id of ids){
  const p=provenance[id],url=p.url,b=correctedSpriteBoundsForURL(url)!,h=correctedSpriteBoundsForURL(url,true)!;
  assert.ok(b&&h);assert.equal(b.sourceWidth,384);assert.equal(b.sourceHeight,320);
  const measured=JSON.parse(execFileSync('python',['-c',`from PIL import Image\nimport json,numpy as np\na=np.asarray(Image.open(${JSON.stringify(root+url)}).convert('RGBA'))[:,:,3]\ny,x=np.where(a>0)\nl,t,r,b=int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)\nhb=t+round((b-t)*.32)\ny,x=np.where((a>0)&(np.indices(a.shape)[0]<hb))\nprint(json.dumps([384,320,l,t,r,b,int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)]))`],{encoding:'utf8'}));
  assert.deepEqual(measured,p.retainedBoundsPixels);
  assert.ok(b.x*384>=8&&b.y*320>=8,'head and accessories have top/side clearance');
  assert.ok((b.y+b.height)*320<=312,'all limbs/shoes/pencil have bottom clearance');
  assert.ok(h.x>=b.x&&h.x+h.width<=b.x+b.width+1e-8&&h.y>=b.y&&h.y+h.height<=b.y+b.height);
 }
});

test('corrected crouches keep thoughts beside the actual new head without covering the character',()=>{
 for(const id of ids){
  const anchor=worldSpriteThoughtAnchor({url:provenance[id].url,x:240,y:567,width:240,height:200,originX:.5,originY:1});assert.ok(anchor,id);
  const bubble=placeThought({...anchor,bubbleSize:{width:260,height:90}});assert.ok(bubble,id);assert.ok(bubble.headDistance<=30);
  const a=anchor.heroRect;assert.ok(bubble.x+bubble.width<=a.x||bubble.x>=a.x+a.width||bubble.y+bubble.height<=a.y||bubble.y>=a.y+a.height);
 }
});
