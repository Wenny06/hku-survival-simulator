import test from 'node:test';
import assert from 'node:assert/strict';
import {captureSwapAnimationTimes,restoreSwapAnimationTimes,replaceHTMLKeepingSwapLoops} from '../src/persistent-demo-v60.ts';

function lesson(kind='match',language='en',time=1500,state='running'){
 const attributes=new Map<string,string>(),figure:any={kind,language,children:[],owner:null,attributes,classList:{contains:(name:string)=>kind==='football'?name==='football77-coach':name==='mouse-swap53-'+kind},querySelectorAll:()=>[],isEqualNode:(other:any)=>other.kind===kind&&other.language===language&&JSON.stringify([...attributes])===JSON.stringify([...other.attributes])};
 figure.setAttribute=(key:string,value:string)=>attributes.set(key,value);figure.removeAttribute=(key:string)=>attributes.delete(key);figure.getAttribute=(key:string)=>attributes.get(key)??null;
 figure.cloneNode=()=>{const clone=lesson(kind,language,time,state);for(const [key,value] of attributes)clone.setAttribute(key,value);return clone};
 const first:any={parentElement:figure,children:[]},second:any={parentElement:figure,children:[]};figure.children=[first,second];
 // Repeated CSS animation names occur on two checkmarks. Paths, rather than
 // array order alone, identify the matching animation after a browser remount.
 figure.animations=[first,second].map((target,i)=>({animationName:kind==='football'?(i?'football77-coach-keeper':'football77-coach-ball'):'mouse53-loop',effect:{target},currentTime:time+i*100,playbackRate:1,playState:state,play(){throw Error('CSS controls play state')},pause(){throw Error('CSS controls play state')}}));
 figure.getAnimations=()=>figure.animations;
 figure.replaceWith=(old:any)=>{const list=figure.owner.figures;list[list.indexOf(figure)]=old;old.owner=figure.owner};
 return figure;
}
function dom(initial:any[]){
 const root:any={figures:initial,querySelectorAll(){return this.figures},replaceChildren(fragment:any){this.figures=fragment.figures;for(const f of this.figures){f.owner=this;for(const a of f.animations)a.currentTime=0;f.animations.reverse()}}};
 for(const f of initial)f.owner=root;
 const previous=(globalThis as any).document;
 (globalThis as any).document={createElement:(tag:string)=>{
  assert.equal(tag,'template');const template:any={content:{figures:[],querySelectorAll(){return this.figures}}};
  Object.defineProperty(template,'innerHTML',{set(value:string){const [kind,language]=value.split(':');this.content.figures=kind==='none'?[]:[lesson(kind,language,0)];for(const f of this.content.figures)f.owner=this.content}});
  return template;
 }};
 return{root,restore(){if(previous===undefined)delete (globalThis as any).document;else (globalThis as any).document=previous}};
}

test('player UI replacements reuse the same lesson node and preserve every animation clock after remount',()=>{
 const old=lesson('sort','en',3750),{root,restore}=dom([old]);let now=100;
 try{
  for(let click=0;click<8;click++){
   const before=old.animations.map((a:any)=>({target:a.effect.target,time:a.currentTime}));
   replaceHTMLKeepingSwapLoops(root,'sort:en',()=>now+=5);
   assert.equal(root.figures[0],old,'the stable vignette node survives real board redraws');
   for(const b of before)assert.equal(old.animations.find((a:any)=>a.effect.target===b.target).currentTime,b.time+5,'timeline advances across redraw instead of resetting to zero');
  }
 }finally{restore()}
});

test('switching language refreshes lesson text without starting a new cycle; leaving releases it',()=>{
 const old=lesson('match','en',2630),{root,restore}=dom([old]);let now=10;
 try{
  replaceHTMLKeepingSwapLoops(root,'match:zh',()=>now+=7);
  const fresh=root.figures[0];assert.notEqual(fresh,old);assert.equal(fresh.language,'zh');assert.deepEqual(fresh.animations.map((a:any)=>a.currentTime).sort((a:number,b:number)=>a-b),[2637,2737]);
  replaceHTMLKeepingSwapLoops(root,'none',()=>now+=7);assert.equal(root.figures.length,0);
  replaceHTMLKeepingSwapLoops(root,'match:zh',()=>now+=7);assert.deepEqual(root.figures[0].animations.map((a:any)=>a.currentTime),[0,0],'a later independent encounter gets its own fresh lesson');
 }finally{restore()}
});

test('paused animation phases remain frozen and resumed CSS state is not overridden',()=>{
 const paused=lesson('match','en',1900,'paused'),snapshot=captureSwapAnimationTimes(paused,()=>100);
 const fresh=lesson('match','zh',0,'paused');restoreSwapAnimationTimes(fresh,snapshot,()=>600);
 assert.deepEqual(fresh.animations.map((a:any)=>a.currentTime),[1900,2000]);assert.ok(fresh.animations.every((a:any)=>a.playState==='paused'));
 const resumed=lesson('match','zh',0,'running');restoreSwapAnimationTimes(resumed,snapshot,()=>600);
 assert.deepEqual(resumed.animations.map((a:any)=>a.currentTime),[1900,2000]);assert.ok(resumed.animations.every((a:any)=>a.playState==='running'));
});

test('reduced motion and a newly paused render do not advance animation time',()=>{
 const noMotion=lesson();noMotion.animations=[];assert.deepEqual(captureSwapAnimationTimes(noMotion,()=>20),{at:20,times:[]});
 const running=lesson('sort','en',4000),snapshot=captureSwapAnimationTimes(running,()=>30),paused=lesson('sort','en',0,'paused');restoreSwapAnimationTimes(paused,snapshot,()=>80);
 assert.deepEqual(paused.animations.map((a:any)=>a.currentTime),[4000,4100]);
});

test('render diagnostics preserve identity and do not make identical lesson markup appear changed',()=>{
 const old=lesson('sort','en',3150),{root,restore}=dom([old]);let now=0;
 old.animations[0].animationName='mouse53-pointer';
 try{
  replaceHTMLKeepingSwapLoops(root,'sort:en',()=>now+=5);const id=old.getAttribute('data-swap-loop-id'),before=Number(old.getAttribute('data-swap-loop-time'));assert.ok(id);assert.ok(before>=3150);
  for(let click=0;click<3;click++)replaceHTMLKeepingSwapLoops(root,'sort:en',()=>now+=5);
  assert.equal(root.figures[0],old,'diagnostic attributes are ignored by the markup comparison');assert.equal(old.getAttribute('data-swap-loop-id'),id);assert.ok(Number(old.getAttribute('data-swap-loop-time'))>before);
  replaceHTMLKeepingSwapLoops(root,'sort:zh',()=>now+=5);assert.notEqual(root.figures[0],old);assert.equal(root.figures[0].getAttribute('data-swap-loop-id'),id,'the same lesson keeps its ID when translated');
 }finally{restore()}
});

test('football key coaching keeps its own node and every CSS phase through shots, saves and score redraws',()=>{
 const old=lesson('football','en',4850),{root,restore}=dom([old]);let now=100;
 old.animations[0].animationName='football77-coach-ball';old.animations[1].animationName='football77-coach-keeper';
 try{
  for(let action=0;action<12;action++){
   const previous=old.animations.map((a:any)=>({target:a.effect.target,time:a.currentTime}));replaceHTMLKeepingSwapLoops(root,'football:en',()=>now+=9);assert.equal(root.figures[0],old);
   for(const before of previous)assert.equal(old.animations.find((a:any)=>a.effect.target===before.target).currentTime,before.time+9);
  }
  const before=old.animations.map((a:any)=>a.currentTime).sort((a:number,b:number)=>a-b);replaceHTMLKeepingSwapLoops(root,'football:zh',()=>now+=9);assert.notEqual(root.figures[0],old);assert.deepEqual(root.figures[0].animations.map((a:any)=>a.currentTime).sort((a:number,b:number)=>a-b),before.map((t:number)=>t+9));
 }finally{restore()}
});
