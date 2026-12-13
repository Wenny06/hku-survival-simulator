import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {AUDITED_SPRITE_CLIP_URLS,CORRECTED_BEND_URLS,spriteClipForKey,spriteClipForURL,correctedSpriteBoundsForURL} from '../src/sprite-crop-v63.ts';

const evidence=JSON.parse(readFileSync(new URL('../docs/sprite-crop-evidence-v63.json',import.meta.url),'utf8'));
const publicPath=new URL('../public',import.meta.url).pathname;
const sha=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');

test('Hugo sleep keeps its original canvas placement and removes the neighbouring cream fragment',()=>{
 const url='/assets/v47/cast-b/U09-class_sleep.png';
 assert.deepEqual(spriteClipForKey('char-U09-class_sleep'),{x:0,y:0,width:310,height:320});
 assert.deepEqual(spriteClipForURL('https://game.example'+url+'?v=63#pose'),spriteClipForURL(url));
 const body=correctedSpriteBoundsForURL(url)!;
 assert.equal(body.sourceWidth,384);assert.equal(body.sourceHeight,320);
 assert.ok((body.x+body.width)*384<=310);
 assert.ok(body.y*320<100,'preserves the floating sleep Zs');
 assert.ok(body.height*320>200,'preserves the sleeping body and desk');
 const head=correctedSpriteBoundsForURL(url,true)!;
 assert.ok(head.y+head.height<=body.y+body.height);
});

test('all reviewed source clips preserve source pixels and expose matching bounds',()=>{
 assert.equal(AUDITED_SPRITE_CLIP_URLS.length,65);
 assert.equal(evidence.length,AUDITED_SPRITE_CLIP_URLS.length);
 for(const row of evidence){
  assert.equal(sha(readFileSync(publicPath+row.url)),row.sourceSHA256,row.url+' source bytes');
  const clip=spriteClipForURL(row.url)!;const b=correctedSpriteBoundsForURL(row.url)!;
  assert.ok(clip&&b,row.url);assert.ok(row.removedOpaquePixels>0,row.url);
  assert.ok(row.retainedMainComponentPixels>1000,row.url+' complete character');
  assert.ok(b.x*b.sourceWidth>=clip.x&&b.y*b.sourceHeight>=clip.y,row.url);
  assert.ok((b.x+b.width)*b.sourceWidth<=clip.x+clip.width+1e-9,row.url);
  assert.ok((b.y+b.height)*b.sourceHeight<=clip.y+clip.height+1e-9,row.url);
  assert.deepEqual([clip.x,clip.y,clip.width,clip.height],row.clip,row.url);
 }
});

test('runtime aliases including packing and both renderers share the explicit crop',()=>{
 const files=['manifest.json','v2/sleep-manifest.json','v3/bend/manifest.json','v43/vitals/manifest.json','v44/eating/manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v49/motion-a/manifest.json','v49/motion-b/manifest.json','v50/motion-a/manifest.json','v50/motion-b/manifest.json'];
 const entries=files.flatMap(file=>JSON.parse(readFileSync(publicPath+'/assets/'+file,'utf8')));
 for(const entry of entries)if(AUDITED_SPRITE_CLIP_URLS.includes(entry.url))assert.deepEqual(spriteClipForKey(entry.key),spriteClipForURL(entry.url),entry.key);
 assert.deepEqual(spriteClipForKey('char-U03-packing0'),spriteClipForKey('char-U03-class_book'));
 assert.deepEqual(spriteClipForKey('char-U05-packing2'),spriteClipForKey('char-U05-class_bend'));
 const leftClip=spriteClipForKey('char-U04-class_sleep')!;
 // A 169x141 displayed sprite retains its old canvas origin after clipping.
 assert.equal(leftClip.x*169/384,29.046875);
 assert.equal(leftClip.width*169/384,139.953125);
});

test('known legitimate hats, wings, food and gesture marks are not automatically stripped',()=>{
 for(const url of ['/assets/v47/cast-a/char-U02-victory.png','/assets/v47/cast-b/U10-class_sleep.png','/assets/v47/cast-b/U06-class_eat_burger-0.png','/assets/v47/cast-a/char-U01-class_idle.png','/assets/unknown.png']){
  assert.equal(spriteClipForURL(url),null,url);assert.equal(correctedSpriteBoundsForURL(url),null,url);
 }
 assert.equal(spriteClipForKey('unknown'),null);
});

test('five new bend poses are distinct complete transparent sprites and replace only the wrong action',()=>{
 const manifests=['manifest.json','sprite-manifest.json'].map(file=>JSON.parse(readFileSync(publicPath+'/assets/v47/cast-b/'+file,'utf8')));
 assert.equal(CORRECTED_BEND_URLS.length,5);
 const provenance=JSON.parse(readFileSync(publicPath+'/assets/v63/poses/provenance.json','utf8'));
 for(const char of ['U06','U07','U08','U09','U10']){
  const url=`/assets/v63/poses/${char}-class_bend.png`;
  for(const entries of manifests){
   const bend=entries.find((e:any)=>e.key===`char-${char}-class_bend`);
   assert.equal(bend.url,url);assert.equal(bend.width,384);assert.equal(bend.height,320);
   assert.equal(entries.find((e:any)=>e.key===`char-${char}-class_sleep`).url,`/assets/v47/cast-b/${char}-class_sleep.png`);
  }
  assert.equal(sha(readFileSync(publicPath+url)),provenance[char].runtimeSHA256);
  assert.notEqual(sha(readFileSync(publicPath+url)),sha(readFileSync(publicPath+`/assets/v47/cast-b/${char}-class_sleep.png`)));
  const b=correctedSpriteBoundsForURL(url)!;assert.equal(b.sourceWidth,384);assert.equal(b.sourceHeight,320);
  assert.ok(b.x>0&&b.y>0&&b.x+b.width<1&&b.y+b.height<1,url);
 }
 // Read actual RGBA alpha, not just manifest dimensions or metadata claims.
 const result=JSON.parse(execFileSync('python',['-c',`
import json,sys
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1]); rows=[]
for char in ['U06','U07','U08','U09','U10']:
 im=Image.open(root/'assets/v63/poses'/f'{char}-class_bend.png')
 a=im.getchannel('A');hist=a.histogram()
 rows.append({'char':char,'size':im.size,'mode':im.mode,'bbox':a.getbbox(),'opaque':sum(hist[32:]),'top':a.crop((0,0,384,8)).getbbox(),'bottom':a.crop((0,312,384,320)).getbbox()})
print(json.dumps(rows))
`,publicPath],{encoding:'utf8'}));
 for(const row of result){assert.deepEqual(row.size,[384,320]);assert.equal(row.mode,'RGBA');assert.ok(row.opaque>18000,row.char);assert.equal(row.top,null,row.char);assert.equal(row.bottom,null,row.char);}
});
