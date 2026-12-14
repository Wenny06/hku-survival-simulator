import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {RescueLedger,rescueOptions} from '../src/game/rescue.ts';
import {CampusStyles,COSMETICS,COSMETIC_KEY} from '../src/game/cosmetics.ts';
import {StoryBeat,CALLOUT_LINES,STORY_LINES} from '../src/game/story.ts';
import {Workshop,WORKSHOP_KEY,CHAPTER_COINS} from '../src/game/workshop.ts';
import {DeviceProgress,CHAPTERS,RunJourney,type ProgressStorage} from '../src/game/device-progress.ts';
import {AlarmModel,MetroModel} from '../src/game/commute-v2.ts';
import {RunnerV2,RUNNER_CONFIG} from '../src/game/runner-v2.ts';
import {ClassroomV2} from '../src/game/classroom-v2.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {FIXED_CAST,castAssetId,preloadFixedAsset} from '../src/game/fixed-cast.ts';
class Storage implements ProgressStorage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const wallet=()=>{const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:2000,owned:['cast-U01','skill-laser'],avatars:[],claims:['preserved'],chapterClaims:[],clearCredits:{}}));return{storage,shop:new Workshop(storage)}};

test('rescue appears at exactly 1/2/3 failures, never enables itself and original difficulty remains selectable',()=>{
 for(let n=0;n<=6;n++)assert.deepEqual(rescueOptions(n),{hint:n>=1,assist:n>=2,story:n>=3});
 const r=new RescueLedger();for(const c of CHAPTERS){assert.equal(r.choose(c,true,1),false);assert.equal(r.assisted.has(c),false);assert.equal(r.choose(c,true,2),true);assert.equal(r.assisted.has(c),true);assert.equal(r.choose(c,false,0),true);assert.equal(r.assisted.has(c),false)}assert.equal(r.kind,'standard');
});
test('story continuation is gated, idempotent, separate from challenge clears and reset per journey',()=>{
 const r=new RescueLedger();assert.equal(r.skip('alarm',2),false);assert.equal(r.skip('alarm',3),true);assert.equal(r.skip('alarm',3),false);r.choose('metro',true,2);r.complete('metro');assert.equal(r.modes.alarm,'story');assert.equal(r.modes.metro,'assisted');assert.equal(r.kind,'story');r.reset();assert.deepEqual(r.modes,{});assert.equal(r.assisted.size,0);assert.equal(r.kind,'standard');r.complete('alarm');assert.equal(r.modes.alarm,'standard');
});
test('standard timings stay 25s / 120s; opt-in assistance changes only its documented parameters',()=>{
 const a=new AlarmModel(),m=new MetroModel(),r=new RunnerV2(1),b=new AssignmentBoss('M01',1);assert.equal(m.duration,25);assert.equal(r.duration,150);close(a.timing.warning,.78);const warning=a.timing.warning;a.assisted=true;close(a.timing.warning,warning*1.35);m.assisted=true;r.assisted=true;b.assisted=true;assert.equal(m.duration,35);assert.equal(r.duration,180);m.tick(.5,0,0);close(m.remaining,34.5);a.mode='escape';a.escapeProgress=50;a.tick(1);close(a.escapeProgress,36);assert.equal(a.escapeRemaining,5);close(b.spawnInterval,.4*1.28);assert.equal(RUNNER_CONFIG.memoryPreview,2);assert.equal(RUNNER_CONFIG.memoryInput,Infinity);assert.equal(RUNNER_CONFIG.encounterSymbolTime,3);
});
test('classroom help lengthens visible warning and slows resource loss while retaining the three-second choice window',()=>{
 const c=new ClassroomV2(1),a=new ClassroomV2(1);a.assisted=true;close(c.lookingSeconds,1.15);close(c.decisionSeconds,3);close(a.lookingSeconds,1.6);close(a.decisionSeconds,3);c.tick(5);a.tick(5);close(100-a.energy,(100-c.energy)*.75);close(100-a.stamina,(100-c.stamina)*.75);close(c.elapsed,a.elapsed);assert.equal(a.rescuesRemaining,3);
});
test('assisted clears award exact base coins once, with practice half; story skips have no reward callback',()=>{
 const {shop}=wallet();const before=shop.coins;let total=0;for(const c of CHAPTERS){const reward=shop.rewardChapter('assisted-day',c,5,false,true)!;assert.equal(reward.coins,CHAPTER_COINS[c]);total+=reward.coins;assert.equal(shop.rewardChapter('assisted-day',c,5,false,true),null)}assert.equal(shop.coins,before+total);assert.equal(shop.rewardChapter('assisted-practice','boss',5,true,true)!.coins,16);const r=new RescueLedger(),coins=shop.coins;r.skip('runner',5);assert.equal(shop.coins,coins);
});
test('new cosmetics debit once and preserve previous students, skills, ledger and selected per-student poses across reloads',()=>{
 const {storage,shop}=wallet(),styles=new CampusStyles(storage,shop);assert.equal(styles.equip('victory-hug','M01'),false);assert.equal(shop.purchaseCosmetic('victory-hug'),'bought');assert.equal(shop.coins,1880);assert.equal(shop.purchaseCosmetic('victory-hug'),'owned');assert.equal(shop.coins,1880);assert.ok(styles.equip('victory-hug','M01'));assert.equal(styles.victory('F01'),'victory-classic');assert.equal(shop.purchaseCosmetic('report-ticket'),'bought');assert.ok(styles.equip('report-ticket','M01'));assert.equal(shop.purchaseCosmetic('loading-rain'),'bought');assert.ok(styles.equip('loading-rain','M01'));const s=new Workshop(storage),p=new CampusStyles(storage,s);assert.equal(s.coins,1580);assert.ok(s.owns('cast-U01')&&s.owns('skill-laser'));assert.equal(p.report,'report-ticket');assert.equal(p.loading,'loading-rain');assert.equal(p.victory('M01'),'victory-hug');assert.ok(JSON.parse(storage.getItem(WORKSHOP_KEY)!).claims.includes('preserved'));
});
test('invalid or unaffordable shop items never grant equipment; malformed cosmetic preferences fall back safely',()=>{
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:0,owned:[],avatars:[],claims:[],chapterClaims:[],clearCredits:{}}));const shop=new Workshop(storage),styles=new CampusStyles(storage,shop);assert.equal(shop.purchaseCosmetic('report-ticket'),'insufficient');assert.equal(shop.purchaseCosmetic('unknown'),'unknown');assert.equal(styles.equip('report-ticket','F01'),false);storage.setItem(COSMETIC_KEY,JSON.stringify({version:1,report:'victory-classic',loading:'loading-sunset',victories:{F01:'report-journal',M01:'victory-peace'}}));const p=new CampusStyles(storage,shop);assert.equal(p.report,'report-journal');assert.equal(p.loading,'loading-day');assert.equal(p.victory('M01'),'victory-classic');assert.equal(COSMETICS.filter(x=>x.price===0).length,5);assert.equal(new Set(COSMETICS.map(x=>x.id)).size,COSMETICS.length);
});
test('full assisted campus clears unlock exploration while preserving standard scores and completion campuses',()=>{
 const storage=new Storage(),p=new DeviceProgress(storage),shop=new Workshop(storage);p.recordCompletion({characterId:'M01',routeId:'admiralty',titleId:'campus-pro',stars:4.8,score:96});shop.syncMilestones(p.getAll());const coins=shop.coins,before=p.getStudent('M01')!;assert.ok(p.recordExperience('M01','hku','story'));assert.ok(p.recordExperience('M01','hku','assisted'));const reloaded=new DeviceProgress(storage),after=reloaded.getStudent('M01')!;assert.equal(after.storyRuns,1);assert.equal(after.assistedRuns,1);assert.equal(after.completedRuns,1);assert.deepEqual(after.completedRoutes,['admiralty']);assert.equal(after.bestStars,before.bestStars);assert.equal(after.bestScore,before.bestScore);assert.deepEqual(after.lifetime,before.lifetime);assert.equal(after.lastRouteId,'hku');assert.deepEqual(shop.syncMilestones(reloaded.getAll()).map(reward=>[reward.id,reward.coins]),[['achievement:M01:both-campuses',50]]);assert.equal(shop.coins,coins+50);assert.equal(after.achievements.includes('both-campuses'),true);assert.deepEqual(shop.syncMilestones(reloaded.getAll()),[]);
});
test('a story-only student gets a practice passport, no fabricated standard score or first-clear rewards',()=>{
 const storage=new Storage(),p=new DeviceProgress(storage),shop=new Workshop(storage);p.recordExperience('U03','hku','story');const r=new DeviceProgress(storage);assert.equal(r.canPractice('U03'),true);assert.equal(r.lastCharacterId,'U03');assert.equal(r.getStudent('U03')!.completedRuns,0);assert.equal(r.getStudent('U03')!.bestScore,0);assert.deepEqual(r.getStudent('U03')!.completedRoutes,[]);assert.deepEqual(shop.syncMilestones(r.getAll()),[]);const j=new RunJourney();for(const chapter of CHAPTERS)j.complete(chapter);assert.ok(j.claimCompletion());assert.equal(j.claimCompletion(),false);
});
test('cinematic time is independent, rejects invalid deltas, caps at its end and retains the current attempt ID',()=>{
 const s=new StoryBeat('callout','classroom',CALLOUT_LINES[0],2.1,9),c=new ClassroomV2(7);s.tick(0);s.tick(NaN);s.tick(-1);close(s.elapsed,0);s.tick(1);close(s.progress,1/2.1);close(c.elapsed,0);assert.equal(s.attemptId,9);assert.equal(s.done,false);s.tick(3);close(s.elapsed,2.1);assert.equal(s.done,true);assert.equal(new Set(CALLOUT_LINES.map(x=>x.en)).size,CALLOUT_LINES.length);for(const chapter of CHAPTERS)for(const line of Object.values(STORY_LINES[chapter]))assert.ok(line.en&&line.zh);
});
test('all ten paid students preload the new motion only for the chosen identity and have six real frames plus three new poses',()=>{
 const entries=['motion-a','motion-b'].flatMap(p=>JSON.parse(readFileSync('public/assets/v49/'+p+'/manifest.json','utf8')));assert.equal(entries.length,102);assert.equal(new Set(entries.map(e=>e.key)).size,102);for(const c of FIXED_CAST){for(const pose of [...Array.from({length:6},(_,i)=>'run'+i),'peace','hug','called']){const key='v49-'+c.id+'-'+pose;assert.ok(entries.some(e=>e.key===key),key);assert.equal(castAssetId(key),c.id);assert.equal(preloadFixedAsset(key,c.id),true);assert.equal(preloadFixedAsset(key,null),false)}}for(const id of ['M01','M02','F01','F02'])for(const pose of ['peace','hug','called'])assert.ok(entries.some(e=>e.key==='v49-'+id+'-'+pose));
});
test('runtime motion assets have true alpha, a common contact baseline, registered flight lift and six nonidentical images per student',()=>{
 const result=execFileSync('python',['-c',`import json,hashlib;from PIL import Image
rows=sum([json.load(open('public/assets/v49/'+p+'/manifest.json')) for p in ['motion-a','motion-b']],[])
for a in rows:
 im=Image.open('public'+a['url']);assert im.mode=='RGBA' and im.size==(192,288),a['key']
 alpha=im.getchannel('A');box=alpha.getbbox();assert alpha.getextrema()==(0,255) and box and abs(box[3]-(282-a.get('flightLift',0)))<=1,a['key']
for i in range(1,11):
 files=[a for a in rows if a['key'].startswith('v49-U%02d-run'%i)];assert len(files)==6
 assert len(set(hashlib.sha256(open('public'+a['url'],'rb').read()).hexdigest() for a in files))==6,i
print('102 aligned transparent poses')`],{encoding:'utf8'});assert.match(result,/102 aligned transparent poses/);
});
test('journal artwork and the professor are registered separately; new sound effects are local original audio',()=>{
 const art=JSON.parse(readFileSync('public/assets/v49/journal/manifest.json','utf8')),audio=JSON.parse(readFileSync('public/assets/v49/audio/manifest.json','utf8'));assert.equal(art.length,6);for(const name of ['day','rain','sunset'])assert.ok(art.some(a=>a.key==='v49-journal-'+name&&a.width===1280&&a.height===720));for(const pose of ['close','ask','caught'])assert.ok(art.some(a=>a.key==='v49-prof-'+pose));assert.equal(audio.length,11);for(const a of audio){assert.ok(readFileSync('public'+a.url).length>1000);assert.notEqual(a.kind,'voice');assert.match(a.origin,/Original/)}assert.ok(audio.some(a=>a.key==='bgm_journal'&&a.duration>15));
});
