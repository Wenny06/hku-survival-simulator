import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {bedroomThoughtAnchor,BEDROOM_THOUGHT_KEYS} from '../src/thought-scene-anchors-v61.ts';
import {spriteBoundsForURL,MEASURED_STUDENT_SPRITE_COUNT} from '../src/sprite-alpha-bounds-v61.ts';
import {placeThought} from '../src/thought-anchor-v61.ts';
import {REPAIRED_BEND_URLS_V68} from '../src/sprite-crop-v63.ts';

const manifestFiles=['manifest.json','v2/sleep-manifest.json','v3/bend/manifest.json','v43/vitals/manifest.json','v44/eating/manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v49/motion-a/manifest.json','v49/motion-b/manifest.json','v50/motion-a/manifest.json','v50/motion-b/manifest.json','v52/expressions/manifest.json'];
const entries=manifestFiles.flatMap(file=>JSON.parse(readFileSync(new URL('../public/assets/'+file,import.meta.url),'utf8')));
const studentSprite=(key:string)=>/^(?:char-|v(?:49|50)-|v52-portrait-)(?:U\d\d|M01|M02|F01|F02)-/.test(key)||/^v(?:2-sleep|3-bend|43|44)-/.test(key);
const intersects=(a:any,b:any)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;

test('pixel alpha bounds cover every active sprite family for all fourteen students',()=>{
 const urls=new Set<string>();
 for(const entry of entries.filter((e:{key:string})=>studentSprite(e.key))){
  urls.add(entry.url);const bounds=spriteBoundsForURL(entry.url);assert.ok(bounds,entry.key);
  assert.ok(existsSync(new URL('../public'+entry.url,import.meta.url)),entry.key);
  assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.width>0&&bounds.height>0,entry.key);
  assert.ok(bounds.x+bounds.width<=1&&bounds.y+bounds.height<=1,entry.key);
  assert.ok(bounds.sourceWidth>0&&bounds.sourceHeight>0,entry.key);
 }
 const replacedLegacyURLs=['U01','U02','U03'].flatMap(id=>['class_bend','packing2'].map(pose=>`/assets/v47/cast-a/char-${id}-${pose}.png`));
 assert.equal(REPAIRED_BEND_URLS_V68.length,3);
 for(const url of REPAIRED_BEND_URLS_V68){assert.ok(urls.has(url),url);assert.equal(entries.filter((e:{url:string})=>e.url===url).length,2,'classroom and packing aliases share one complete pose');}
 for(const url of replacedLegacyURLs)assert.equal(urls.has(url),false,'retired cropped pose is no longer active: '+url);
 assert.equal(urls.size,MEASURED_STUDENT_SPRITE_COUNT);assert.equal(urls.size,900-replacedLegacyURLs.length+REPAIRED_BEND_URLS_V68.length);
 assert.deepEqual(spriteBoundsForURL('https://game.example'+[...urls][0]+'?v=61'),spriteBoundsForURL([...urls][0]));
 assert.equal(spriteBoundsForURL('/assets/unknown.png'),null);
});

test('all 48 baked bedroom frames have unobstructed near-head thought placements',()=>{
 assert.equal(BEDROOM_THOUGHT_KEYS.length,48);
 const backgrounds=['v2/scenes-manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json'].flatMap(file=>JSON.parse(readFileSync(new URL('../public/assets/'+file,import.meta.url),'utf8')));
 for(const key of BEDROOM_THOUGHT_KEYS){
  assert.ok(backgrounds.some((e:{key:string})=>e.key===key),key);
  const anchor=bedroomThoughtAnchor(key);assert.ok(anchor,key);
  for(const height of [68,112]){
   const placement=placeThought({...anchor,bubbleSize:{width:260,height}});assert.ok(placement,key);
   assert.ok(placement.headDistance<=30,key);for(const part of anchor.characterRects??[anchor.heroRect])assert.equal(intersects(placement,part),false,key);
   assert.ok(placement.x>=0&&placement.y>=0&&placement.x+placement.width<=1280&&placement.y+placement.height<=720,key);
  }
 }
 assert.equal(bedroomThoughtAnchor('bg-B08'),null);
 assert.equal(bedroomThoughtAnchor('v47-bedroom-U99-sleep-0'),null);
});

const ALARM_HUD=[
 {x:1108,y:22,width:148,height:43},
 {x:26,y:22,width:255,height:62.113},
 {x:567.307,y:22,width:145.385,height:53.999},
 {x:996.317,y:23.991,width:98.694,height:43.331},
 {x:27.997,y:111.988,width:321.996,height:71.577},
 {x:1062.01,y:90.99,width:189.993,height:46.442},
];
test('all bedroom students stay visible near their heads with the actual English alarm HUD',()=>{
 for(const key of BEDROOM_THOUGHT_KEYS){
  const anchor=bedroomThoughtAnchor(key)!;
  for(const height of [68,90,112]){
   const placement=placeThought({...anchor,bubbleSize:{width:260,height},obstacles:ALARM_HUD});assert.ok(placement,`${key} height ${height}`);
   assert.ok(placement.headDistance<=30,key);
   for(const part of anchor.characterRects??[anchor.heroRect])assert.equal(intersects(placement,part),false,key);
   for(const obstacle of ALARM_HUD)assert.equal(intersects(placement,obstacle),false,key);
  }
 }
});
