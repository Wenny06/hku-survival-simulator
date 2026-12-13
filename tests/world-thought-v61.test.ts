import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {worldSpriteThoughtAnchor} from '../src/world-thought-v61.ts';
import {spriteBoundsForURL,spriteHeadBoundsForURL} from '../src/sprite-alpha-bounds-v61.ts';
import {placeThought} from '../src/thought-anchor-v61.ts';

const files=['manifest.json','v2/sleep-manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v50/motion-a/manifest.json','v50/motion-b/manifest.json'];
const entries=files.flatMap(file=>JSON.parse(readFileSync(new URL('../public/assets/'+file,import.meta.url),'utf8')));
const lookup=(key:string)=>{const entry=entries.find((e:{key:string})=>e.key===key);assert.ok(entry,key);return entry.url as string};
const ids=['M01','F01','M02','F02',...Array.from({length:10},(_,i)=>'U'+String(i+1).padStart(2,'0'))];
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('all fourteen students have near-head run, classroom, metro and boss anchors',()=>{
 for(const id of ids){
  const models=[
   {key:`v50-${id}-run0`,x:300,y:654,width:194*2/3,height:194,originY:282/288},
   {key:`char-${id}-class_idle`,x:240,y:515,width:169,height:141,originY:1},
   {key:`char-${id}-top_down0`,x:500,y:500,width:62,height:77,originY:1},
   {key:`char-${id}-front`,x:640,y:520,width:76,height:114,originY:1},
  ];
  for(const model of models){
   const anchor=worldSpriteThoughtAnchor({...model,url:lookup(model.key),originX:.5});assert.ok(anchor,model.key);
   assert.ok(anchor.headRect.x>=anchor.heroRect.x-1e-8,model.key);
   assert.ok(anchor.headRect.x+anchor.headRect.width<=anchor.heroRect.x+anchor.heroRect.width+1e-8,model.key);
   assert.ok(anchor.headRect.y>=anchor.heroRect.y-1e-8,model.key);
   const bubble=placeThought({...anchor,bubbleSize:{width:260,height:90}});assert.ok(bubble,model.key);
   assert.ok(bubble.headDistance<=30,model.key);
  }
 }
});

test('displayed source alpha applies real foot origins and horizontal flips',()=>{
 const url=lookup('v50-U10-run5'),body=spriteBoundsForURL(url)!,head=spriteHeadBoundsForURL(url)!;
 const input={x:723,y:611,width:146,height:219,originX:.5,originY:282/288,url};
 const normal=worldSpriteThoughtAnchor(input)!,flipped=worldSpriteThoughtAnchor({...input,flipX:true})!;
 close(normal.heroRect.x,input.x-input.width*.5+input.width*body.x);
 close(normal.heroRect.y,input.y-input.height*(282/288)+input.height*body.y);
 close(normal.heroRect.width,input.width*body.width);close(normal.heroRect.height,input.height*body.height);
 close(flipped.heroRect.x,input.x-input.width*.5+input.width*(1-body.x-body.width));
 close(flipped.headRect.x,input.x-input.width*.5+input.width*(1-head.x-head.width));
 close(flipped.heroRect.y,normal.heroRect.y);
 const footOne=worldSpriteThoughtAnchor({...input,originY:1})!;
 close(normal.heroRect.y-footOne.heroRect.y,input.height*(1-282/288));
});

test('sleeping classroom head band follows the leaning head instead of the desk centre',()=>{
 const url=lookup('v2-sleep-M01'),head=spriteHeadBoundsForURL(url)!,body=spriteBoundsForURL(url)!;
 assert.ok(head.x>body.x+.2);
 const anchor=worldSpriteThoughtAnchor({url,x:240,y:515,width:169,height:141,originX:.5,originY:1})!;
 assert.ok(anchor.headPoint.x>anchor.heroRect.x+anchor.heroRect.width*.6);
});

test('missing or invalid visible sprites do not invent a remote speaker',()=>{
 const input={url:'/assets/unknown.png',x:240,y:515,width:169,height:141,originX:.5,originY:1};
 assert.equal(worldSpriteThoughtAnchor(input),null);
 assert.equal(worldSpriteThoughtAnchor({...input,url:lookup('char-M01-front'),width:0}),null);
 assert.equal(worldSpriteThoughtAnchor({...input,url:lookup('char-M01-front'),x:NaN}),null);
});
