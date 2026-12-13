import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {assetUrl,canonicalAssetPath} from '../src/asset-base-v91.ts';

const projectBase='/hku-survival-simulator/';
const origin='https://wenny06.github.io';
const root=fileURLToPath(new URL('../',import.meta.url));
// Compile the same modules with Vite's deployment environment so browser-expanded
// currentSrc URLs exercise the real crop and near-head anchoring lookups.
const compiled=buildSync({
 stdin:{contents:`export {assetUrl,canonicalAssetPath} from './src/asset-base-v91.ts';
export {spriteClipForURL,correctedSpriteBoundsForURL} from './src/sprite-crop-v63.ts';
export {spriteBoundsForURL,spriteHeadBoundsForURL} from './src/sprite-alpha-bounds-v61.ts';`,resolveDir:root},
 bundle:true,format:'esm',platform:'node',write:false,
 define:{'import.meta.env':JSON.stringify({BASE_URL:projectBase})},
}).outputFiles[0].text;
const deployed=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));

test('root hosting keeps canonical asset addresses, including revisions',()=>{
 const url='/assets/v47/cast-b/manifest.json?revision=v63';
 assert.equal(assetUrl(url),url);
 assert.equal(assetUrl(url,'/'),url);
 assert.equal(canonicalAssetPath(origin+url+'#current'),'/assets/v47/cast-b/manifest.json');
});

test('project asset addresses load under the repository and are never prefixed twice',()=>{
 for(const url of ['/assets/manifest.json','/assets/v61/audio/rain.mp3?rev=2','/assets/v81/library/chapter-boss.jpg']){
  const resolved=deployed.assetUrl(url);
  assert.equal(resolved,projectBase+url.slice(1));
  assert.equal(deployed.assetUrl(resolved),resolved);
  assert.equal(deployed.assetUrl(origin+resolved),origin+resolved);
  assert.equal(deployed.canonicalAssetPath(origin+resolved),url.split('?')[0]);
 }
 assert.equal(assetUrl('/assets/manifest.json',projectBase.slice(0,-1)),projectBase+'assets/manifest.json');
});

test('external services, inline images and unrelated routes stay untouched',()=>{
 for(const url of ['https://ssxgdghqgykwtakoabpd.supabase.co/functions/v1/hku-leaderboard','https://cdn.example/image.png','data:image/png;base64,ABC','blob:https://example.test/123','/other-page/','']){
  assert.equal(deployed.assetUrl(url),url);
 }
 assert.equal(canonicalAssetPath('/another-project/assets/student.png',projectBase),'/another-project/assets/student.png');
});

test('project-hosted sleep and repaired bend poses retain the approved clip and head anchor',()=>{
 for(const url of ['/assets/v47/cast-b/U09-class_sleep.png','/assets/v47/cast-a/char-U04-class_sleep.png','/assets/v68/poses/U03-class_bend.png']){
  const currentSrc=origin+deployed.assetUrl(url)+'?v=91#pose';
  const clip=deployed.spriteClipForURL(url);
  const body=deployed.spriteBoundsForURL(url);
  const head=deployed.spriteHeadBoundsForURL(url);
  if(!url.includes('/v68/'))assert.ok(clip,url+' has the repaired source clip');
  assert.ok(body&&head,url+' has measured body/head bounds');
  assert.deepEqual(deployed.spriteClipForURL(currentSrc),clip,url);
  assert.deepEqual(deployed.spriteBoundsForURL(currentSrc),body,url);
  assert.deepEqual(deployed.spriteHeadBoundsForURL(currentSrc),head,url);
 }
});

test('project-hosted ordinary character portraits retain measured head bounds',()=>{
 const url='/assets/characters/char-M01-front.png';
 const head=deployed.spriteHeadBoundsForURL(url);
 assert.ok(head);
 assert.deepEqual(deployed.spriteHeadBoundsForURL(origin+deployed.assetUrl(url)),head);
 assert.equal(deployed.spriteHeadBoundsForURL(origin+projectBase+'assets/unknown.png'),null);
});
