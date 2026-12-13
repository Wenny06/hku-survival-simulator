import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RunnerV2,encounterStorySeconds,RUNNER_CONFIG,TIMING_WINDOW,timingPointerSpeed,balanceParameters} from '../src/game/runner-v2.ts';

function balance(seed:number,assisted=false){
 const r=new RunnerV2(seed);r.assisted=assisted;r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='balance';r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);return r;
}
function correct(r:RunnerV2){const q=r.encounter!.balance!,error=-q.position*2-q.velocity;r.setBalanceDirection(error>.035?1:error<-.035?-1:0)}

test('the wider green region permits some correct single corrections, while idle and held directions cannot clear it',()=>{
 let tapWins=0;
 for(let seed=1;seed<=100;seed++)for(const gesture of ['idle','tap','left','right']){
  const r=balance(seed);if(gesture!=='idle')r.setBalanceDirection(gesture==='left'?-1:gesture==='right'?1:r.encounter!.balance!.position>0?-1:1);
  if(gesture==='tap'){r.tick(.12);r.setBalanceDirection(0)}
  let elapsed=gesture==='tap'?.12:0;
  for(let n=0;n<12*120&&r.encounter!.stage!=='outcome';n++){r.tick(1/120);elapsed+=1/120}
  if(gesture==='tap'&&r.encounter!.stage==='outcome'){
   tapWins++;assert.ok(elapsed>=balanceParameters().target-1e-7,'a lucky correction still needs the full stability time');
  }else if(gesture!=='tap')assert.notEqual(r.encounter!.stage,'outcome',seed+'/'+gesture);
  if(gesture==='idle')assert.equal(r.encounter!.balance!.progress,0,'no input never earns stability');
 }
 assert.ok(tapWins>0&&tapWins<100,'some well-directed single corrections may now coast through; this is not an automatic win');
});

test('frequent corrections stay reliable and the expanded region makes slower corrections more forgiving than V58',()=>{
 // V58 kept V57's forces and timers. Replaying only its old scoring bound
 // isolates the requested green-area change under identical seeded winds.
 const baseline=JSON.parse(readFileSync(new URL('../docs/qa-v57-rules.json',import.meta.url),'utf8')).parameters.balance;
 const {steadyLimit:currentLimit,...currentForces}=balanceParameters(),{steadyLimit:oldLimit,...oldForces}=baseline;
 assert.ok(currentLimit>oldLimit);assert.deepEqual(currentForces,oldForces);
 let infrequentWins=0,baselineWins=0;
 for(let seed=1;seed<=100;seed++){
  for(const assisted of [false,true]){
   const r=balance(seed,assisted);let at=0,next=0;
   for(;at<8&&r.encounter!.stage!=='outcome';at+=1/120){if(at>=next){correct(r);next=at+.15}r.tick(1/120)}
   assert.equal(r.encounter!.stage,'outcome',seed+'/'+assisted);assert.equal(r.encounter!.failures,0);assert.ok(at>3,'progress needs a sustained correction sequence');
  }
  const outcomes=[];
  for(const limit of [currentLimit,oldLimit]){
   const r=balance(seed);r.encounter!.balance!.steadyLimit=limit;let next=0,at=0;
   for(;at<12&&r.encounter!.stage!=='outcome';at+=1/120){if(at>=next){correct(r);next=at+.5}r.tick(1/120)}
   outcomes.push({won:r.encounter!.stage==='outcome',seconds:at});
  }
  if(outcomes[0].won)infrequentWins++;
  if(outcomes[1].won){baselineWins++;assert.ok(outcomes[0].won,'a formerly clearable wind stays clearable');assert.ok(outcomes[0].seconds<=outcomes[1].seconds+1e-7)}
 }
 assert.ok(infrequentWins>baselineWins,'the requested wider region improves half-second correction success on the same winds');
 assert.ok(infrequentWins<100,'occasional steering still benefits from further correction');
});

test('the slightly narrowed timing target keeps increasingly fast clicks after each success and keeps assistance useful',()=>{
 const width=TIMING_WINDOW.end-TIMING_WINDOW.start;
 assert.ok(width<=.101&&width>=.099);
 const windows=[0,1,2].map(hits=>width/timingPointerSpeed(hits));
 assert.ok(windows[0]>windows[1]&&windows[1]>windows[2]);
 assert.ok(windows[0]>.11&&windows[2]>.065,'each timing pass allows a modestly narrower yellow region');
 for(let hits=0;hits<3;hits++)assert.ok(width/timingPointerSpeed(hits,true)>windows[hits],'assistance preserves a slower, more forgiving pass');
});
