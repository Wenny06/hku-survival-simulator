import test from 'node:test';
import assert from 'node:assert/strict';
import {RescueLedger,rescueOptions} from '../src/game/rescue.ts';
import {CHAPTERS,type ChapterId} from '../src/game/device-progress.ts';

test('standard retries and first-failure hints leave the run eligible',()=>{
 const r=new RescueLedger();assert.ok(rescueOptions(1).hint);
 for(const chapter of CHAPTERS){assert.ok(r.choose(chapter,false,9));r.complete(chapter)}
 assert.equal(r.kind,'standard');assert.equal(r.usedKind,'standard');assert.equal(r.assistedChapters.size,0);assert.equal(r.skippedChapters.size,0);
});

test('enabling help alone never marks a chapter as an assisted clear',()=>{
 for(const chapter of CHAPTERS){const r=new RescueLedger();assert.ok(r.choose(chapter,true,2));assert.ok(r.assisted.has(chapter));assert.equal(r.assistedChapters.size,0);assert.equal(r.usedKind,'standard');assert.equal(r.modes[chapter],undefined)}
});

test('a failed aided attempt followed by an ordinary clear remains eligible in every chapter',()=>{
 for(const chapter of CHAPTERS){const r=new RescueLedger();r.choose(chapter,true,2);r.choose(chapter,false,0);r.complete(chapter,false);assert.equal(r.modes[chapter],'standard');assert.equal(r.usedKind,'standard');assert.equal(r.assistedChapters.size,0)}
});

test('the final successful attempt replaces the previous aided or skipped completion',()=>{
 for(const previous of ['assisted','story'] as const)for(const chapter of CHAPTERS){
  const r=new RescueLedger();if(previous==='assisted'){r.choose(chapter,true,2);r.complete(chapter)}else r.skip(chapter,3);
  assert.equal(r.usedKind,previous);delete r.modes[chapter];assert.equal(r.usedKind,'standard');r.choose(chapter,false,0);r.complete(chapter);
  assert.equal(r.usedKind,'standard');assert.equal(r.assistedChapters.size,0);assert.equal(r.skippedChapters.size,0);
 }
});

test('clearing a help toggle after an aided win does not relabel the already completed attempt',()=>{
 const r=new RescueLedger();r.choose('runner',true,2);r.complete('runner');r.choose('runner',false,0);
 assert.equal(r.usedKind,'assisted');assert.deepEqual([...r.assistedChapters],['runner']);r.skip('alarm',3);assert.equal(r.usedKind,'story');
});

test('the actual winning model mode overrides a stale assistance selection',()=>{
 const r=new RescueLedger();r.choose('boss',true,2);r.complete('boss',false);assert.equal(r.usedKind,'standard');assert.equal(r.assisted.has('boss'),false);
 r.complete('metro',true);assert.equal(r.usedKind,'assisted');assert.deepEqual([...r.assistedChapters],['metro']);
});

test('failed, premature, duplicate and invalid rescue requests do not alter final modes',()=>{
 const r=new RescueLedger(),invalid='not-a-chapter' as ChapterId;
 for(const chapter of CHAPTERS){assert.equal(r.choose(chapter,true,1),false);assert.equal(r.choose(chapter,true,NaN),false);assert.equal(r.skip(chapter,2),false);assert.equal(r.skip(chapter,NaN),false)}
 assert.equal(r.choose(invalid,true,9),false);assert.equal(r.skip(invalid,9),false);assert.equal(r.usedKind,'standard');
 r.complete('alarm');assert.equal(r.skip('alarm',3),false);assert.ok(r.skip('metro',3));assert.equal(r.skip('metro',3),false);assert.deepEqual([...r.skippedChapters],['metro']);
});

test('reset clears active settings and completion modes without changing another journey',()=>{
 const r=new RescueLedger(),other=new RescueLedger();r.choose('runner',true,2);r.complete('runner');r.skip('alarm',3);other.complete('boss',true);r.reset();
 assert.equal(r.usedKind,'standard');assert.deepEqual(r.modes,{});assert.equal(r.assisted.size,0);assert.equal(r.assistedChapters.size,0);assert.equal(r.skippedChapters.size,0);assert.equal(other.usedKind,'assisted');
});
