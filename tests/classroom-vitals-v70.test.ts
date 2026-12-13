import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTIONS_V2,ClassroomV2,ENERGY_DECAY_PER_SECOND,STAMINA_DECAY_PER_SECOND,VITALS_GRACE_SECONDS,FOOD_SECONDS,VITAL_LOCK_THRESHOLDS,vitalLockCount} from '../src/game/classroom-v2.ts';

const near=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<1e-7,`${actual} != ${expected}`);
function setBars(c:ClassroomV2,energy:number,stamina:number){c.energy=energy;c.stamina=stamina;c.tick(.001);return c}

test('both resource drains increase slightly without changing the initial grace or assistance multiplier',()=>{
 assert.equal(ENERGY_DECAY_PER_SECOND,2);assert.equal(STAMINA_DECAY_PER_SECOND,1.65);assert.equal(VITALS_GRACE_SECONDS,3);
 for(const assisted of [false,true]){
  const c=new ClassroomV2(7025);c.assisted=assisted;c.tick(3);near(c.energy,100);near(c.stamina,100);c.tick(1);
  near(c.energy,100-2*(assisted?.75:1));near(c.stamina,100-1.65*(assisted?.75:1));
 }
});

test('each bar independently freezes the exact tier at 50/40/30/20/10/0, including each boundary',()=>{
 assert.deepEqual(VITAL_LOCK_THRESHOLDS,[50,40,30,20,10,0]);
 for(const kind of ['energy','stamina'] as const)for(const [index,threshold]of VITAL_LOCK_THRESHOLDS.entries()){
  for(const [value,count]of [[threshold+.001,index],[threshold,index+1],[Math.max(0,threshold-.001),index+1]]){
   const c=new ClassroomV2(1027);c[kind]=value;c.tick(.001);
   assert.equal(c.blockedActions.length,count,`${kind}=${value}`);assert.equal(new Set(c.blockedActions).size,count);
   assert.equal(vitalLockCount(value),count);assert.ok(c.blockedActions.every(action=>Object.hasOwn(ACTIONS_V2,action)));
  }
 }
});

test('simultaneous low bars use the worse severity rather than adding locks twice',()=>{
 for(const [energy,stamina,count]of [[50,50,1],[40,40,2],[30,50,3],[50,20,4],[10,40,5],[0,100,6],[100,0,6]]){
  const c=setBars(new ClassroomV2(2702),energy,stamina);assert.equal(c.blockedActions.length,count);assert.equal(vitalLockCount(energy,stamina),count);
 }
});

test('locks retain one nested random order as either limiting bar worsens and recovers',()=>{
 const c=new ClassroomV2(1977),prefixes:string[][]=[];
 for(const value of [50,40,30,20,10,0]){setBars(c,value,100);const previous=prefixes.at(-1)||[];assert.deepEqual(c.blockedActions.slice(0,previous.length),previous);prefixes.push([...c.blockedActions]);}
 const order=[...c.blockedActions];
 for(const value of [10,20,30,40,50]){setBars(c,100,value);assert.deepEqual(c.blockedActions,order.slice(0,vitalLockCount(value)));}
 setBars(c,50.01,50.01);assert.deepEqual(c.blockedActions,[]);assert.equal(c.needsRecovery,false);
});

test('all six frozen reactions still leave the real Z/E recovery actions available during teaching',()=>{
 for(const [kind,action]of [['energy','sleep'],['stamina','eat']] as const){
  const c=new ClassroomV2(1703);c.elapsed=4;setBars(c,kind==='energy'?0:100,kind==='stamina'?0:100);
  assert.equal(c.blockedActions.length,6);const locked=[...c.blockedActions];for(const reaction of locked)assert.equal(c.selectAction(reaction),false);
  assert.equal(c.selectAction(action),true);c.tick(action==='sleep'?.1:FOOD_SECONDS);
  assert.ok(c[kind]>0);assert.ok(c.blockedActions.length<6);assert.deepEqual(c.blockedActions,locked.slice(0,c.blockedActions.length));assert.equal(c.mode,'playing');
 }
});

test('real recovery above fifty removes the warning and all remaining locks immediately',()=>{
 for(const [kind,action]of [['energy','sleep'],['stamina','eat']] as const){
  const c=new ClassroomV2(7025);c.elapsed=4;setBars(c,kind==='energy'?49:100,kind==='stamina'?49:100);
  assert.equal(c.needsRecovery,true);assert.equal(c.blockedActions.length,1);assert.equal(c.selectAction(action),true);c.tick(action==='sleep'?.2:FOOD_SECONDS);
  assert.ok(c[kind]>50);assert.equal(c.needsRecovery,false);assert.deepEqual(c.blockedActions,[]);
 }
});

test('half-bar warning flags include exactly fifty without changing the critical character-pose threshold',()=>{
 const c=new ClassroomV2();assert.equal(c.needsRecovery,false);
 c.energy=50;assert.equal(c.energyWarning,true);assert.equal(c.staminaWarning,false);assert.equal(c.needsRecovery,true);assert.equal(c.lowVitals,false);
 c.energy=50.001;c.stamina=50;assert.equal(c.energyWarning,false);assert.equal(c.staminaWarning,true);assert.equal(c.lowVitals,false);
 c.energy=10;c.stamina=10;assert.equal(c.needsRecovery,true);assert.equal(c.lowVitals,false);c.energy=9.999;assert.equal(c.lowEnergy,true);
});

test('a quiz freezes every tier and half-bar warning while only its answer clock advances',()=>{
 for(const threshold of VITAL_LOCK_THRESHOLDS){
  const c=setBars(new ClassroomV2(1987),threshold,100);c.suspicion=100;c.tick(.001);assert.equal(c.mode,'quiz');
  const before={energy:c.energy,stamina:c.stamina,elapsed:c.elapsed,locked:[...c.blockedActions],warning:c.needsRecovery};c.tick(1.5);
  assert.deepEqual({energy:c.energy,stamina:c.stamina,elapsed:c.elapsed,locked:c.blockedActions,warning:c.needsRecovery},before);near(c.quizRemaining,6.5);
  assert.equal(c.answer(c.quiz!.correctId),true);assert.equal(c.mode,'playing');assert.equal(c.needsRecovery,true);assert.deepEqual(c.blockedActions,before.locked);
 }
});
