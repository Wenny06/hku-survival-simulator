import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {placeThought,thoughtBubbleSize,type ThoughtRect,type ThoughtPlacement} from '../src/thought-anchor-v61.ts';
import {THOUGHTS} from '../src/game/thoughts.ts';
import {PENALTY_THOUGHTS} from '../src/game/penalty-thoughts-v55.ts';
import {bedroomThoughtAnchor,BEDROOM_THOUGHT_KEYS} from '../src/thought-scene-anchors-v61.ts';
import {spriteBoundsForURL,spriteHeadBoundsForURL} from '../src/sprite-alpha-bounds-v61.ts';

const students=Object.keys(PENALTY_THOUGHTS);
const lines=[...Object.values(THOUGHTS).flat(),...Object.values(PENALTY_THOUGHTS).flatMap(s=>[...s.stair,...s.incident])].flatMap(s=>[s.en,s.zh]);
const intersects=(a:ThoughtRect,b:ThoughtRect)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
let placements=0,maxGap=0,maxTail=0;
function check(p:ThoughtPlacement|null,body:ThoughtRect,obstacles:ThoughtRect[]=[],parts:readonly ThoughtRect[]=[body]){
 assert.ok(p);assert.ok(parts.every(part=>!intersects(p,part)));assert.ok(obstacles.every(r=>!intersects(p,r)));
 assert.ok(p.x>=10&&p.y>=10&&p.x+p.width<=1270&&p.y+p.height<=710);assert.ok(p.headDistance<=30.001&&p.tailLength<=48.001);
 placements++;maxGap=Math.max(maxGap,p.headDistance);maxTail=Math.max(maxTail,p.tailLength);
 return p;
}
const fixtures=[
 {scene:'metro',body:{x:269,y:343,width:62,height:77},obstacles:[{x:0,y:0,width:1280,height:100}]},
 {scene:'runner',body:{x:235,y:460,width:130,height:194},obstacles:[{x:0,y:0,width:1280,height:130}]},
 {scene:'runner-jump',body:{x:235,y:310,width:130,height:194},obstacles:[{x:0,y:0,width:1280,height:130}]},
 {scene:'runner-stair',body:{x:1017,y:436,width:126,height:214},obstacles:[{x:28,y:143,width:625,height:430},{x:0,y:665,width:1280,height:55}]},
 {scene:'runner-incident',body:{x:237,y:436,width:126,height:214},obstacles:[{x:625,y:160,width:623,height:430},{x:0,y:665,width:1280,height:55}]},
 {scene:'runner-door',body:{x:963,y:290,width:170,height:255},obstacles:[{x:25,y:130,width:610,height:440}]},
 {scene:'classroom-seated',body:{x:155.5,y:374,width:169,height:141},obstacles:[{x:40,y:75,width:360,height:120},{x:0,y:610,width:1280,height:110}]},
 {scene:'classroom-sleep',body:{x:120,y:367,width:240,height:200},obstacles:[{x:40,y:75,width:360,height:120},{x:0,y:610,width:1280,height:110}]},
 {scene:'boss',body:{x:596,y:451,width:88,height:132},obstacles:[{x:0,y:0,width:1280,height:120}]},
 {scene:'vn-quiz',body:{x:43,y:265,width:269,height:275},obstacles:[{x:15,y:550,width:1250,height:160},{x:560,y:185,width:450,height:300}]},
];
const sceneCoverage=students.flatMap(student=>fixtures.map(f=>{
 for(const text of lines)check(placeThought({heroRect:f.body,bubbleSize:thoughtBubbleSize(text),obstacles:f.obstacles}),f.body,f.obstacles);
 return {student,scene:f.scene,fullBilingualSentences:lines.length,validPlacements:lines.length,fixture:f};
}));
// Measured live English HUD; its two-line hint is taller than the Chinese one.
const alarmHUD=[{x:1108,y:22,width:148,height:43},{x:26,y:22,width:255,height:62.113},{x:567.307,y:22,width:145.385,height:53.999},{x:996.317,y:23.991,width:98.694,height:43.331},{x:27.997,y:111.988,width:321.996,height:71.577},{x:1062.01,y:90.99,width:189.993,height:46.442}];
const bedroomCoverage=BEDROOM_THOUGHT_KEYS.map(key=>{
 const anchor=bedroomThoughtAnchor(key)!;
 for(const text of THOUGHTS.alarm.flatMap(s=>[s.en,s.zh]))for(const obstacles of [[],alarmHUD])check(placeThought({...anchor,bubbleSize:thoughtBubbleSize(text),obstacles}),anchor.heroRect,obstacles,anchor.characterRects);
 return {key,fullBilingualSentences:THOUGHTS.alarm.length*2,hudConfigurations:2,anchor};
});
const manifestFiles=['manifest.json','v2/sleep-manifest.json','v3/bend/manifest.json','v43/vitals/manifest.json','v44/eating/manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v49/motion-a/manifest.json','v49/motion-b/manifest.json','v50/motion-a/manifest.json','v50/motion-b/manifest.json','v52/expressions/manifest.json'];
const unique=new Map<string,{key:string;url:string;width:number;height:number}>();
for(const file of manifestFiles)for(const a of JSON.parse(readFileSync('public/assets/'+file,'utf8')))if(spriteBoundsForURL(a.url))unique.set(a.url,a);
const spriteCounts:Record<string,number>={};
for(const a of unique.values()){
 const alpha=spriteBoundsForURL(a.url)!,head=spriteHeadBoundsForURL(a.url)!;
 const student=a.key.match(/(?:^|-)(M01|M02|F01|F02|U0[1-9]|U10)(?:-|$)/)?.[1];if(!student)continue;
 const width=a.key.includes('portrait')?200:a.key.includes('class_')||/^v(?:43|44)-/.test(a.key)?169:130,height=width*a.height/a.width;
 const body={x:300-width/2+alpha.x*width,y:654-height+alpha.y*height,width:alpha.width*width,height:alpha.height*height};
 const headRect={x:300-width/2+head.x*width,y:654-height+head.y*height,width:head.width*width,height:head.height*height};
 check(placeThought({heroRect:body,headRect,bubbleSize:thoughtBubbleSize('The evidence suggests I need more coffee.')}),body);
 spriteCounts[student]=(spriteCounts[student]??0)+1;
}
assert.equal(Object.keys(spriteCounts).length,14);assert.equal(Object.values(spriteCounts).reduce((a,b)=>a+b,0),900);
let edgeStates=0;const sideCounts={above:0,left:0,right:0};
for(let x=-20;x<=1220;x+=40)for(let y=0;y<=600;y+=40){
 const body={x,y,width:72,height:110};const p=check(placeThought({heroRect:body,bubbleSize:thoughtBubbleSize('My bed has excellent student retention.')}),body);
 edgeStates++;sideCounts[p.side]++;
}
assert.equal(placeThought({heroRect:{x:250,y:240,width:100,height:180},bubbleSize:thoughtBubbleSize('No safe space.'),obstacles:[{x:0,y:0,width:1280,height:720}]}),null);
const output={
 version:'6.1',method:'Deterministic pure geometry audit. These are model/production-alpha-bound checks, not browser screenshots or pixel-overlap observations.',
 coordinatePlane:{width:1280,height:720},contract:{maxHeadRegionGap:30,minCharacterClearance:8,minPanelClearance:4,maxTailLength:48,screenInset:10,noDistantFallback:true,completeSentenceReservedBeforeTypewriting:true},
 sources:['src/thought-anchor-v61.ts','src/thought-anchor-v61.css','src/thought-scene-anchors-v61.ts','src/sprite-alpha-bounds-v61.ts'].map(path=>({path,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')})),
 summary:{students:students.length,sceneConfigurations:sceneCoverage.length,bilingualSentences:lines.length,bedroomAnimationFrames:bedroomCoverage.length,bedroomWithActualAlarmHUD:true,measuredSpritePoses:Object.values(spriteCounts).reduce((a,b)=>a+b,0),edgeStates,totalValidPlacements:placements,maxObservedHeadRegionGap:maxGap,maxObservedTailLength:maxTail,fullyBlockedBehavior:'null: hide this thought rather than place it remotely'},
 spriteCounts,alarmHUD,edgeGrid:{x:[-20,1220,40],y:[0,600,40],sideCounts},sceneCoverage,bedroomCoverage,
 limits:['Runtime integration must supply the used, visible actor and alpha/crop/origin-correct bounds.','A completely obstructed head area intentionally suppresses its thought until a nearby position becomes available.','Only the actor silhouette and supplied obstacle rectangles are tested; visual art outside these measured bounds is not inferred.'],
};
writeFileSync('docs/qa-v61-thought-geometry.json',JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify(output.summary));
