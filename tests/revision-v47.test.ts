import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {FIXED_CAST,FixedRoster,ROSTER_KEY,getSkill,preloadFixedAsset,castAssetId} from '../src/game/fixed-cast.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {ClassroomV2,DECISION_SECONDS,ENERGY_DECAY_PER_SECOND,STAMINA_DECAY_PER_SECOND} from '../src/game/classroom-v2.ts';
import {AssignmentBoss,BOSS_SECONDS} from '../src/game/boss.ts';
import {DeviceProgress,type ProgressStorage} from '../src/game/device-progress.ts';
import {SKILLS,PREMIUM_SKILLS} from '../src/game/skills.ts';
import {CHARACTERS} from '../src/game/config.ts';
import {GuidedPractice,LESSONS} from '../src/game/tutorial.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
class Storage implements ProgressStorage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)||null}setItem(k:string,v:string){this.data.set(k,v)}}
const wallet=(coins=10000,owned:string[]=[])=>{const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins,owned,avatars:[],claims:[],chapterClaims:[],clearCredits:{}}));return {storage,bank:new Workshop(storage)}};
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);

test('ten fixed collectible students have unique IDs, quotes and deliberate prices; the original four stay free',()=>{
 assert.equal(FIXED_CAST.length,10);assert.equal(new Set(FIXED_CAST.map(s=>s.id)).size,10);assert.equal(new Set(FIXED_CAST.map(s=>s.en)).size,10);const {storage,bank}=wallet(0),r=new FixedRoster(storage,bank);for(const id of CHARACTERS)assert.equal(r.unlocked(id),true);for(const s of FIXED_CAST){assert.ok(s.quote.en&&s.quote.zh&&s.price>=100);assert.equal(r.unlocked(s.id),false);assert.equal(r.select(s.id),false);assert.ok(getSkill(s.skill))}
 assert.ok(PREMIUM_SKILLS.filter(s=>s.id!=='cannon').every(s=>s.price>Math.max(...FIXED_CAST.map(c=>c.price))));
 assert.equal(PREMIUM_SKILLS.find(s=>s.id==='cannon')!.price,300);
});
test('fixed unlocks deduct the exact price once, persist, remain separate and can never overspend',()=>{
 const {storage,bank}=wallet(2000),r=new FixedRoster(storage,bank);assert.equal(bank.purchaseFixed('cast-U01'),'bought');assert.equal(bank.coins,1320);assert.equal(bank.purchaseFixed('cast-U01'),'owned');assert.equal(bank.coins,1320);assert.equal(r.select('U01'),true);assert.equal(bank.purchaseFixed('skill-supernova'),'insufficient');assert.equal(bank.coins,1320);assert.equal(bank.purchaseFixed('cast-NOTREAL'),'unknown');const again=new FixedRoster(storage,new Workshop(storage));assert.equal(again.selectedId,'U01');assert.equal(again.unlocked('U02'),false);assert.equal(again.unlocked('diy-abc12345'),false);
});
test('retired wardrobe cosmetics are refunded once while prior currency and skill purchases survive',()=>{
 const {storage,bank}=wallet(321,['female-hair-2','female-top-1','all-bag-2','skill-laser']);assert.equal(bank.refundRetiredWardrobe()?.coins,160);assert.equal(bank.coins,481);assert.equal(bank.owns('skill-laser'),true);assert.equal(bank.refundRetiredWardrobe(),null);const reload=new Workshop(storage);assert.equal(reload.coins,481);assert.equal(reload.refundRetiredWardrobe(),null);
});
test('purchased skills equip across fixed students and original students; locked skills and characters are rejected',()=>{
 const {storage,bank}=wallet(),r=new FixedRoster(storage,bank);assert.equal(r.equip('M01','aegis'),false);assert.equal(bank.purchaseFixed('skill-aegis'),'bought');assert.equal(bank.coins,8500);assert.equal(r.equip('M01','aegis'),true);assert.equal(r.skill('M01').id,'aegis');assert.equal(r.equip('U01','aegis'),false);bank.purchaseFixed('cast-U01');assert.equal(r.equip('U01','aegis'),true);const again=new FixedRoster(storage,new Workshop(storage));assert.equal(again.skill('M01').id,'aegis');assert.equal(again.skill('U01').id,'aegis');assert.equal(again.skill('M02').id,SKILLS.M02.id);assert.equal(again.equip('M01','nonsense' as any),false);
});
test('a fixed student keeps an independent completion passport without losing original or archived DIY history',()=>{
 const {storage}=wallet(),p=new DeviceProgress(storage);for(const id of ['M01','U01','diy-abcd1234'] as const)p.recordCompletion({characterId:id,routeId:'hku',titleId:'campus-pro',stars:4,score:85});const reload=new DeviceProgress(storage);for(const id of ['M01','U01','diy-abcd1234'] as const)assert.equal(reload.getStudent(id)?.completedRuns,1);assert.equal(reload.lastCharacterId,'diy-abcd1234');
});
test('malformed roster storage cannot select locked students, equip unowned powers or reactivate DIY',()=>{
 const {storage,bank}=wallet(0);storage.setItem(ROSTER_KEY,JSON.stringify({version:1,selectedId:'diy-abcd1234',equipped:{M01:'aegis',U01:'supernova'}}));const r=new FixedRoster(storage,bank);assert.equal(r.selectedId,null);assert.equal(r.skill('M01').id,'shield');
});
test('classroom grants exactly three eight-second rescues, preserves its paused resources and rejects a fourth call',()=>{
 const c=new ClassroomV2(7025);c.tick(8);c.tick(DECISION_SECONDS);for(let n=1;n<=3;n++){if(n>1){c.suspicion=100;c.tick(.01)}assert.equal(c.mode,'quiz');assert.equal(c.rescuesUsed,n);const before=[c.elapsed,c.energy,c.stamina];c.tick(1.25);assert.deepEqual([c.elapsed,c.energy,c.stamina],before);close(c.quizRemaining,6.75);c.answer(c.quiz!.correctId);assert.equal(c.rescuesSucceeded,n);assert.equal(c.mode,'playing');close(c.suspicion,25);c.tick(2)}c.suspicion=100;c.tick(.01);assert.equal(c.mode,'lost');assert.equal(c.timesPicked,4);c.tick(10);assert.equal(c.timesPicked,4);assert.equal(c.consumeEvents().filter(e=>e.type==='lost').length,1);
});
test('food and sleep catches bypass all three ordinary rescue opportunities',()=>{
 for(const action of ['sleep','eat'] as const){const c=new ClassroomV2();c.elapsed=7.999;c.activeAction=action;c.tick(.001);assert.equal(c.mode,'lost');assert.equal(c.rescuesRemaining,3);assert.equal(c.rescuesUsed,0);assert.equal(c.quiz,null)}
});
test('classroom drains retain the three-second grace and all six inclusive lock tiers',()=>{
 for(const which of ['energy','stamina'] as const)for(const [value,count]of [[100,0],[50.01,0],[50,1],[40.01,1],[40,2],[30.01,2],[30,3],[20.01,3],[20,4],[10.01,4],[10,5],[.01,5],[0,6]]){const c=new ClassroomV2();c[which]=value;c.tick(.001);assert.equal(c.blockedActions.length,count,which+value)}
 const c=new ClassroomV2();c.tick(3);close(c.energy,100);close(c.stamina,100);c.tick(1);close(c.energy,98);close(c.stamina,98.35);assert.ok(ENERGY_DECAY_PER_SECOND<3);assert.ok(STAMINA_DECAY_PER_SECOND<2.4);
});
test('Celestial Aegis protects for ten active seconds and expires without extending the boss clock',()=>{
 const b=new AssignmentBoss('M01',1,true,'aegis');b.useSkill();b.tick(9.99);assert.equal(b.mode,'playing');close(b.skillRemaining,.01);assert.equal(b.useSkill(),false);b.tick(.01);close(b.skillRemaining,0);close(b.elapsed,10);b.hazards=[{id:999,x:b.x,y:b.y-43,vx:0,vy:0,w:90,h:90,kind:0,angle:0}];b.tick(.01);assert.equal(b.mode,'lost');
});
test('Deadline Supernova clears three full-screen waves and protects for eight seconds',()=>{
 const b=new AssignmentBoss('M02',9,true,'supernova');b.useSkill();b.hazards=[40,640,1240].map((x,id)=>({id,x,y:300,vx:0,vy:0,w:90,h:90,kind:0,angle:0}));b.tick(.01);assert.equal(b.hazards.length,0);assert.equal(b.destroyed,3);b.tick(7.99);assert.equal(b.mode,'playing');close(b.skillRemaining,0);assert.equal(b.consumeEvents().filter(e=>e==='supernova-burst').length,3);close(b.skillCooldown,7);assert.equal(b.useSkill(),false);for(let i=0;i<7000;i++){b.hazards=[];b.warnings=[];b.tick(.001)}assert.equal(b.useSkill(),true);assert.equal(b.skillUses,2);
});
test('the softened boss remains a thirty-five-second escalating storm and all six equipped powers can survive it',()=>{
 for(const skill of ['shield','laser','slow','pulse','aegis','supernova'] as const){const b=new AssignmentBoss('M01',7025,true,skill),p=new QAPilot();for(let i=0;i<BOSS_SECONDS*120+120&&b.mode==='playing';i++){p.boss(b);b.tick(1/120)}assert.equal(b.mode,'won',skill);assert.ok(b.spawned<BOSS_SECONDS*11.25&&b.spawned>BOSS_SECONDS*6.5);assert.ok(b.peakVisible>=20);assert.equal(b.elapsed,BOSS_SECONDS)}
});
test('all chapters have looping lessons, guided exercises, controls and both language explanations',()=>{
 for(const [chapter,lessons]of Object.entries(LESSONS)){assert.ok(lessons.length);for(const l of lessons){assert.ok(l.title.en&&l.title.zh&&l.body.en&&l.body.zh);assert.ok(l.keys.length)}const p=new GuidedPractice(chapter as any),before=p.index;p.tick(6.51);assert.equal(p.index,(before+1)%p.count);p.setMode(false);assert.equal(p.age,0);assert.equal(p.complete,false)}
 assert.ok(LESSONS.runner.some(l=>l.kind==='memory')&&LESSONS.runner.some(l=>l.kind==='puzzle'));assert.ok(LESSONS.classroom.some(l=>l.kind==='quiz'));
});
test('guided memory hides after two seconds and accepts unlimited recall time without falsely timing out',()=>{
 const p=new GuidedPractice('runner');p.index=LESSONS.runner.findIndex(l=>l.kind==='memory');p.setMode(false);assert.equal(p.key('KeyX'),false);p.tick(1.999);assert.equal(p.memoryVisible,true);p.tick(.001);assert.equal(p.memoryVisible,false);p.tick(50);for(const key of p.lesson.keys)p.key(key);assert.equal(p.complete,true);assert.equal(p.progress,5);
});
test('guided grip rejects repeated direction, keyboard and touch drills require successful input and do not auto-complete',()=>{
 const p=new GuidedPractice('alarm');p.index=1;p.setMode(false);p.tick(100);assert.equal(p.complete,false);p.key('ArrowLeft');assert.equal(p.key('ArrowLeft'),false);for(let i=0;i<7;i++)p.key(i%2?'ArrowLeft':'ArrowRight');assert.equal(p.complete,true);p.step(-1);p.tick(1.3);assert.equal(p.complete,false);p.pointer(700,200);assert.equal(p.complete,false);p.key('ArrowRight');p.key('ArrowRight');assert.equal(p.complete,true);
});
test('the runtime has no DIY entry, rig import or name editor and loads all ten fixed art sets',()=>{
 const source=readFileSync('src/main.ts','utf8');assert.doesNotMatch(source,/diy-new|avatarName|renderDiy|workshopHTML/);assert.match(source,/cast-a/);assert.match(source,/cast-b/);assert.match(source,/TrainingEmbed/);
});
test('every new fixed student has all runtime poses, real transparent sprites and complete bedroom/train scenes',()=>{
 const entries=['cast-a','cast-b'].flatMap(part=>JSON.parse(readFileSync(`public/assets/v47/${part}/manifest.json`,'utf8')));assert.equal(new Set(entries.map((a:any)=>a.key)).size,entries.length);
 const poses=['front','portrait','idle_left','idle_right','back','run0','run1','run2','run3','jump','stumble','victory',...['up','down','left','right'].flatMap(d=>[0,1].map(n=>'top_'+d+n)),...['idle','notes','water','thinking','laptop','book','bend','called','sleep','tired','hungry'].map(p=>'class_'+p),...['burger','fries','cola'].flatMap(f=>[0,1].map(n=>'class_eat_'+f+'-'+n)),...['packing0','packing1','packing2']];
 for(const s of FIXED_CAST){for(const pose of poses)assert.ok(entries.some((e:any)=>e.key===`char-${s.id}-${pose}`),s.id+pose);for(const state of ['sleep','reach'])for(const frame of [0,1])assert.ok(entries.some((e:any)=>e.key===`v47-bedroom-${s.id}-${state}-${frame}`));assert.ok(entries.some((e:any)=>e.key===`v47-train-${s.id}`))}
 for(const e of entries as any[]){assert.ok(existsSync('public'+e.url),e.key);if(e.url.endsWith('.png')){const bytes=readFileSync('public'+e.url);assert.equal(bytes[25],6,e.key+' alpha');assert.equal(bytes.readUInt32BE(16),e.width);assert.equal(bytes.readUInt32BE(20),e.height)}}
});

test('unselected cast loads only library portraits while the active student loads every scene and pose',()=>{for(const s of FIXED_CAST){assert.equal(preloadFixedAsset('char-'+s.id+'-front',null),true);assert.equal(preloadFixedAsset('char-'+s.id+'-run0',null),false);assert.equal(preloadFixedAsset('v47-bedroom-'+s.id+'-sleep-0',s.id),true);assert.equal(castAssetId('v47-train-'+s.id),s.id)}assert.equal(preloadFixedAsset('char-M01-run0',null),true)});
test('guided maze blocks the luggage and requires reaching the carriage rather than any direction',()=>{const p=new GuidedPractice('metro');p.setMode(false);p.key('ArrowLeft');p.key('ArrowLeft');assert.equal(p.complete,false);for(let i=0;i<4;i++)p.key('ArrowUp');for(let i=0;i<12;i++)p.key('ArrowRight');assert.equal(p.complete,true)});
test('guided face check requires selecting and placing each matching piece',()=>{const p=new GuidedPractice('runner');p.index=LESSONS.runner.findIndex(l=>l.kind==='puzzle');p.setMode(false);p.key('Digit1');assert.equal(p.progress,0);assert.equal(p.pieceSelection,0);p.key('Digit2');assert.equal(p.progress,0);for(let i=1;i<=5;i++){p.key('Digit'+i);p.key('Digit'+i)}assert.equal(p.complete,true)});

test('the new raster students match the approved visible scale, rather than retaining tiny source-cell padding',()=>{const rows=JSON.parse(execFileSync('python',['-c',`import json;from PIL import Image
rows=[]
for part in ['cast-a','cast-b']:
 for a in json.load(open('public/assets/v47/'+part+'/manifest.json')):
  if a['key'].endswith(('-front','-portrait','-class_idle')):
   im=Image.open('public'+a['url']);b=im.getchannel('A').getbbox();rows.append({'key':a['key'],'height':b[3]-b[1]})
print(json.dumps(rows))`],{encoding:'utf8'}));assert.equal(rows.length,30);for(const r of rows)assert.ok(r.height>=(r.key.endsWith('portrait')?170:r.key.endsWith('class_idle')?275:265),r.key+': '+r.height)});
test('clearing guided held input on pause prevents an old arrow from moving the lesson after resume',()=>{const p=new GuidedPractice('boss');p.setMode(false);p.key('ArrowRight',true);const before=p.pointerX;p.clearInput();p.tick(2);assert.equal(p.pointerX,before);assert.equal(p.complete,false)});
