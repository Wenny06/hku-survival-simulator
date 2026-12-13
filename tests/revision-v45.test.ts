import {BOSS_SECONDS} from '../src/game/boss.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {ClassroomV2,FOOD_RESTORE,FOOD_SECONDS,FOODS,DECISION_SECONDS} from '../src/game/classroom-v2.ts';
import {gradeChapter,gradeRun} from '../src/game/chapter-grades.ts';
import {DeviceProgress,CHAPTERS,DEVICE_PROGRESS_KEY,type ProgressStorage} from '../src/game/device-progress.ts';
import {cueAt,trainTransitionLength,canFinishTrain} from '../src/game/narration.ts';
import {ACHIEVEMENTS,emptyLifetime,unlockedAchievements} from '../src/game/achievements.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
class Storage implements ProgressStorage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)||null}setItem(k:string,v:string){this.data.set(k,v)}}
function atResource(value:number){const c=new ClassroomV2(12);c.energy=value;c.stamina=100;c.tick(.001);return c}

test('food restores precisely a quarter, eighth or twelfth with no instant or repeated reward',()=>{
 for(const food of FOODS){const c=new ClassroomV2();c.currentFood=food;c.stamina=20;assert.ok(c.selectAction('eat'));close(c.stamina,20);c.tick(FOOD_SECONDS);close(c.stamina,20+FOOD_RESTORE[food]);assert.equal(c.foodCounts[food],1);assert.equal(c.foodsEaten,1);c.tick(.2);close(c.stamina,20+FOOD_RESTORE[food]);assert.equal(c.foodsEaten,1)}
});
test('food selection is random on consumption, stable on cancellation, and reproducible by attempt seed',()=>{
 const sequences:string[]=[];for(let seed=1;seed<=25;seed++){const c=new ClassroomV2(seed),again=new ClassroomV2(seed);assert.equal(c.currentFood,again.currentFood);const food=c.currentFood;for(let i=0;i<5;i++){c.selectAction('eat');c.selectAction('eat')}assert.equal(c.currentFood,food);c.tick(.4);assert.equal(c.currentFood,food);c.stamina=30;c.selectAction('eat');c.tick(FOOD_SECONDS);sequences.push(food+'>'+c.currentFood);assert.equal(c.foodsEaten,1)}assert.ok(new Set(sequences).size>=6);
});
test('resource thresholds freeze one through six actions at every inclusive ten-point tier',()=>{
 for(const [value,count] of [[100,0],[60,0],[50.001,0],[50,1],[49.999,1],[40,2],[39.999,2],[30,3],[29.999,3],[20,4],[19.999,4],[10,5],[9.999,5],[0,6]])assert.equal(atResource(value).blockedActions.length,count,String(value));
});
test('the worse resource controls nested stable locks and releases them above fifty',()=>{const c=atResource(50),first=[...c.blockedActions];assert.equal(first.length,1);c.energy=30;c.tick(.001);assert.equal(c.blockedActions.length,3);assert.deepEqual(c.blockedActions.slice(0,1),first);const order=[...c.blockedActions];c.energy=0;c.tick(.001);assert.equal(c.blockedActions.length,6);assert.deepEqual(c.blockedActions.slice(0,3),order);c.energy=100;c.stamina=19;c.tick(.001);assert.equal(c.blockedActions.length,4);c.stamina=50.01;c.tick(.001);assert.deepEqual(c.blockedActions,[])});
test('caught food and sleep end the chapter immediately without opening or consuming the rescue',()=>{
 for(const action of ['sleep','eat'] as const){const c=new ClassroomV2();c.elapsed=7.99;c.activeAction=action;c.tick(.01);assert.equal(c.mode,'lost');assert.equal(c.stats.lossReason,action==='sleep'?'caught-sleep':'caught-eat');assert.equal(c.quiz,null);assert.equal(c.emergencySaveAvailable,true);assert.equal(c.timesPicked,0);c.tick(10);assert.equal(c.consumeEvents().filter(e=>e.type==='lost').length,1)}
});
test('a missed classroom response opens an eight-second rescue without draining either bar',()=>{const c=new ClassroomV2();c.tick(8);c.tick(DECISION_SECONDS);assert.equal(c.mode,'quiz');assert.equal(c.quizRemaining,8);const t=c.elapsed,e=c.energy,s=c.stamina;c.tick(3);close(c.elapsed,t);close(c.energy,e);close(c.stamina,s);assert.ok(c.answer(c.quiz!.correctId));c.tick(2);c.suspicion=100;c.tick(.01);assert.equal(c.mode,'quiz');assert.equal(c.timesPicked,2);assert.equal(c.rescuesRemaining,1)});
test('every chapter has its own bounded, inspectable rubric and retries reduce only that chapter',()=>{
 const inputs={alarm:{hits:0,escapeSeconds:2},metro:{remaining:12,bumps:0},runner:{remaining:60,hits:0,wrongAnswers:0,helpGiven:2},classroom:{energy:100,stamina:100,correctChoices:5,questions:5,timesPicked:0},boss:{survivalSeconds:BOSS_SECONDS,skillUsed:true,skillAt:10}};
 for(const chapter of CHAPTERS){const best=gradeChapter(chapter,inputs[chapter]),retry=gradeChapter(chapter,{...inputs[chapter],retries:5});assert.equal(best.stars,5,chapter);assert.equal(best.score,100,chapter);assert.ok(retry.stars<best.stars);assert.ok(best.parts.every(p=>p.points>=0&&p.points<=p.max));assert.equal(best.parts.reduce((n,p)=>n+p.max,0),100);}
 assert.equal(gradeChapter('classroom',{...inputs.classroom,energy:99.9}).stars,4);
});
test('overall stars are the exact arithmetic mean of five chapter stars, not classroom energy',()=>{
 const grades=Object.fromEntries(CHAPTERS.map((chapter,i)=>[chapter,{chapter,stars:i+1,score:20*(i+1),parts:[]}])) as Parameters<typeof gradeRun>[0];const r=gradeRun(grades);assert.equal(r.complete,true);assert.equal(r.stars,3);assert.equal(r.score,60);assert.equal(r.titleId,'determined-student');grades.alarm!.stars=2;assert.equal(gradeRun(grades).stars,3.2);assert.equal(gradeRun(grades,10).titleId,'against-the-odds');assert.equal(gradeRun({}).complete,false);
});
test('attempt achievements persist without fabricating a full clear or unlocking chapter practice',()=>{
 const storage=new Storage(),p=new DeviceProgress(storage);p.recordAttempt('F01',{deaths:5,bossDeaths:3,waterUses:20,foods:10,burgers:5,sleepSeconds:30,caughtEating:1},'hku');const again=new DeviceProgress(storage),r=again.getStudent('F01')!;assert.equal(r.completedRuns,0);assert.equal(again.canPractice('F01'),false);assert.equal(again.lastCharacterId,null);for(const a of ['retry-five','boss-three','water-eight','water-twenty','food-ten','burgers-five','sleep-thirty','caught-eating'])assert.ok(r.achievements.includes(a as typeof r.achievements[number]),a);assert.equal(r.achievements.includes('first-day'),false);r.lifetime.deaths=999;assert.equal(again.getStudent('F01')!.lifetime.deaths,5);
});
test('new complete grades preserve decimal means and unlock album titles without losing old per-student history',()=>{
 const s=new Storage(),p=new DeviceProgress(s);p.recordCompletion({characterId:'M01',routeId:'admiralty',titleId:'fully-recharged',stars:5,score:98});const grades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,{stars:4,score:80}]));p.recordCompletion({characterId:'M01',routeId:'hku',titleId:'campus-pro',stars:4.2,score:84,chapters:grades,deathsInRun:0});const reload=new DeviceProgress(s),r=reload.getStudent('M01')!;assert.equal(r.bestStars,4.2);assert.equal(r.gradingVersion,2);assert.equal(r.bestChapters.runner!.stars,4);assert.ok(r.titles.includes('fully-recharged'));assert.ok(r.achievements.includes('both-campuses'));assert.ok(r.achievements.includes('clean-day'));assert.equal(reload.canPractice('M01'),true);assert.equal(reload.getStudent('F01'),null);assert.equal(JSON.parse(s.getItem(DEVICE_PROGRESS_KEY)!).version,1);
});
test('every album achievement has bilingual text, an explicit condition and a distinct valid unlock',()=>{
 assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,19);for(const a of ACHIEVEMENTS){assert.ok(a.en&&a.zh&&a.condition.en&&a.condition.zh)}assert.equal(unlockedAchievements(emptyLifetime(),0,0).length,0);const all=Object.fromEntries(Object.keys(emptyLifetime()).map(k=>[k,100]));assert.equal(unlockedAchievements(all as ReturnType<typeof emptyLifetime>,5,2).length,19);
});
test('subtitles follow cue boundaries and remain absent during real pauses in speech',()=>{
 const cues=[{start:1,end:2,en:'Next station',zh:'下一站'},{start:3,end:4,en:'HKU',zh:'香港大学'}];assert.equal(cueAt(cues,.99),null);assert.equal(cueAt(cues,1)?.zh,'下一站');assert.equal(cueAt(cues,2),null);assert.equal(cueAt(cues,3.5)?.en,'HKU');assert.equal(cueAt(cues,4),null);
});
test('train transitions wait for all of a long recording, including pending decodes, before changing chapter',()=>{
 const duration=64.776,length=trainTransitionLength(duration);close(length,66.176);assert.equal(canFinishTrain(15,duration,null),false);assert.equal(canFinishTrain(length,duration,{started:true,ended:false,failed:false}),false);assert.equal(canFinishTrain(length+10,duration,{started:false,ended:false,failed:false}),false);assert.equal(canFinishTrain(length,duration,{started:true,ended:true,failed:false}),true);assert.equal(canFinishTrain(length,duration,{started:false,ended:true,failed:true}),true);assert.equal(canFinishTrain(length,duration,null),true);
});
test('all 35 added audio tracks exist locally with honest provenance and synchronized cue metadata',()=>{
 const entries=JSON.parse(readFileSync('public/assets/v45/audio/manifest.json','utf8'));assert.equal(entries.length,35);assert.equal(new Set(entries.map((x:any)=>x.key)).size,35);for(const e of entries){assert.ok(e.origin);for(const k of ['url','oggUrl','masterUrl'])assert.ok(existsSync('public'+e[k]),e.key+'/'+k);if(e.cues){let end=0;for(const c of e.cues){assert.ok(c.start>=end&&c.end>c.start&&c.end<=e.duration);assert.ok(c.en&&c.zh);end=c.end}}}const close=entries.find((e:any)=>e.key==='voice_close_recorded');assert.match(close.origin,/soundcloud/i);for(const key of ['voice_arrival_admiralty','voice_arrival_hku'])assert.ok(entries.some((e:any)=>e.key===key&&e.kind==='voice'));assert.ok(entries.filter((e:any)=>e.kind==='voice').length===3);
});
