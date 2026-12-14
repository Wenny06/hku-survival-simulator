import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {AssignmentBoss,BOSS_SECONDS,BOSS_HELL_SECONDS,BOSS_SKILL_COOLDOWN,BOSS_SKILL_USES,BOSS_AVATAR,BOSS_HELL_PROFILE,bossDuration,parseBossDifficulty} from '../src/game/boss.ts';
import {SKILL_DURATION,type SkillId} from '../src/game/skills.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';

const SEEDS=[0,1,2,3,4,5,7,12,42,99,101,256,7025,99881,0x7fffffff,0xffffffff];
const SKILLS:SkillId[]=['shield','laser','slow','pulse','aegis','supernova'];
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const colliding=(b:AssignmentBoss)=>({id:9999,x:b.x,y:b.y-BOSS_AVATAR.centerOffset,vx:0,vy:0,w:90,h:90,kind:0,angle:0});

/** Independent practical pilot. It reads visible hazards, the displayed skill
 * clock and its own position; it never reads unseen rain or changes model outcomes.
 * Decisions are 100ms apart and movement is limited to 700px/s. */
function visiblePilot(b:AssignmentBoss,state:{target:number},frame:number){
 if(frame%12===0){
  let best={x:b.x,score:-Infinity};
  for(let x=55;x<=1225;x+=18){
   let clearance=180;
   for(const work of b.hazards){
    if(work.y<140)continue;
    const slow=b.skill==='slow'&&b.skillRemaining>0,clock=(562-work.y)/work.vy;
    const arrival=slow?(clock<=b.skillRemaining*.28?clock/.28:b.skillRemaining+clock-b.skillRemaining*.28):clock;
    if(arrival<-.15||arrival>1.7)continue;
    for(const t of [Math.max(0,arrival-.13),Math.max(0,arrival),Math.max(0,arrival+.13)]){
     const travel=slow?Math.min(t,b.skillRemaining)*.28+Math.max(0,t-b.skillRemaining):t;
     const px=b.x+clamp(x-b.x,-700*t,700*t);
     clearance=Math.min(clearance,Math.abs(px-(work.x+work.vx*travel))-work.w*.35-BOSS_AVATAR.radius);
    }
   }
   const score=clearance-Math.abs(x-b.x)*.025;
   if(score>best.score)best={x,score};
  }
  state.target=best.x;
  if(best.score<18&&b.elapsed>5&&b.skillReady)b.useSkill();
 }
 const before=b.x;b.moveTo(b.x+clamp(state.target-b.x,-700/120,700/120),605);
 assert.ok(Math.abs(b.x-before)<=700/120+1e-8);
}

test('difficulty is explicit and safe to parse; ordinary play remains the default 35-second finale',()=>{
 assert.equal(BOSS_SECONDS,35);assert.equal(BOSS_HELL_SECONDS,40);assert.equal(bossDuration(),35);assert.equal(bossDuration('standard'),35);assert.equal(bossDuration('hell'),40);
 for(const input of [undefined,null,'','standard','HELL',0,{},['hell']])assert.equal(parseBossDifficulty(input),'standard');
 assert.equal(parseBossDifficulty('hell'),'hell');
 const normal=new AssignmentBoss('M01',1),hell=new AssignmentBoss('M01',1,true,undefined,'hell');
 assert.equal(normal.difficulty,'standard');assert.equal(normal.duration,35);
 assert.equal(hell.difficulty,'hell');assert.equal(hell.duration,40);assert.equal(hell.remaining,40);
});

test('default storm retains its deterministic frame trace with the requested six-second skill rest',()=>{
 const boss=new AssignmentBoss('M01',7025),pilot=new QAPilot(),hash=createHash('sha256');
 for(let frame=0;frame<36*120&&boss.mode==='playing';frame++){
  pilot.boss(boss);boss.tick(1/120);
  hash.update(JSON.stringify([boss.x,boss.y,boss.elapsed,boss.mode,boss.hazards,boss.warnings,boss.spawned,boss.destroyed,boss.skillRemaining,boss.skillUses,boss.skillCooldown]));
 }
 assert.equal(boss.mode,'won');
 // V9.5 intentionally allows the second skill one second earlier. The RNG,
 // standard rain profile, pilot and frame serialization remain unchanged.
 assert.equal(hash.digest('hex'),'d965b9ce9ab6aefdc16d7aa3677bcadce156b517e9c4fd5a0e514134e53f0a3d');
});

test('Hell survives beyond the ordinary finish and clears exactly at 40 active seconds',()=>{
 const b=new AssignmentBoss('M01',7025,true,undefined,'hell');b.elapsed=34.99;b.tick(.01);
 assert.equal(b.mode,'playing');close(b.remaining,5);
 b.elapsed=39.99;b.hazards=[colliding(b)];b.tick(.01);
 assert.equal(b.mode,'won');assert.equal(b.elapsed,40);assert.equal(b.remaining,0);
 assert.equal(b.consumeEvents().filter(e=>e==='won').length,1);
 const frozen=JSON.stringify(b);for(const dt of [0,-1,NaN,Infinity,5])b.tick(dt);assert.equal(JSON.stringify(b),frozen);
 const hit=new AssignmentBoss('M01',1,true,undefined,'hell');hit.elapsed=35;hit.hazards=[colliding(hit)];hit.tick(.01);assert.equal(hit.mode,'lost');
});

test('all six Hell skills retain two uses, full advertised effects and six seconds of cooldown after each effect',()=>{
 assert.equal(BOSS_SKILL_USES,2);assert.equal(BOSS_SKILL_COOLDOWN,6);
 for(const skill of SKILLS){
  const b=new AssignmentBoss('M01',7025,true,skill,'hell');assert.ok(b.useSkill());
  const advance=(seconds:number)=>{let left=seconds;while(left>1e-8){const dt=Math.min(.01,left);b.hazards=[];b.warnings=[];b.moveTo(42,196);b.tick(dt);left-=dt;assert.equal(b.mode,'playing')}};
  advance(SKILL_DURATION[skill]);close(b.skillRemaining,0);close(b.skillCooldown,6);assert.equal(b.useSkill(),false);
  advance(5.999);assert.equal(b.useSkill(),false);advance(.001);assert.ok(b.useSkill());close(b.skillActivations[1],SKILL_DURATION[skill]+6);
  assert.equal(b.skillUsesLeft,0);advance(SKILL_DURATION[skill]+6);assert.equal(b.useSkill(),false);
 }
});

test('Hell generation is deterministic and delivers substantially more accepted rain and fall speed than V7.1',()=>{
 // Independently recorded from published V7.1 using this exact seed/path/time
 // protocol. Clearing each frame isolates generation; this is not a win test.
 const prior={count:8126,seconds:45,meanVY:359.3402808945943};
 let count=0,speed=0,peakSpeed=0,oldRouteCrossings=0;
 for(const seed of SEEDS){
  const b=new AssignmentBoss('M01',seed,false,undefined,'hell'),twin=new AssignmentBoss('M01',seed,false,undefined,'hell');
  for(let frame=0;frame<BOSS_HELL_SECONDS*120;frame++){
   const x=640+240*Math.sin(frame/120*.37);b.moveTo(x,605);twin.moveTo(x,605);
   b.hazards=[];twin.hazards=[];b.tick(1/120);twin.tick(1/120);
   assert.deepEqual(b.hazards,twin.hazards);assert.deepEqual(b.warnings,twin.warnings);
   for(const w of b.hazards){
    count++;speed+=w.vy;peakSpeed=Math.max(peakSpeed,w.vy);
    for(const value of [w.x,w.y,w.vx,w.vy,w.w,w.h,w.angle])assert.ok(Number.isFinite(value));
    assert.ok(w.w>=78&&w.w<=108&&w.h>0&&w.vy>=330&&w.vy<=638);
    assert.ok(Math.abs(w.vx)<=128.25+1e-8);
    const arrival=(562-w.y)/w.vy,oldRoute=640+300*Math.sin((b.elapsed+arrival)*.3);
    if(Math.abs(w.x+w.vx*arrival-oldRoute)<80)oldRouteCrossings++;
   }
  }
  assert.equal(b.mode,'won');assert.equal(b.elapsed,40);assert.equal(b.spawned,twin.spawned);
 }
 const currentRate=count/BOSS_HELL_SECONDS,priorRate=prior.count/prior.seconds;
 assert.ok(currentRate>priorRate*2.25&&currentRate<priorRate*2.75,`${currentRate} vs ${priorRate} accepted works per second`);
 assert.ok(speed/count>prior.meanVY*1.4&&speed/count<prior.meanVY*1.6);
 assert.ok(peakSpeed>630&&peakSpeed<=638);
 assert.ok(oldRouteCrossings>500,'ordinary rain must freely cross the formerly protected route');
});

test('Hell barrage warnings release exactly their marked columns and frozen speeds, including across stage changes',()=>{
 let releases=0,boundaryReleases=0;
 const b=new AssignmentBoss('M01',7025,false,undefined,'hell');
 const issued=new Map<number,{stage:number;speed:number;xs:number[];gap:number}>();
 for(let frame=0;frame<BOSS_HELL_SECONDS*120;frame++){
  const previous=[...b.warnings];b.hazards=[];b.tick(1/120);
  for(const warning of b.warnings){
   assert.ok(warning.remaining>0&&warning.remaining<=BOSS_HELL_PROFILE.barrageWarning);
   assert.ok(warning.xs.length>=8&&warning.xs.length<=10);
   assert.ok(warning.xs.every(x=>Math.abs(x-warning.gap)>=165));
   if(!issued.has(warning.id))issued.set(warning.id,{stage:b.stage,speed:warning.speed!,xs:[...warning.xs],gap:warning.gap});
  }
  for(const warning of previous)if(!b.warnings.some(w=>w.id===warning.id)){
   const mark=issued.get(warning.id)!;
   const released=b.hazards.filter(w=>w.vx===0&&w.vy===mark.speed);
   assert.deepEqual(released.map(w=>w.x),mark.xs);
   assert.ok(released.every(w=>Math.abs(w.x-mark.gap)>=165));
   assert.equal(mark.speed,BOSS_HELL_PROFILE.barrageFallBase+mark.stage*BOSS_HELL_PROFILE.barrageFallRamp);
   if(mark.stage!==b.stage)boundaryReleases++;
   releases++;
  }
 }
 assert.ok(releases>=25);assert.ok(boundaryReleases>0,'exercise the 9.15s warning that releases after 10s');
});

test('fast Hell work uses swept collision and terminal/invalid ticks cannot alter the result',()=>{
 const b=new AssignmentBoss('M01',1,false,undefined,'hell');
 b.hazards=[{id:999,x:640,y:400,vx:0,vy:638,w:100,h:100,kind:0,angle:0}];
 b.tick(.5);assert.equal(b.mode,'lost');assert.ok(b.elapsed<.3,'catch the work while it crosses the avatar');
 const terminal=JSON.stringify(b);for(const dt of [0,-1,NaN,Infinity,.5])b.tick(dt);assert.equal(JSON.stringify(b),terminal);
 for(const assisted of [false,true]){
  const slow=new AssignmentBoss('M02',1,true,'slow','hell');slow.assisted=assisted;slow.useSkill();
  slow.hazards=[{id:999,x:1000,y:0,vx:100,vy:600,w:100,h:100,kind:0,angle:0}];
  slow.tick(.1);close(slow.hazards[0].y,600*.1*.28*(assisted?.9:1));
  close(slow.hazards[0].x,1000+100*.1*.28*(assisted?.9:1));close(slow.elapsed,.1);
 }
});

test('hard-storm calibration keeps finite clocks, bounded movement and the actual skill budget without requiring a winning pilot',()=>{
 let collisions=0;
 for(const skill of SKILLS)for(const seed of SEEDS){
  const b=new AssignmentBoss('M01',seed,true,skill,'hell'),state={target:640};
  for(let frame=0;frame<(BOSS_HELL_SECONDS+1)*120&&b.mode==='playing';frame++){
   visiblePilot(b,state,frame);b.tick(1/120);
   assert.ok(Number.isFinite(b.elapsed)&&b.elapsed>=0&&b.elapsed<=40);
   assert.ok(b.skillRemaining>=0&&b.skillRemaining<=SKILL_DURATION[skill]);
   assert.ok(b.skillCooldown>=0&&b.skillCooldown<=6);assert.ok(b.skillUses<=2);
  }
  assert.ok(b.mode==='won'||b.mode==='lost');if(b.mode==='lost')collisions++;
  assert.ok(b.skillActivations.every((at,i)=>i===0||at-b.skillActivations[i-1]>=SKILL_DURATION[skill]+6-1e-7));
 }
 assert.ok(collisions>0,'the new expert storm no longer reserves an automatic safe route');
});
