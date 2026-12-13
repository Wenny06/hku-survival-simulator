import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {placeThought,thoughtBubbleSize,type ThoughtPlacement,type ThoughtRect} from '../src/thought-anchor-v61.ts';
import {THOUGHTS} from '../src/game/thoughts.ts';
import {PENALTY_THOUGHTS} from '../src/game/penalty-thoughts-v55.ts';
import {spriteBoundsForURL,spriteHeadBoundsForURL} from '../src/sprite-alpha-bounds-v61.ts';

const intersects=(a:ThoughtRect,b:ThoughtRect)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const students=Object.keys(PENALTY_THOUGHTS);
const allLines=[...Object.values(THOUGHTS).flat(),...Object.values(PENALTY_THOUGHTS).flatMap(s=>[...s.stair,...s.incident])].flatMap(s=>[s.en,s.zh]);
function assertSafe(layout:ThoughtPlacement,body:ThoughtRect,obstacles:ThoughtRect[]=[]){
 assert.ok(!intersects(layout,body),'the bubble never covers any part of its speaker');
 assert.ok(obstacles.every(r=>!intersects(layout,r)),'the bubble clears active game panels');
 assert.ok(layout.x>=10&&layout.y>=10&&layout.x+layout.width<=1270&&layout.y+layout.height<=710,'the entire box remains on screen');
 assert.ok(layout.headDistance<=30.001,'there is no remote-corner fallback');
 assert.ok(layout.tailLength<=48.001,'the attached pointer remains short');
 const tip={x:layout.x+layout.tailX+Math.cos(layout.tailAngle*Math.PI/180)*layout.tailLength,y:layout.y+layout.tailY+Math.sin(layout.tailAngle*Math.PI/180)*layout.tailLength};
 assert.ok(!intersects({x:tip.x-4,y:tip.y-4,width:8,height:8},body),'even the pointer tip keeps away from hair and clothing');
}

test('all 14 students and every full bilingual ordinary/penalty line fit beside scene actors',()=>{
 const scenes=[
  {name:'metro',body:{x:269,y:343,width:62,height:77},obstacles:[{x:0,y:0,width:1280,height:100}]},
  {name:'runner',body:{x:235,y:460,width:130,height:194},obstacles:[{x:0,y:0,width:1280,height:130}]},
  {name:'runner-jump',body:{x:235,y:310,width:130,height:194},obstacles:[{x:0,y:0,width:1280,height:130}]},
  {name:'stair',body:{x:1017,y:436,width:126,height:214},obstacles:[{x:28,y:143,width:625,height:430},{x:0,y:665,width:1280,height:55}]},
  {name:'incident',body:{x:237,y:436,width:126,height:214},obstacles:[{x:625,y:160,width:623,height:430},{x:0,y:665,width:1280,height:55}]},
  {name:'door',body:{x:963,y:290,width:170,height:255},obstacles:[{x:25,y:130,width:610,height:440}]},
  {name:'classroom',body:{x:155.5,y:374,width:169,height:141},obstacles:[{x:40,y:75,width:360,height:120},{x:0,y:610,width:1280,height:110}]},
  {name:'classroom-sleep',body:{x:120,y:367,width:240,height:200},obstacles:[{x:40,y:75,width:360,height:120},{x:0,y:610,width:1280,height:110}]},
  {name:'boss',body:{x:596,y:451,width:88,height:132},obstacles:[{x:0,y:0,width:1280,height:120}]},
  {name:'vn-quiz',body:{x:43,y:265,width:269,height:275},obstacles:[{x:15,y:550,width:1250,height:160},{x:560,y:185,width:450,height:300}]},
 ];
 assert.equal(students.length,14);
 for(const student of students)for(const scene of scenes)for(const text of allLines){
  const layout=placeThought({heroRect:scene.body,bubbleSize:thoughtBubbleSize(text),obstacles:scene.obstacles});
  assert.ok(layout,`${student}/${scene.name}/${text}`);assertSafe(layout,scene.body,scene.obstacles);
 }
});

test('measured alpha bounds follow all student run frames, seated poses and expressions',()=>{
 const files=['v47/cast-a','v47/cast-b','v49/motion-a','v49/motion-b','v50/motion-a','v50/motion-b','v52/expressions'];
 const manifests=files.flatMap(group=>JSON.parse(readFileSync(`public/assets/${group}/manifest.json`,'utf8')) as {key:string;url:string;width:number;height:number}[]);
 const covered=new Set<string>();let checked=0;
 for(const asset of manifests){
  const id=asset.key.match(/(?:^|-)(M01|M02|F01|F02|U0[1-9]|U10)(?:-|$)/)?.[1];
  const alpha=spriteBoundsForURL(asset.url),head=spriteHeadBoundsForURL(asset.url);if(!id||!alpha||!head)continue;
  const w=asset.key.includes('portrait')?200:asset.key.includes('class_')?169:130,h=w*asset.height/asset.width;
  const body={x:300-w/2+alpha.x*w,y:654-h+alpha.y*h,width:alpha.width*w,height:alpha.height*h};
  const headRect={x:300-w/2+head.x*w,y:654-h+head.y*h,width:head.width*w,height:head.height*h};
  const layout=placeThought({heroRect:body,headRect,bubbleSize:thoughtBubbleSize('The evidence suggests I need more coffee.')});
  assert.ok(layout,asset.key);assertSafe(layout,body);covered.add(id);checked++;
 }
 assert.equal(covered.size,14);assert.ok(checked>=600,`${checked} measured production sprites`);
});

test('screen edges and movement keep the bubble local or defer it when no safe space exists',()=>{
 for(let x=-20;x<=1220;x+=40)for(let y=0;y<=600;y+=40){
  const body={x,y,width:72,height:110};
  const layout=placeThought({heroRect:body,bubbleSize:thoughtBubbleSize('My bed has excellent student retention.')});
  assert.ok(layout,`unobstructed edge ${x},${y}`);assertSafe(layout,body);
 }
 const blocked={x:250,y:240,width:100,height:180};
 assert.equal(placeThought({heroRect:blocked,bubbleSize:thoughtBubbleSize('No safe space.'),obstacles:[{x:0,y:0,width:1280,height:720}]}),null);
 assert.equal(placeThought({heroRect:{x:250,y:-180,width:100,height:180},bubbleSize:thoughtBubbleSize('Off screen.')}),null);
 const a=placeThought({heroRect:{x:180,y:436,width:130,height:214},bubbleSize:thoughtBubbleSize('The timer is judging us.')})!;
 const b=placeThought({heroRect:{x:250,y:436,width:130,height:214},bubbleSize:thoughtBubbleSize('The timer is judging us.')})!;
 assert.equal(b.x-a.x,70);assert.equal(b.y,a.y);
});

test('baked bedroom bodies use explicit head anchors and preserve the whole silhouette',()=>{
 const poses=[
  {heroRect:{x:110,y:295,width:405,height:300},headRect:{x:110,y:295,width:225,height:200},headPoint:{x:235,y:390}},
  {heroRect:{x:80,y:145,width:465,height:440},headRect:{x:80,y:145,width:270,height:235},headPoint:{x:235,y:285}},
  {heroRect:{x:90,y:258,width:555,height:425},headRect:{x:90,y:258,width:480,height:305},headPoint:{x:310,y:435}},
 ];
 for(const pose of poses)for(const text of THOUGHTS.alarm.flatMap(s=>[s.en,s.zh])){
  const layout=placeThought({...pose,bubbleSize:thoughtBubbleSize(text)});
  assert.ok(layout,text);assertSafe(layout,pose.heroRect);
 }
});

test('full-sentence sizing is stable during typewriting and CSS respects every geometry value',()=>{
 for(const text of allLines){
  const full=thoughtBubbleSize(text),initial=thoughtBubbleSize(text.slice(0,1));
  assert.ok(full.height>=initial.height);assert.ok(full.height>=68&&full.height<=136);
 }
 assert.ok(thoughtBubbleSize('我想了很久，觉得这次应该先看说明。再认真看一次说明，然后才按下这个非常可疑的按钮。').height>68);
 assert.ok(thoughtBubbleSize('A very long word: supercalifragilisticexpialidocioussupercalifragilisticexpialidocious',220).height>68);
 const css=readFileSync('src/thought-anchor-v61.css','utf8');
 for(const property of ['x','y','width','height','tail-x','tail-y','tail-angle','tail-length'])assert.ok(css.includes(`--thought-${property}`));
 assert.ok(css.includes('margin:0'));assert.ok(css.includes('transform:none!important'));assert.ok(css.includes('animation:none!important'));
});
