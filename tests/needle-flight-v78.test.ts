import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNeedle,fireNeedle,tickNeedle,needleCanFire,needleShowsRestartHint,needleCanFinish,needleVisualState,needleAngleDistance,NEEDLE_SPEED,NEEDLE_SHOT_SPEEDS,NEEDLE_FLIGHT_SECONDS,NEEDLE_DEFLECT_SECONDS,NEEDLE_RESET_HINT_SECONDS,NEEDLE_RESTART_SECONDS,NEEDLE_SUCCESS_HOLD_SECONDS,NEEDLE_FIRE_ANGLE} from '../src/game/precision-incidents-v77.ts';
import {RunnerV2,RUNNER_CONFIG,encounterStorySeconds} from '../src/game/runner-v2.ts';
import {randomSeed} from '../src/game/config.ts';
import {EncounterDemoPlayback,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function safe(seed=7025){const q=makeNeedle(randomSeed(seed));for(let i=0;i<2000&&!needleCanFire(q);i++)tickNeedle(q,1/120);assert.ok(needleCanFire(q));return q;}
function blocked(seed=7025){const q=makeNeedle(randomSeed(seed));q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;return q;}
function incident(){const r=new RunnerV2(7025);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='needle';r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);assert.equal(r.encounter!.stage,'input');r.consumeEvents();return r;}

test('Space starts a real flight and rejects repeats without immediately deciding or adding a pin',()=>{
 const q=safe(),angle=q.angle;assert.equal(q.speed,1.5);assert.equal(NEEDLE_SPEED,1.5);assert.deepEqual(NEEDLE_SHOT_SPEEDS,[1.5,2,2.65]);assert.equal(fireNeedle(q),'launched');assert.equal(q.phase,'flying');assert.equal(q.failed,false);assert.equal(q.inserted,false);assert.equal(q.pins.length,9);assert.equal(q.lastAngle,null);assert.equal(fireNeedle(q),null);
 const initial=needleVisualState(q);assert.equal(initial.tipY,242);assert.equal(initial.x,170);assert.equal(tickNeedle(q,NEEDLE_FLIGHT_SECONDS/2),null);near(needleAngleDistance(q.angle,angle),q.speed*NEEDLE_FLIGHT_SECONDS/2);const midway=needleVisualState(q);assert.ok(midway.tipY<initial.tipY);assert.ok(midway.tipY>184);assert.equal(q.pins.length,9);
 assert.equal(tickNeedle(q,NEEDLE_FLIGHT_SECONDS/2),'inserted');assert.equal(q.phase,'inserted');assert.equal(q.pins.length,10);assert.equal(q.failed,false);near(needleAngleDistance(q.pins[9]+q.angle,NEEDLE_FIRE_ANGLE),0);assert.equal(needleVisualState(q).visible,false);assert.equal(needleCanFinish(q),false);
 const landed=q.angle;assert.equal(tickNeedle(q,NEEDLE_SUCCESS_HOLD_SECONDS-.001),null);assert.equal(needleCanFinish(q),false);near(q.angle,landed);assert.equal(tickNeedle(q,.001),null);assert.equal(needleCanFinish(q),false);assert.equal(q.phase,'ready');assert.equal(q.inserted,false);assert.equal(q.insertions,1);near(q.speed,NEEDLE_SHOT_SPEEDS[1]);assert.equal(tickNeedle(q,10),null);assert.equal(q.pins.length,10);
});

test('a blocked pin visibly rebounds, holds an automatic-restart hint, then automatically retries the same pin',()=>{
 const q=blocked(),initial=q.angle,fixed=[...q.fixedPins];assert.equal(needleCanFire(q),false);assert.equal(fireNeedle(q),'launched');assert.equal(tickNeedle(q,.239),null);assert.equal(q.failed,false);assert.equal(tickNeedle(q,.001),'hit');assert.equal(q.phase,'deflected');assert.equal(q.collisionPin,0);assert.equal(q.pins.length,9);near(needleAngleDistance(q.angle,initial+q.direction*q.speed*NEEDLE_FLIGHT_SECONDS),0);
 const impact=needleVisualState(q);near(impact.x,impact.impactPoint.x);near(impact.tipY,impact.impactPoint.y);assert.equal(needleShowsRestartHint(q),false);assert.equal(fireNeedle(q),null);
 tickNeedle(q,NEEDLE_DEFLECT_SECONDS/2);const rebound=needleVisualState(q);assert.ok(Math.abs(rebound.x-impact.x)>20);assert.ok(rebound.tipY>impact.tipY);near(Math.abs(rebound.rotation),40);near(rebound.opacity,.5);assert.equal(needleShowsRestartHint(q),false);
 assert.equal(tickNeedle(q,NEEDLE_DEFLECT_SECONDS/2),null);assert.equal(needleShowsRestartHint(q),true);assert.equal(needleVisualState(q).visible,false);const frozen=q.angle;tickNeedle(q,NEEDLE_RESET_HINT_SECONDS-.001);near(q.angle,frozen);assert.equal(q.phase,'deflected');assert.equal(q.attempt,1);
 tickNeedle(q,.001);assert.equal(q.phase,'ready');assert.equal(q.attempt,2);assert.equal(q.insertions,0);assert.equal(q.speed,1.5);assert.deepEqual(q.pins,fixed);assert.equal(q.failed,false);assert.equal(q.angle,frozen);assert.equal(needleVisualState(q).visible,true);
});

test('the predictive timing aid chooses impact gaps, and frame slicing cannot change hit, landing or hold age',()=>{
 for(let seed=0;seed<256;seed++){
  const q=makeNeedle(randomSeed(seed)),expected=needleCanFire(q),one=structuredClone(q),many=structuredClone(q);fireNeedle(one);fireNeedle(many);
  const result=tickNeedle(one,.37);let impacts=0;for(let n=0;n<37;n++)if(tickNeedle(many,.01))impacts++;
  assert.equal(result,expected?'inserted':'hit');assert.equal(impacts,1);assert.equal(one.phase,many.phase);near(needleAngleDistance(one.angle,many.angle),0);near(one.phaseAge,many.phaseAge);assert.equal(one.collisionPin,many.collisionPin);assert.equal(one.pins.length,many.pins.length);
 }
});

test('all three safe shots remain available across randomized layouts and frame partitions',()=>{
 for(let seed=0;seed<128;seed++){
  const q=makeNeedle(randomSeed(seed));
  for(let pin=1;pin<=3;pin++){
   for(let step=0;step<2400&&!needleCanFire(q);step++)tickNeedle(q,1/120);assert.ok(needleCanFire(q),`seed ${seed}, pin ${pin}`);
   const one=structuredClone(q),many=structuredClone(q);fireNeedle(one);fireNeedle(many);assert.equal(tickNeedle(one,1.4),'inserted');let landings=0;for(let step=0;step<140;step++)if(tickNeedle(many,.01)==='inserted')landings++;
   assert.equal(landings,1);assert.equal(one.insertions,pin);assert.equal(one.phase,many.phase);near(needleAngleDistance(one.angle,many.angle),0);near(one.phaseAge,many.phaseAge);near(one.speed,many.speed);assert.equal(one.pins.length,many.pins.length);one.pins.forEach((angle,index)=>near(needleAngleDistance(angle,many.pins[index]),0));Object.assign(q,one);
  }
  assert.equal(needleCanFinish(q),true);assert.equal(q.pins.length,12);
 }
});

test('paused/invalid deltas never advance flight, landing, rebound or wheel state',()=>{
 for(const q of [safe(1),blocked(2)]){fireNeedle(q);tickNeedle(q,.12);const halfway=JSON.stringify(q);for(const dt of [0,-1,NaN,Infinity])tickNeedle(q,dt);assert.equal(JSON.stringify(q),halfway);tickNeedle(q,.12);const landed=JSON.stringify(q);for(const dt of [0,-1,NaN,Infinity])tickNeedle(q,dt);assert.equal(JSON.stringify(q),landed);}
});

test('Runner counts each collision once and auto-restarts after active animation time without a click or success',()=>{
 for(const arcade of [false,true]){
  const r=arcade?new RunnerV2(7025):incident();if(arcade){r.startArcade({kind:'incident',game:'needle'});r.tick(RUNNER_CONFIG.eventInstructionTime)}const e=r.encounter!,q=e.needle!;
  for(let n=0;n<2400&&!needleCanFire(q);n++)r.tick(1/120);assert.ok(r.fireNeedle());r.tick(NEEDLE_FLIGHT_SECONDS+NEEDLE_SUCCESS_HOLD_SECONDS);assert.equal(q.insertions,1);const preservedPins=[...q.pins];r.consumeEvents();
  for(let miss=1;miss<=2;miss++){
   q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;assert.equal(r.fireNeedle(),true);assert.equal(r.wrongAnswers,miss-1);r.tick(.239);assert.equal(r.wrongAnswers,miss-1);r.tick(.001);
   assert.equal(r.wrongAnswers,miss);assert.equal(e.failures,miss);assert.equal(r.doorWait,miss);assert.equal(e.stage,'input');assert.equal(r.consumeEvents().filter(x=>x==='encounter:needle:hit').length,1);
   r.tick(.55);assert.equal(q.phase,'deflected');const snapshot=JSON.stringify(q);for(const dt of [0,-1,NaN,Infinity])r.tick(dt);assert.equal(JSON.stringify(q),snapshot);
   r.tick(.699);assert.equal(q.attempt,miss);r.tick(.001);assert.equal(q.attempt,miss+1);assert.equal(q.phase,'ready');assert.equal(q.insertions,1);assert.equal(q.speed,2);assert.deepEqual(q.pins,preservedPins);assert.equal(r.wrongAnswers,miss);assert.equal(e.stage,'input');
   const events=r.consumeEvents();assert.equal(events.filter(x=>x==='encounter:needle:restart').length,1);assert.equal(events.filter(x=>x==='encounter:needle:clear').length,0);assert.equal(events.filter(x=>x==='encounter:needle:hit').length,0);
  }
 }
});

test('three landed pins accelerate the wheel and only the third completed hold resolves the Runner incident',()=>{
 const r=incident(),e=r.encounter!,q=e.needle!;
 for(let pin=1;pin<=3;pin++){
  for(let n=0;n<2400&&!needleCanFire(q);n++)r.tick(1/120);assert.ok(needleCanFire(q));assert.equal(r.fireNeedle(),true);assert.equal(q.speed,NEEDLE_SHOT_SPEEDS[pin-1]);r.tick(.24);
  assert.equal(q.pins.length,9+pin);assert.equal(q.insertions,pin);near(q.speed,NEEDLE_SHOT_SPEEDS[Math.min(pin,2)]);assert.equal(q.phase,'inserted');assert.equal(e.stage,'input');assert.equal(r.fireNeedle(),false);
  const elapsed=r.elapsed,state=JSON.stringify(q);r.tick(0);assert.equal(JSON.stringify(q),state);assert.equal(r.elapsed,elapsed);
  r.tick(.999);assert.equal(e.stage,'input');r.tick(.001);assert.equal(e.stage,pin===3?'outcome':'input');assert.equal(q.phase,pin===3?'inserted':'ready');
 }
 const events=r.consumeEvents();assert.equal(events.filter(x=>x==='encounter:needle:land').length,3);assert.equal(events.filter(x=>x==='encounter:needle:clear').length,1);assert.equal(r.wrongAnswers,0);
});

test('a collision preserves earned pins and automatically retries only the current pin at its existing speed',()=>{
 for(const earned of [1,2]){
  const q=safe();
  for(let pin=1;pin<=earned;pin++){for(let n=0;n<2400&&!needleCanFire(q);n++)tickNeedle(q,1/120);fireNeedle(q);tickNeedle(q,NEEDLE_FLIGHT_SECONDS);tickNeedle(q,NEEDLE_SUCCESS_HOLD_SECONDS)}
  const preservedPins=[...q.pins],preservedSpeed=q.speed;const playerPin=q.pins[9];q.angle=NEEDLE_FIRE_ANGLE-playerPin-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;
  assert.equal(needleCanFire(q),false);assert.equal(fireNeedle(q),'launched');assert.equal(tickNeedle(q,NEEDLE_FLIGHT_SECONDS),'hit');assert.equal(q.collisionPin,9);assert.equal(q.insertions,earned);assert.equal(q.pins.length,9+earned);
  tickNeedle(q,NEEDLE_RESTART_SECONDS-.001);assert.equal(q.insertions,earned);tickNeedle(q,.001);assert.equal(q.phase,'ready');assert.equal(q.attempt,2);assert.equal(q.insertions,earned);assert.deepEqual(q.pins,preservedPins);assert.equal(q.speed,preservedSpeed);
  for(let pin=earned+1;pin<=3;pin++){for(let n=0;n<2400&&!needleCanFire(q);n++)tickNeedle(q,1/120);assert.ok(needleCanFire(q));fireNeedle(q);assert.equal(tickNeedle(q,NEEDLE_FLIGHT_SECONDS),'inserted');assert.equal(q.insertions,pin);tickNeedle(q,NEEDLE_SUCCESS_HOLD_SECONDS);assert.equal(needleCanFinish(q),pin===3)}
  assert.equal(q.pins.length,12);
 }
});

test('automatic current-pin retries use active time consistently across frame partitions and the production demo driver',()=>{
 const original=blocked(),one=structuredClone(original),many=structuredClone(original);fireNeedle(one);fireNeedle(many);assert.equal(tickNeedle(one,2),'hit');let hits=0;for(let step=0;step<200;step++)if(tickNeedle(many,.01)==='hit')hits++;
 assert.equal(hits,1);assert.equal(one.phase,'ready');assert.equal(one.attempt,2);assert.equal(one.insertions,0);assert.deepEqual(one.pins,many.pins);near(one.phaseAge,many.phaseAge);near(needleAngleDistance(one.angle,many.angle),0);
 const demo=new EncounterDemoPlayback('needle'),q=demo.encounter.needle!;q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;assert.equal(demo.model.fireNeedle(),true);demo.advanceTo(NEEDLE_FLIGHT_SECONDS);assert.equal(q.phase,'deflected');assert.equal(demo.encounter.failures,1);
 demo.advanceTo(NEEDLE_FLIGHT_SECONDS+NEEDLE_RESTART_SECONDS);assert.equal(q.attempt,2);assert.equal(q.insertions,0);assert.equal(q.phase,'ready');assert.equal(demo.encounter.stage,'input');demo.advanceTo(DEMO_EVENT_DURATIONS.needle-.01);assert.equal(demo.encounter.stage,'outcome');assert.equal(q.insertions,3);assert.equal(demo.encounter.failures,1);
});

test('normal/help clocks are150/180 seconds, and three actual collisions remain safe before the fourth loses',()=>{
 for(const assisted of [false,true]){
  const r=new RunnerV2(1);r.assisted=assisted;assert.equal(r.duration,assisted?180:150);assert.equal(RUNNER_CONFIG.maxHits,4);
  for(let hit=1;hit<=4;hit++){
   r.stumble=0;r.y=0;r.vy=0;r.obstacles=[{id:'collision-'+hit,x:r.distance+100,kind:'box',w:60,h:70,hit:false}];r.tick(.2);assert.equal(r.hits,hit);assert.equal(r.mode,hit===4?'lost':'run');assert.ok(r.consumeEvents().includes('stumble'));assert.equal(r.stumble>0,true);
  }
 }
});
