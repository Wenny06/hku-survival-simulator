import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,type ChapterId} from '../src/game/device-progress.ts';
import {RescueLedger,chapterRescueAllowed,rescueOptions} from '../src/game/rescue.ts';

const snapshot=(r:RescueLedger)=>({active:[...r.assisted],modes:{...r.modes},assisted:[...r.assistedChapters],skipped:[...r.skippedChapters],kind:r.kind,usedKind:r.usedKind});

test('only Hell Boss restricts rescues; default and all other chapter difficulty combinations remain allowed',()=>{
 for(const chapter of CHAPTERS){
  assert.equal(chapterRescueAllowed(chapter),true);
  assert.equal(chapterRescueAllowed(chapter,'standard'),true);
  assert.equal(chapterRescueAllowed(chapter,'hell'),chapter!=='boss');
 }
});

test('first-failure skips retain second-failure assistance while Hell Boss suppresses every tier',()=>{
 for(const failures of [-1,0,1,2,3,4,10,100,Infinity,NaN]){
  const normal={hint:failures>=1,assist:failures>=2,story:failures>=1};
  assert.deepEqual(rescueOptions(failures),normal);
  assert.deepEqual(rescueOptions(failures,true),normal);
  assert.deepEqual(rescueOptions(failures,chapterRescueAllowed('boss','hell')),{hint:false,assist:false,story:false});
 }
});

test('restricted ledger calls cannot enable help or skip, even after arbitrarily many failures',()=>{
 const r=new RescueLedger(),allow=chapterRescueAllowed('boss','hell'),before=snapshot(r);
 for(const failures of [0,1,2,3,10,100,Infinity,NaN]){
  assert.equal(r.choose('boss',true,failures,allow),false);
  assert.equal(r.skip('boss',failures,allow),false);
  assert.deepEqual(snapshot(r),before);
 }
 const invalid='not-a-chapter' as ChapterId;
 assert.equal(r.choose(invalid,false,100,false),false);
 assert.equal(r.skip(invalid,100,false),false);
});

test('clearing active help stays allowed under restriction and preserves sticky run evidence from all chapters',()=>{
 const r=new RescueLedger();
 assert.ok(r.choose('boss',true,2));r.complete('boss');
 assert.ok(r.choose('runner',true,2));r.complete('runner');
 assert.ok(r.skip('alarm',3));
 const history={assisted:[...r.assistedChapters],skipped:[...r.skippedChapters],modes:{...r.modes}};
 assert.ok(r.choose('boss',false,NaN,false));
 assert.equal(r.assisted.has('boss'),false);assert.equal(r.assisted.has('runner'),true);
 assert.deepEqual([...r.assistedChapters],history.assisted);
 assert.deepEqual([...r.skippedChapters],history.skipped);assert.deepEqual(r.modes,history.modes);
 assert.equal(r.usedKind,'story');
 assert.equal(r.choose('boss',true,100,false),false);assert.equal(r.skip('boss',100,false),false);
 assert.deepEqual([...r.assistedChapters],history.assisted);
 assert.deepEqual([...r.skippedChapters],history.skipped);
});

test('a Hell retry uses its final unaided completion for record eligibility',()=>{
 const assisted=new RescueLedger();assisted.choose('boss',true,2);assisted.complete('boss');
 assisted.choose('boss',false,0,false);assisted.complete('boss');
 assert.equal(assisted.modes.boss,'standard');assert.equal(assisted.kind,'standard');
 assert.equal(assisted.usedKind,'standard');assert.equal(assisted.assistedChapters.has('boss'),false);
 const skipped=new RescueLedger();skipped.skip('boss',3);skipped.complete('boss');
 assert.equal(skipped.modes.boss,'standard');assert.equal(skipped.usedKind,'standard');assert.equal(skipped.skippedChapters.has('boss'),false);
});

test('default normal Boss and other chapters retain assistance/skip and existing completion guards',()=>{
 for(const chapter of CHAPTERS){
  const r=new RescueLedger(),allow=chapterRescueAllowed(chapter,'standard');
  assert.equal(r.choose(chapter,true,1,allow),false);assert.ok(r.choose(chapter,true,2,allow));
  assert.ok(r.choose(chapter,false,0,allow));assert.equal(r.skip(chapter,0,allow),false);assert.ok(r.skip(chapter,1,allow));
  assert.equal(r.skip(chapter,100,allow),false);
 }
 for(const chapter of CHAPTERS.filter(c=>c!=='boss')){
  const r=new RescueLedger(),allow=chapterRescueAllowed(chapter,'hell');
  assert.ok(r.choose(chapter,true,2,allow));assert.ok(r.skip(chapter,1,allow));
 }
});
