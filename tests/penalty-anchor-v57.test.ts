import test from 'node:test';
import assert from 'node:assert/strict';
import {penaltyThoughtLayout,penaltyThoughtHeight,type ThoughtRect} from '../src/penalty-anchor-v57.ts';
import {PENALTY_THOUGHTS} from '../src/game/penalty-thoughts-v55.ts';

const intersects=(a:ThoughtRect,b:ThoughtRect)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;

test('stair and incident asides stay immediately above their speaker and clear active panels',()=>{
 const scenes=[
  {scope:'stair' as const,hero:{x:1017,y:436,width:126,height:214},panel:{x:28,y:143,width:625,height:430}},
  {scope:'incident' as const,hero:{x:237,y:436,width:126,height:214},panel:{x:625,y:160,width:623,height:430}},
 ];
 for(const scene of scenes)for(const student of Object.values(PENALTY_THOUGHTS))for(const line of student[scene.scope])for(const text of [line.zh,line.en]){
  const layout=penaltyThoughtLayout({scope:scene.scope,heroRect:scene.hero,bubbleSize:{width:260,height:penaltyThoughtHeight(text)}});
  assert.equal(layout.width,260);assert.ok(layout.y+layout.height<=scene.hero.y-16);
  assert.ok(!intersects(layout,scene.hero));assert.ok(!intersects(layout,scene.panel));
  assert.ok(layout.x>=14&&layout.x+layout.width<=1266);assert.ok(layout.y>=14);
  const tip={x:layout.x+layout.tailX+Math.cos(layout.tailAngle*Math.PI/180)*layout.tailLength,y:layout.y+layout.tailY+Math.sin(layout.tailAngle*Math.PI/180)*layout.tailLength};
  assert.ok(Math.abs(tip.x-(scene.hero.x+scene.hero.width/2))<.01);assert.ok(Math.abs(tip.y-(scene.hero.y-8))<.01);
  assert.ok(layout.tailLength<=36,'a short attached pointer visibly connects the bubble to its hero');
 }
});

test('full bilingual messages reserve enough room before typewriting starts',()=>{
 for(const student of Object.values(PENALTY_THOUGHTS))for(const scope of ['stair','incident'] as const)for(const line of student[scope])for(const message of [line.zh,line.en]){
  const height=penaltyThoughtHeight(message);
  assert.ok(height>=68&&height<=112,'the complete aside has a compact reserved height');
  assert.ok(height>=penaltyThoughtHeight(message.slice(0,1)),'reserving the complete sentence prevents later growth');
 }
 assert.ok(penaltyThoughtHeight('这是一个更长一些的中文心声，完整显示后也不能压在角色头上。')>penaltyThoughtHeight('选错了。'));
});

test('actual hero movement changes the anchor while nearby obstacles remain clear',()=>{
 const a=penaltyThoughtLayout({scope:'incident',heroRect:{x:180,y:436,width:130,height:214}});
 const b=penaltyThoughtLayout({scope:'incident',heroRect:{x:250,y:436,width:130,height:214}});
 assert.equal(b.x-a.x,70);
 const blocked={x:120,y:250,width:280,height:130};
 const near=penaltyThoughtLayout({scope:'incident',heroRect:{x:237,y:436,width:126,height:214},forbiddenRects:[blocked,{x:625,y:160,width:623,height:430}]});
 assert.ok(!intersects(near,blocked));assert.ok(!intersects(near,{x:625,y:160,width:623,height:430}));
 assert.ok(Number.isFinite(near.tailAngle));
});
