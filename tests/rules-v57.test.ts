import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RunnerV2,encounterStorySeconds,RUNNER_CONFIG,TIMING_WINDOW,TIMING_SPEEDS,balanceParameters} from '../src/game/runner-v2.ts';

const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function sorting(seed=7025){const r=new RunnerV2(seed);r.beginStair('sort');r.consumeEvents();return r}
function solveBySwapping(r:RunnerV2){const q=r.itemOrder!;for(let i=0;i<q.order.length;i++)if(q.order[i]!==q.answer[i]){assert.ok(r.selectItem(i));assert.ok(r.selectItem(q.order.indexOf(q.answer[i])))}assert.deepEqual(q.order,q.answer)}
function balance(seed:number){const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='balance';r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);return r}

test('even a fully solved order stays hidden, unlocked and stationary until the player explicitly checks',()=>{
 for(let seed=1;seed<=32;seed++){
  const r=sorting(seed),q=r.itemOrder!;solveBySwapping(r);
  assert.deepEqual(q.locked,[false,false,false,false,false]);assert.equal(q.selected,null);assert.equal(q.checks,0);assert.equal(q.targetProgress,0);
  assert.equal(r.consumeEvents().filter(e=>e.startsWith('sort:')).length,0,'swaps do not reveal correctness');
  r.tick(1);assert.equal(r.climbProgress,0);assert.equal(r.floor,0);assert.equal(r.mode,'escalator');
  assert.ok(r.checkItemOrder());assert.equal(q.checks,1);assert.deepEqual(q.locked,[true,true,true,true,true]);assert.equal(q.targetProgress,100);assert.equal(r.climbProgress,0);
  r.tick(1);close(r.climbProgress,45);assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);
 }
});

test('an explicit partial check reveals only correct slots and preserves their locks through later swaps',()=>{
 const r=sorting(),q=r.itemOrder!;
 r.selectItem(0);r.selectItem(q.order.indexOf(q.answer[0]));
 const correct=q.order.map((id,i)=>id===q.answer[i]),count=correct.filter(Boolean).length;
 assert.ok(count>0&&count<5,'a partial arrangement is enough to request a check');assert.deepEqual(q.locked,[false,false,false,false,false]);
 assert.ok(r.checkItemOrder());assert.deepEqual(q.locked,correct);assert.equal(q.targetProgress,count*20);assert.equal(q.checks,1);
 const fixed=q.locked.findIndex(Boolean),unlocked=q.locked.findIndex(v=>!v),before=[...q.order];
 assert.equal(r.selectItem(fixed),false);assert.ok(r.selectItem(unlocked));assert.equal(r.selectItem(fixed),false);assert.equal(q.selected,unlocked);assert.deepEqual(q.order,before);r.selectItem(unlocked);
 solveBySwapping(r);assert.deepEqual(q.locked,correct);assert.equal(q.targetProgress,count*20);assert.equal(q.checks,1);
 assert.ok(r.checkItemOrder());assert.deepEqual(q.locked,[true,true,true,true,true]);assert.equal(q.targetProgress,100);assert.equal(q.checks,2);assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);
});

test('checking an unchanged all-wrong order never locks a wrong slot and adds one queued second per check',()=>{
 const r=sorting(),q=r.itemOrder!;assert.equal(q.order.some((id,i)=>id===q.answer[i]),false);
 for(let n=1;n<=3;n++){assert.equal(r.checkItemOrder(),false);assert.equal(q.checks,n);assert.deepEqual(q.locked,[false,false,false,false,false]);assert.equal(q.targetProgress,0);assert.equal(r.wrongAnswers,n);assert.equal(r.doorWait,n)}
});

test('keyboard and mouse UI routes both delegate swaps and explicit checks to the shared model contract',()=>{
 const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.match(source,/if\(r\.stairType==='sort'\)\{if\(\/\^Digit\[1-5\]\$\/\.test\(code\)\)r\.selectItem\(Number\(code\.slice\(-1\)\)-1\);if\(code==='Enter'\)r\.checkItemOrder\(\)\}/);
 assert.match(source,/if\(a\.startsWith\('sort:'\)\)\{this\.runner\.selectItem\(Number\(a\.slice\(5\)\)\);this\.drawUI\(\);return\}/);
 assert.match(source,/if\(a==='sort-check'\)\{this\.runner\.checkItemOrder\(\);this\.drawUI\(\);return\}/);
});

test('current balance keeps the expanded green area and preserves the force, duration and timing settings',()=>{
 assert.deepEqual(balanceParameters(),{steadyLimit:.28,target:4,steering:2.8,damping:1.25,wind:1.15,gust:.38,bias:.52,decay:1.35});
 assert.deepEqual(balanceParameters(true),{steadyLimit:.34,target:3.2,steering:2.6,damping:1.9,wind:.75,gust:.24,bias:.25,decay:.8});
 assert.deepEqual(TIMING_WINDOW,{start:.45,end:.55});assert.deepEqual([...TIMING_SPEEDS],[.9,1.2,1.5]);
 for(let seed=1;seed<=100;seed++){
  const r=balance(seed);let at=0,next=0;
  for(;at<8&&r.encounter!.stage!=='outcome';at+=1/120){if(at>=next){const q=r.encounter!.balance!,e=-q.position*2-q.velocity;r.setBalanceDirection(e>.035?1:e<-.035?-1:0);next=at+.25}r.tick(1/120)}
  assert.equal(r.encounter!.stage,'outcome',`quarter-second corrections seed ${seed}`);assert.equal(r.encounter!.failures,0);assert.ok(at>=balanceParameters().target-1e-7);
 }
});
