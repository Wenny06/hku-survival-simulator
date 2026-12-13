import test from 'node:test';
import assert from 'node:assert/strict';
import {AssignmentBoss,type BossDifficulty,type FallingWork} from '../src/game/boss.ts';
import {CANNON_SHOTS,CANNON_COLUMNS,CANNON_COLUMN_PITCH,CANNON_COLUMN_WIDTH,CANNON_FLIGHT_SECONDS,SKILL_PRICES,SKILL_DURATION,PREMIUM_SKILLS,SKILLS,isCannonSkill,isInstantSkill,isPassiveSkill,isSkillId} from '../src/game/skills.ts';

const cannon=(difficulty:BossDifficulty='standard',charged=true)=>new AssignmentBoss('M01',7025,charged,'cannon',difficulty);
const work=(id:number,x:number,y:number,extra:Partial<FallingWork>={}):FallingWork=>({id,x,y,vx:0,vy:0,w:100,h:100,kind:0,angle:0,...extra});
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function advance(b:AssignmentBoss,seconds:number){let left=seconds;while(left>1e-9){const dt=Math.min(.013,left);b.hazards=[];b.warnings=[];b.moveTo(42,196);b.tick(dt);left-=dt;assert.equal(b.mode,'playing')}}

test('Cannon is a paid instant premium below Ant, with three shells and three Boss columns per shell',()=>{
 assert.equal(isSkillId('cannon'),true);assert.equal(isCannonSkill('cannon'),true);assert.equal(isInstantSkill('cannon'),true);assert.equal(isPassiveSkill('cannon'),false);
 for(const id of ['shield','laser','slow','pulse','aegis','supernova','ant',null,'CANNON']){assert.equal(isCannonSkill(id),false);assert.equal(isInstantSkill(id),false)}
 assert.equal(CANNON_SHOTS,3);assert.equal(CANNON_COLUMNS,3);assert.equal(CANNON_COLUMN_PITCH,106);assert.equal(CANNON_COLUMN_WIDTH,318);assert.equal(CANNON_FLIGHT_SECONDS,.7);assert.equal(SKILL_DURATION.cannon,0);assert.equal(SKILL_PRICES.cannon,300);assert.ok(SKILL_PRICES.cannon<SKILL_PRICES.ant);
 const entry=PREMIUM_SKILLS.find(s=>s.id==='cannon')!;assert.equal(entry.zh,'拿我的意大利炮来！');assert.equal(entry.en,'Bring My Italian Cannon!');assert.equal(entry.price,300);assert.equal(entry.instant,true);
 assert.equal(Object.values(SKILLS).some(s=>s.id==='cannon'),false,'Cannon is never a free native entitlement');
});

test('both Boss difficulties allow exactly three rapid manual shots without elapsed time, charge wait, active duration or cooldown',()=>{
 for(const difficulty of ['standard','hell'] as BossDifficulty[])for(const charged of [true,false]){
  const b=cannon(difficulty,charged);assert.equal(b.fireAt,null);assert.equal(b.fireOrigin,null);assert.equal(b.skillUsesLeft,3);assert.equal(b.skillReady,true);assert.equal(b.skillUsed,false);
  for(let i=1;i<=3;i++){assert.equal(b.useSkill(),true);assert.equal(b.elapsed,0);assert.equal(b.skillUses,i);assert.equal(b.skillUsesLeft,3-i);assert.equal(b.skillRemaining,0);assert.equal(b.skillCooldown,0);assert.equal(b.skillReady,i<3);assert.equal(b.fireAt,0)}
  assert.equal(b.skillAt,0);assert.deepEqual(b.skillActivations,[0,0,0]);assert.equal(b.skillUsed,true);assert.deepEqual(b.consumeEvents(),['cannon-shot','cannon-shot','cannon-shot']);
  const spent=JSON.stringify(b);assert.equal(b.useSkill(),false);assert.equal(JSON.stringify(b),spent);
 }
});

test('Cannon clears only centers inside the exact upward column, keeping side/below work and future warnings intact',()=>{
 const b=cannon(),ceiling=b.y-b.avatar.centerOffset,half=CANNON_COLUMN_WIDTH/2;
 b.hazards=[work(1,b.x,-900),work(2,b.x-half,100),work(3,b.x+half,ceiling-.001),work(4,b.x-half-.001,100),work(5,b.x+half+.001,100),work(6,b.x,ceiling),work(7,b.x,ceiling+.001),work(8,b.x,650),work(9,b.x+half+1,100,{w:400})];
 b.warnings=[{id:123,xs:[100,400,900],remaining:.6,gap:640,speed:420}];const warnings=structuredClone(b.warnings),remaining=structuredClone(b.hazards.slice(3));
 assert.ok(b.useSkill());assert.deepEqual(b.hazards,remaining);assert.equal(b.destroyed,3);assert.deepEqual(b.bursts.map(v=>({x:v.x,y:v.y,kind:v.kind})),[{x:b.x,y:-900,kind:0},{x:b.x-half,y:100,kind:0},{x:b.x+half,y:ceiling-.001,kind:0}]);
 assert.deepEqual(b.warnings,warnings);assert.equal(b.elapsed,0);assert.equal(b.avatarScale,1);
});

test('each shot uses the current player column and actual collision-center height, not the old position or feet',()=>{
 const b=cannon();b.moveTo(300,400);const ceiling=b.y-b.avatar.centerOffset;
 b.hazards=[work(1,300,ceiling-.001),work(2,640,300),work(3,300,ceiling),work(4,300,ceiling+.001)];
 assert.ok(b.useSkill());assert.deepEqual(b.hazards.map(w=>w.id),[2,3,4]);assert.equal(b.destroyed,1);assert.deepEqual(b.fireOrigin,{x:300,y:ceiling});
 b.moveTo(640,605);assert.deepEqual(b.fireOrigin,{x:300,y:ceiling},'the fired column stays anchored after movement');assert.ok(b.useSkill());assert.deepEqual(b.fireOrigin,{x:640,y:605-b.avatar.centerOffset});assert.deepEqual(b.hazards.map(w=>w.id),[3,4]);assert.equal(b.destroyed,2);
});

test('a flying shell clears new work only during its brief corridor window and never grants body immunity',()=>{
 const b=cannon();assert.ok(b.useSkill());b.hazards=[work(1,b.x,100)];b.tick(.1);
 assert.equal(b.mode,'playing');assert.equal(b.hazards.length,0);assert.equal(b.destroyed,1);assert.equal(b.skillRemaining,0);assert.equal(b.skillCooldown,0);
 b.hazards=[work(2,b.x,b.y-b.avatar.centerOffset)];assert.ok(b.useSkill());assert.equal(b.hazards.length,1);b.tick(.001);
 assert.equal(b.mode,'lost');assert.equal(b.destroyed,1);assert.equal(b.consumeEvents().includes('hit'),true);
 const lost=JSON.stringify(b);assert.equal(b.useSkill(),false);b.tick(5);assert.equal(JSON.stringify(b),lost);
});

test('first/latest shot clocks and the activation list persist without an expiry, while paused/invalid ticks remain inert',()=>{
 const b=cannon('hell');b.useSkill();advance(b,3.5);b.useSkill();close(b.fireAt!,3.5);assert.equal(b.skillAt,0);assert.deepEqual(b.skillActivations.map(t=>Math.round(t*10)/10),[0,3.5]);
 const frozen=JSON.stringify(b);for(const dt of [0,-1,NaN,Infinity])b.tick(dt);assert.equal(JSON.stringify(b),frozen);
 advance(b,10);assert.equal(b.skillReady,true);assert.equal(b.skillRemaining,0);assert.equal(b.skillCooldown,0);assert.ok(b.useSkill());close(b.fireAt!,13.5);assert.equal(b.skillAt,0);assert.equal(b.skillUsesLeft,0);
});

test('fresh attempts restore all three shots and clear all effect history; terminal wins cannot fire remaining shots',()=>{
 for(const difficulty of ['standard','hell'] as BossDifficulty[]){
  const old=cannon(difficulty);old.useSkill();old.useSkill();old.useSkill();
  const retry=cannon(difficulty);assert.equal(retry.skillUsesLeft,3);assert.equal(retry.skillUses,0);assert.equal(retry.skillRemaining,0);assert.equal(retry.skillCooldown,0);assert.equal(retry.fireAt,null);assert.equal(retry.fireOrigin,null);assert.equal(retry.skillAt,null);assert.deepEqual(retry.cannonShots,[]);assert.deepEqual(retry.skillActivations,[]);assert.deepEqual(retry.bursts,[]);
  retry.elapsed=retry.duration-.01;retry.tick(.01);assert.equal(retry.mode,'won');assert.equal(retry.useSkill(),false);
 }
});

test('three immediate shells retain independent firing origins and paused ticks freeze every flight',()=>{
 const b=cannon();for(const [x,y]of [[300,400],[640,500],[950,600]]){b.moveTo(x,y);assert.equal(b.useSkill(),true);}
 assert.deepEqual(b.cannonShots,[{id:1,x:300,y:357,at:0},{id:2,x:640,y:457,at:0},{id:3,x:950,y:557,at:0}]);
 const frozen=JSON.stringify(b);for(const dt of [0,-1,NaN,Infinity])b.tick(dt);assert.equal(JSON.stringify(b),frozen);
 b.moveTo(42,196);b.hazards=[work(1,300,100),work(2,640,100),work(3,950,100),work(4,42,300)];b.tick(.01);
 assert.deepEqual(b.hazards.map(w=>w.id),[4]);assert.equal(b.destroyed,3);assert.equal(b.cannonShots.length,3);
 advance(b,CANNON_FLIGHT_SECONDS-.01);assert.deepEqual(b.cannonShots,[]);assert.equal(b.skillCooldown,0);assert.equal(b.skillRemaining,0);
 assert.deepEqual(b.fireOrigin,{x:950,y:557},'last origin is retained as historical metadata');
});

test('new warning spawns and swept side entrants clear during flight, but later spawns survive its exact expiry',()=>{
 for(const difficulty of ['standard','hell'] as BossDifficulty[]){
  const b=cannon(difficulty);b.useSkill();b.warnings=[{id:111,xs:[640],remaining:.01,gap:100,speed:420}];b.tick(.02);
  assert.equal(b.spawned,1);assert.equal(b.destroyed,1);assert.equal(b.hazards.length,0);
  b.hazards=[work(200,400,100,{vx:19200}),work(201,400,700,{vx:19200})];b.tick(.025);
  assert.deepEqual(b.hazards.map(w=>w.id),[201],'crossing the upper corridor clears, while below-origin work remains');
  advance(b,CANNON_FLIGHT_SECONDS-.045);assert.equal(b.cannonShots.length,0);
  const destroyed=b.destroyed;b.hazards=[work(300,640,100)];b.tick(.001);assert.deepEqual(b.hazards.map(w=>w.id),[300]);assert.equal(b.destroyed,destroyed);
 }
});
