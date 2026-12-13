import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2} from '../src/game/runner-v2.ts';
function sort(){const r=new RunnerV2(7025);r.beginStair('sort');r.consumeEvents();return r;}

test('each zero-correct explicit check queues exactly one second, even if the unchanged order is checked again',()=>{
 const r=sort(),q=r.itemOrder!,elapsed=r.elapsed;assert.ok(q.order.every((id,i)=>id!==q.answer[i]));
 for(let check=1;check<=3;check++){
  assert.equal(r.checkItemOrder(),false);assert.equal(q.checks,check);assert.equal(r.wrongAnswers,check);assert.equal(r.doorWait,check);assert.equal(r.elapsed,elapsed);assert.equal(q.lastCheck,'none');assert.equal(q.checkFeedback,2.5);assert.ok(q.locked.every(v=>!v));
  const events=r.consumeEvents();assert.equal(events.filter(x=>x==='sort:wrong').length,1);assert.equal(events.filter(x=>x==='penalty:queued').length,1);
 }
});

test('only newly correct items make a check free; existing locks do not prevent another one-second penalty',()=>{
 const r=sort(),q=r.itemOrder!;q.order=[q.answer[0],q.answer[2],q.answer[3],q.answer[4],q.answer[1]];
 assert.equal(r.checkItemOrder(),true);assert.equal(q.locked.filter(Boolean).length,1);assert.equal(q.lastCheck,'some');assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);
 r.consumeEvents();
 for(let check=1;check<=3;check++){assert.equal(r.checkItemOrder(),false);assert.equal(q.lastCheck,'no-new');assert.equal(q.locked.filter(Boolean).length,1);assert.equal(r.wrongAnswers,check);assert.equal(r.doorWait,check);const events=r.consumeEvents();assert.equal(events.filter(x=>x==='penalty:queued').length,1);assert.equal(events.filter(x=>x==='sort:wrong').length,1);}
 q.order=[...q.answer];assert.equal(r.checkItemOrder(),true);assert.equal(q.lastCheck,'all');assert.equal(r.wrongAnswers,3);assert.equal(r.doorWait,3);assert.ok(!r.consumeEvents().includes('penalty:queued'));
});

test('swaps, selecting the same item and waiting neither reveal correctness nor add penalties',()=>{
 const r=sort(),q=r.itemOrder!;
 for(let round=0;round<4;round++){r.selectItem(0);r.selectItem(1);r.selectItem(2);r.selectItem(2);r.tick(.05);assert.equal(q.checks,0);assert.ok(q.locked.every(v=>!v));assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);assert.ok(!r.consumeEvents().includes('penalty:queued'));}
 q.order=[...q.answer];r.tick(.1);assert.ok(q.locked.every(v=>!v));assert.equal(r.wrongAnswers,0);assert.equal(r.checkItemOrder(),true);assert.equal(q.locked.filter(Boolean).length,5);assert.equal(r.wrongAnswers,0);
});

test('zero-correct sorting seconds accumulate with other mistakes and are paid once at the door',()=>{
 const r=sort();r.wrongAnswers=2;assert.equal(r.checkItemOrder(),false);assert.equal(r.wrongAnswers,3);assert.equal(r.doorWait,3);r.itemOrder=null;r.mode='door';r.floor=3;r.modeTime=0;const before=r.elapsed;r.tick(2.999);assert.equal(r.mode,'door');r.tick(.001);assert.equal(r.mode,'loading');assert.ok(Math.abs(r.elapsed-before-3)<1e-7);assert.equal(r.wrongAnswers,3);
});
