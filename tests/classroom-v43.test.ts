import test from 'node:test';
import assert from 'node:assert/strict';
import {ClassroomV2,ENERGY_DECAY_PER_SECOND,STAMINA_DECAY_PER_SECOND,FOOD_RESTORE,FOOD_SECONDS} from '../src/game/classroom-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
function empty(kind:'energy'|'stamina',at=4){const c=new ClassroomV2(1703);c.elapsed=at;c[kind]=0;c.tick(.001);return c;}

test('both bars begin full and are unchanged for exactly the first three active seconds',()=>{
 const c=new ClassroomV2();close(c.energy,100);close(c.stamina,100);c.tick(2.999);close(c.energy,100);close(c.stamina,100);c.tick(.001);close(c.energy,100);close(c.stamina,100);c.tick(1);close(c.energy,100-ENERGY_DECAY_PER_SECOND);close(c.stamina,100-STAMINA_DECAY_PER_SECOND);
});
test('restoring one bar never stops the other bar draining or resets the initial grace',()=>{
 const c=new ClassroomV2();c.tick(4);c.energy=40;c.stamina=40;c.selectAction('sleep');c.tick(1);close(c.energy,40+12-ENERGY_DECAY_PER_SECOND);close(c.stamina,40-STAMINA_DECAY_PER_SECOND);const gain=FOOD_RESTORE[c.currentFood];c.selectAction('eat');c.tick(FOOD_SECONDS);close(c.energy,40+12-ENERGY_DECAY_PER_SECOND*(1+FOOD_SECONDS));close(c.stamina,40-STAMINA_DECAY_PER_SECOND*(1+FOOD_SECONDS)+gain);assert.equal(c.activeAction,null);c.tick(.5);close(c.stamina,40-STAMINA_DECAY_PER_SECOND*(1+FOOD_SECONDS+.5)+gain);
});
test('toggling gestures and partial bites never gives instant resource rewards',()=>{
 const c=new ClassroomV2();c.elapsed=4;c.energy=50;c.stamina=50;
 for(let i=0;i<20;i++){c.selectAction('sleep');c.selectAction('sleep');c.selectAction('eat');c.selectAction('eat')}
 close(c.energy,50);close(c.stamina,50);assert.equal(c.foodsEaten,0);
 c.selectAction('eat');c.tick(.5);c.selectAction('eat');c.tick(.2);close(c.foodProgress,.5);assert.equal(c.foodsEaten,0);
});
for(const kind of ['energy','stamina'] as const){
 test(`${kind} empty locks all six unique stable reactions, while recovery controls remain available`,()=>{
  const c=empty(kind),locked=[...c.blockedActions];assert.equal(locked.length,6);assert.equal(new Set(locked).size,6);assert.ok(locked.every(a=>!['sleep','eat'].includes(a)));
  for(let i=0;i<5;i++)c.tick(.05);assert.deepEqual(c.blockedActions,locked);for(const action of locked)assert.equal(c.selectAction(action),false);
  c.elapsed=7.99;c.tick(.01);assert.ok(c.decision);const q=c.decision,suspicion=c.suspicion;
  for(const action of locked)assert.equal(c.selectAction(action),false);assert.equal(c.decision,q);close(c.suspicion,suspicion);assert.equal(c.stats.correctChoices+c.stats.wrongChoices,0);
 });
 test(`${kind} restores its empty bar and releases at least one lock without a new attempt`,()=>{
  const c=empty(kind);assert.ok(c.selectAction(kind==='energy'?'sleep':'eat'));
  c.tick(kind==='energy'?.1:FOOD_SECONDS);assert.ok(c[kind]>0);assert.ok(c.blockedActions.length<6);assert.equal(c.mode,'playing');assert.equal(c.timesPicked,0);
 });
}
test('nested locks keep the same ordering while the depleted resource changes',()=>{
 const c=empty('energy'),locks=[...c.blockedActions];c.stamina=0;c.energy=10;c.tick(.01);assert.deepEqual(c.blockedActions,locks);c.selectAction('eat');c.tick(FOOD_SECONDS);assert.deepEqual(c.blockedActions,locks.slice(0,5));
});
test('the loss is immediate when both bars are zero and does not consume a professor rescue',()=>{
 const c=new ClassroomV2();c.elapsed=4;c.energy=0;c.stamina=0;c.tick(.01);assert.equal(c.mode,'lost');assert.equal(c.stats.lossReason,'exhausted');assert.equal(c.emergencySaveAvailable,true);assert.equal(c.timesPicked,0);c.tick(2);assert.equal(c.consumeEvents().filter(e=>e.type==='lost').length,1);
});
test('a large tick cannot skip the exact double depletion boundary into a later call',()=>{
 const c=new ClassroomV2();c.elapsed=4;c.energy=.2*ENERGY_DECAY_PER_SECOND;c.stamina=.2*STAMINA_DECAY_PER_SECOND;c.tick(4);assert.equal(c.mode,'lost');close(c.elapsed,4.2);assert.equal(c.stats.lossReason,'exhausted');assert.equal(c.timesPicked,0);
});
test('an exactly completed bite at the depletion boundary restores stamina before testing exhaustion',()=>{
 const c=new ClassroomV2();c.elapsed=4;c.energy=0;c.stamina=FOOD_SECONDS*STAMINA_DECAY_PER_SECOND;const gain=FOOD_RESTORE[c.currentFood];c.selectAction('eat');c.tick(FOOD_SECONDS);assert.equal(c.mode,'playing');close(c.stamina,gain);assert.equal(c.foodsEaten,1);assert.equal(c.blockedActions.length,6);
});
test('the critical character pose remains below ten, separately from the half-bar warning',()=>{
 const c=new ClassroomV2();c.energy=10;c.stamina=10;assert.equal(c.lowVitals,false);c.energy=9.999;assert.equal(c.lowEnergy,true);assert.equal(c.lowStamina,false);c.energy=10;c.stamina=0;assert.equal(c.lowVitals,true);assert.equal(c.lowEnergy,false);
});
test('rescue freezes both bars, partial food and lock selection while only its own clock advances',()=>{
 const c=empty('stamina');c.selectAction('eat');c.tick(.4);c.suspicion=100;c.tick(.01);assert.equal(c.mode,'quiz');const before={energy:c.energy,stamina:c.stamina,locks:[...c.blockedActions],progress:c.foodProgress,elapsed:c.elapsed};c.tick(3);assert.deepEqual({energy:c.energy,stamina:c.stamina,locks:c.blockedActions,progress:c.foodProgress,elapsed:c.elapsed},before);close(c.quizRemaining,5);c.answer(c.quiz!.correctId);assert.equal(c.blockedActions.length,6);c.selectAction('eat');c.tick(FOOD_SECONDS-.4);assert.ok(c.stamina>0);assert.ok(c.blockedActions.length<6);
});
test('ordinary pause represented by no tick freezes all resource and lock state',()=>{
 const c=empty('energy'),before=JSON.stringify(c);for(const dt of [0,-1,Infinity,NaN])c.tick(dt);assert.equal(JSON.stringify(c),before);
});
test('retry constructs a fully restored classroom without retaining fatigue or action locks',()=>{
 const old=empty('energy'),retry=new ClassroomV2();assert.equal(old.blockedActions.length,6);close(retry.energy,100);close(retry.stamina,100);assert.deepEqual(retry.blockedActions,[]);assert.equal(retry.foodsEaten,0);assert.equal(retry.elapsed,0);
});
test('ordinary action pilot can manage both resources across multiple professor patterns',()=>{
 for(const seed of [1,8,7025,9702,18714]){const c=new ClassroomV2(seed),p=new QAPilot();for(let i=0;i<8000&&c.mode!=='won'&&c.mode!=='lost';i++){p.classroom(c);c.tick(1/120)}assert.equal(c.mode,'won',String(seed));close(c.energy,100);assert.ok(c.stamina>10);assert.ok(c.foodsEaten>=3);assert.equal(c.timesPicked,0);assert.equal(c.stats.correctChoices,5)}
});
