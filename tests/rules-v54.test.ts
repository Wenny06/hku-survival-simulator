import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,encounterStorySeconds,RUNNER_CONFIG,TIMING_WINDOW,TIMING_SPEEDS,timingPointerSpeed,balanceParameters,type EncounterGame} from '../src/game/runner-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {EncounterDemoPlayback,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function incident(kind:EncounterGame,seed=7025,assisted=false){const r=new RunnerV2(seed);r.assisted=assisted;r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game=kind;r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);return r}

test('three successful timing passes progressively accelerate the actual pointer; misses cannot change the stage',()=>{
 assert.deepEqual([...TIMING_SPEEDS],[.9,1.2,1.5]);close(TIMING_WINDOW.end-TIMING_WINDOW.start,.10);
 for(const assisted of [false,true]){
  const r=incident('timing',11,assisted),q=r.encounter!.timing!,speeds:number[]=[],hitTimes:number[]=[];
  assert.equal(r.tapTiming(),false);assert.equal(q.hits,0);close(timingPointerSpeed(q.hits,assisted),.9*(assisted?.78:1));
  for(let n=0;n<20*240&&q.hits<3;n++){
   if(q.armed&&q.flash<=0&&Math.abs(q.position-.5)<.004){
    const stage=q.hits,before=q.position;r.tick(.001);speeds.push(Math.abs(q.position-before)/.001);assert.equal(r.tapTiming(),true);hitTimes.push(n/240);
    assert.equal(q.hits,stage+1);assert.equal(r.tapTiming(),false,'same sweep does not count twice');
   }
   r.tick(1/240);
  }
  assert.equal(q.hits,3);assert.equal(r.encounter!.stage,'outcome');assert.equal(speeds.length,3);
  for(let i=0;i<3;i++)close(speeds[i],timingPointerSpeed(i,assisted));
  assert.ok(speeds[0]<speeds[1]&&speeds[1]<speeds[2]);assert.ok(hitTimes[2]-hitTimes[1]<hitTimes[1]-hitTimes[0],'the later round trips are faster');
 }
 const r=incident('timing'),q=r.encounter!.timing!;
 while(!(q.armed&&q.flash<=0&&q.position>.49&&q.position<.51))r.tick(1/240);
 assert.equal(r.tapTiming(),true);while(q.position<.75)r.tick(1/240);
 assert.equal(r.tapTiming(),false);assert.equal(q.hits,1);const before=q.position;r.tick(.01);close(q.position-before,timingPointerSpeed(1)*.01);
});

test('the timing target retains exact inclusive boundaries and assistance slows each stage',()=>{
 for(const position of [.449999,.45,.5,.55,.550001]){const r=incident('timing'),q=r.encounter!.timing!;q.position=position;assert.equal(r.tapTiming(),position>=.45&&position<=.55)}
 for(let n=0;n<3;n++)assert.ok(timingPointerSpeed(n,true)<timingPointerSpeed(n,false));
 for(const invalid of [NaN,Infinity,-5])close(timingPointerSpeed(invalid),.9);
 close(timingPointerSpeed(100),1.5);
});

test('harder balance needs steering, punishes a held direction, and remains clearable with human-scale corrections',()=>{
 const standard=balanceParameters(),assisted=balanceParameters(true);assert.ok(standard.steadyLimit<assisted.steadyLimit);assert.ok(standard.target>assisted.target);
 for(let seed=1;seed<=32;seed++){
  const idle=incident('balance',seed);for(let n=0;n<6*120;n++)idle.tick(1/120);assert.notEqual(idle.encounter!.stage,'outcome',`idle seed${seed}`);assert.equal(idle.encounter!.balance!.progress,0);
  const held=incident('balance',seed);held.setBalanceDirection(1);for(let n=0;n<5*120&&held.encounter!.failures===0;n++)held.tick(1/120);assert.ok(held.encounter!.failures>0,`held seed${seed}`);assert.equal(held.encounter!.balance!.progress,0);
  for(const assisted of [false,true]){
   const r=incident('balance',seed,assisted);let elapsed=0,nextCorrection=0;
   for(;elapsed<12&&r.encounter!.stage!=='outcome';elapsed+=1/120){const q=r.encounter!.balance!;if(elapsed>=nextCorrection){const error=-q.position*2-q.velocity;r.setBalanceDirection(error>.035?1:error<-.035?-1:0);nextCorrection=elapsed+.15}r.tick(1/120)}
   assert.equal(r.encounter!.stage,'outcome',`${seed}/${assisted}`);assert.equal(r.encounter!.failures,0);assert.ok(elapsed>=balanceParameters(assisted).target-.01);assert.ok(elapsed<6,`not a prolonged grind: ${elapsed}`);
  }
 }
});

test('ordinary model and autoplay rehearsals share the harder rules and leave time for both result dialogue turns',()=>{
 for(const kind of ['balance','timing'] as const){
  const live=incident(kind),pilot=new QAPilot();for(let n=0;n<20*120&&live.encounter!.stage!=='outcome';n++){pilot.runner(live);live.tick(1/120)}assert.equal(live.encounter!.stage,'outcome');assert.equal(live.encounter!.failures,0);
  const demo=new EncounterDemoPlayback(kind);let at=0;while(!demo.complete&&at<20){at+=1/120;demo.advanceTo(at)}assert.equal(demo.encounter.stage,'outcome');assert.equal(demo.encounter.failures,0);assert.ok(at+4.8<DEMO_EVENT_DURATIONS[kind]);
  if(kind==='balance'){close(demo.encounter.balance!.steadyLimit,balanceParameters().steadyLimit);close(demo.encounter.balance!.target,balanceParameters().target)}else{close(demo.encounter.timing!.windowStart,TIMING_WINDOW.start);close(demo.encounter.timing!.windowEnd,TIMING_WINDOW.end)}
 }
});
