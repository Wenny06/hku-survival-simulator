import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {AssignmentBoss,BOSS_AVATAR,type BossDifficulty,type FallingWork} from '../src/game/boss.ts';
import {ANT_START_SECONDS,ANT_MIN_SCALE,antScaleAt,type SkillId} from '../src/game/skills.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';

const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const ant=(difficulty:BossDifficulty='standard',charged=true)=>new AssignmentBoss('M01',7025,charged,'ant',difficulty);
/** Remove unrelated rain to isolate the real active-time and ability clocks. */
function advance(b:AssignmentBoss,seconds:number){let left=seconds;while(left>1e-9){const dt=Math.min(.013,left);b.hazards=[];b.warnings=[];b.moveTo(42,196);b.tick(dt);left-=dt;assert.equal(b.mode,'playing')}}
const work=(x:number,y:number,overrides:Partial<FallingWork>={}):FallingWork=>({id:99999,x,y,vx:0,vy:0,w:100,h:100,kind:0,angle:0,...overrides});
function finite(value:unknown){if(typeof value==='number')assert.ok(Number.isFinite(value));else if(Array.isArray(value))value.forEach(finite);else if(value&&typeof value==='object')Object.values(value).forEach(finite)}

test('Ant shares scaled visual and collision geometry, grows smaller smoothly after10s, and stays tiny for the attempt',()=>{
 const b=ant();
 for(const t of [0,9.999,10,12.5,15,17.5,20,25,34.999]){
  b.elapsed=t;const scale=antScaleAt(t);close(b.avatarScale,scale);
  close(b.avatar.width,BOSS_AVATAR.width*scale);close(b.avatar.height,BOSS_AVATAR.height*scale);
  close(b.avatar.radius,BOSS_AVATAR.radius*scale);close(b.avatar.centerOffset,BOSS_AVATAR.centerOffset*scale);
 }
 close(antScaleAt(10),1);close(antScaleAt(15),.57);close(antScaleAt(20),ANT_MIN_SCALE);
 for(const skill of ['shield','laser','slow','pulse','aegis','supernova'] as SkillId[]){const normal=new AssignmentBoss('M01',1,true,skill);normal.elapsed=25;assert.equal(normal.avatarScale,1);assert.deepEqual(normal.avatar,BOSS_AVATAR)}
});

test('Ant awakens exactly once at10 active seconds in either difficulty without a manual charge or Q trigger',()=>{
 for(const difficulty of ['standard','hell'] as BossDifficulty[])for(const charged of [false,true]){
  const b=ant(difficulty,charged);assert.equal(b.skillReady,false);assert.equal(b.useSkill(),false);assert.equal(b.skillUsesLeft,0);assert.equal(b.skillUsed,false);
  advance(b,9.999);assert.equal(b.skillAt,null);assert.deepEqual(b.skillActivations,[]);assert.equal(b.avatarScale,1);
  advance(b,.002);assert.equal(b.skillAt,ANT_START_SECONDS);assert.deepEqual(b.skillActivations,[10]);assert.equal(b.skillUsed,true);assert.ok(b.avatarScale<1);
  assert.equal(b.consumeEvents().filter(e=>e==='ant-awaken').length,1);
  for(const seconds of [1,4,5,3]){assert.equal(b.useSkill(),false);advance(b,seconds);assert.equal(b.skillUses,0);assert.equal(b.skillRemaining,0);assert.equal(b.skillCooldown,0);assert.equal(b.skillUsesLeft,0);assert.equal(b.skillReady,false)}
  assert.deepEqual(b.skillActivations,[10]);assert.equal(b.consumeEvents().filter(e=>e==='ant-awaken').length,0);close(b.avatarScale,ANT_MIN_SCALE);finite(b);
 }
});

test('paused/invalid deltas freeze passive progress and a fresh retry starts at full size',()=>{
 const b=ant('hell');advance(b,15);const paused=JSON.stringify(b),size=b.avatarScale;
 for(const dt of [0,-1,NaN,Infinity])b.tick(dt);assert.equal(JSON.stringify(b),paused);assert.equal(b.avatarScale,size);
 advance(b,10);close(b.avatarScale,ANT_MIN_SCALE);advance(b,10);close(b.avatarScale,ANT_MIN_SCALE);
 const fresh=ant('hell');assert.equal(fresh.elapsed,0);assert.equal(fresh.avatarScale,1);assert.equal(fresh.skillAt,null);assert.equal(fresh.skillUsed,false);assert.deepEqual(fresh.skillActivations,[]);
});

test('a fatal step ending at10s never plays passive awakening after the failure',()=>{
 const b=ant();b.elapsed=9.999;b.hazards=[work(b.x,b.y-BOSS_AVATAR.centerOffset)];b.tick(.001);
 assert.equal(b.mode,'lost');assert.equal(b.skillUsed,false);assert.equal(b.skillAt,null);assert.equal(b.consumeEvents().includes('ant-awaken'),false);
 const frozen=JSON.stringify(b);b.tick(15);assert.equal(JSON.stringify(b),frozen);
});

test('tiny Ant really passes a16px gap which hits normal size, without shrinking the works',()=>{
 const small=ant(),normal=new AssignmentBoss('M01',7025,false,'shield');advance(small,20);advance(normal,20);
 for(const b of [small,normal]){b.moveTo(640,605);b.hazards=[work(597,580),work(683,580,{id:100000})]}
 const bounds=small.hazards.map(w=>({...w}));small.tick(.001);normal.tick(.001);
 assert.equal(normal.mode,'lost');assert.equal(small.mode,'playing');assert.equal(small.destroyed,0);assert.deepEqual(small.hazards,bounds);
 close(small.avatar.radius,2.66);close(small.y-small.avatar.centerOffset,598.98);
});

test('Ant is vulnerable to a direct hit and swept fast work at its actual scaled center',()=>{
 for(const fast of [false,true]){
  const b=ant();advance(b,20);b.moveTo(640,605);const center=b.y-b.avatar.centerOffset;
  b.hazards=[fast?work(b.x,center-50,{w:10,h:10,vy:4000}):work(b.x,center,{w:10,h:10})];
  b.tick(.025);assert.equal(b.mode,'lost');assert.equal(b.destroyed,0);assert.equal(b.consumeEvents().includes('hit'),true);
 }
});

test('all six active skills keep their published standard frame traces, budgets, collision and effect behavior',()=>{
 const traces:Record<string,string>={shield:'171a8e09228e7356af38cfc67b3d7abfd60170daec641a6dd0eb7901777d5334',laser:'92db399b6d6da1faa6fa18092095b933bf677c7b0e3f302a8cf9f992642326db',slow:'31610df0d67ebfebf1279966c26505cb9b11aab4f2045a8067a70d448a947cc4',pulse:'98fc8d7c0e745d6b8456c2fe479cdf2dc2f13e76237f8b0333289b21fd85d932',aegis:'1c4833303ac3204c834695aaef50cf6011a19be3b3f087bb4641d2effe12795c',supernova:'3d4f8e7f61fc02df30de67781d3bf66225c3fa35bd00159b49873cbf12e0d65d'};
 for(const [skill,expected] of Object.entries(traces)){
  const b=new AssignmentBoss('M01',7025,true,skill as SkillId),pilot=new QAPilot(),hash=createHash('sha256');
  for(let frame=0;frame<36*120&&b.mode==='playing';frame++){pilot.boss(b);b.tick(1/120);hash.update(JSON.stringify([b.x,b.y,b.elapsed,b.mode,b.hazards,b.warnings,b.spawned,b.destroyed,b.skillRemaining,b.skillUses,b.skillCooldown]))}
  assert.equal(b.mode,'won');assert.equal(hash.digest('hex'),expected,skill);
 }
});

test('late Ant geometry reduces actual collision risk on an identical neutral placement grid against all six unbuffed skills',()=>{
 const hits=new Map<SkillId,number>();
 for(const skill of ['shield','laser','slow','pulse','aegis','supernova','ant'] as SkillId[]){
  let collisions=0;
  for(let x=560;x<=720;x+=2)for(let y=480;y<=680;y+=2){
   const b=new AssignmentBoss('M01',1,false,skill);b.elapsed=20;b.hazards=[work(x,y)];b.tick(.001);
   if(b.mode==='lost')collisions++;
  }
  hits.set(skill,collisions);
 }
 // Same foot position and unchanged100×100 work at all8,181 world positions.
 // Timed clearing/invincibility is deliberately inactive: this measures the
 // permanent target-size benefit, not universal superiority over immunity.
 assert.equal(hits.get('ant'),1332);
 for(const skill of ['shield','laser','slow','pulse','aegis','supernova'] as SkillId[]){assert.equal(hits.get(skill),2745);assert.ok(hits.get('ant')!<hits.get(skill)!*.5)}
});
