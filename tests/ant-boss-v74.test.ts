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

test('all six active skills keep standard physics, budgets and full effects with the requested six-second rest',()=>{
 // The serialized trace includes skillCooldown, intentionally changed by V9.5.
 // Side-by-side V9.1 verification found identical physics before the new rest
 // boundary, then at most 4.82e-11 integration roundoff with the same rain,
 // collisions, single skill activation and successful outcome in all six runs.
 const traces:Record<string,string>={shield:'d965b9ce9ab6aefdc16d7aa3677bcadce156b517e9c4fd5a0e514134e53f0a3d',laser:'faca06f4ff46f7f60e325b57dcf2afc2097d6cb4ba5e97b51c0b8593eee614ac',slow:'5688f6c727347eed26e79ae9ae4354156d4f3b81cf1b3a5142c4512c32783d3e',pulse:'2f84ddf74d8d6eed97db6e826eacf7cefb0ddd53643c8b786ab35fe41aa5fdf0',aegis:'eefaafde36b5ccacb51eefc1a16760686b772a91c5dbd51a90a9b6fdd7cd0869',supernova:'e354163da0db9bb5329c0820ef9b2bc830cf3f64d8881d494d4aa75e2b6c314a'};
 for(const [skill,expected] of Object.entries(traces)){
  const b=new AssignmentBoss('M01',7025,true,skill as SkillId),pilot=new QAPilot(),hash=createHash('sha256');
  for(let frame=0;frame<36*120&&b.mode==='playing';frame++){pilot.boss(b);b.tick(1/120);hash.update(JSON.stringify([b.x,b.y,b.elapsed,b.mode,b.hazards,b.warnings,b.spawned,b.destroyed,b.skillRemaining,b.skillUses,b.skillCooldown]))}
  assert.equal(b.mode,'won');assert.equal(b.skillActivations.length,1);close(b.skillActivations[0],20+1/120);assert.equal(hash.digest('hex'),expected,skill);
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
