import test from 'node:test';
import assert from 'node:assert/strict';
import {ProfessorMicCycle,PROFESSOR_MIC_KEYS,PROFESSOR_MIC_SECONDS} from '../src/game/professor-mic-v54.ts';

test('professor microphone expressions are seeded, never immediately repeat, and wait for readable beats',()=>{
 const a=new ProfessorMicCycle(7025),b=new ProfessorMicCycle(7025),seen=new Set<string>();
 assert.equal(a.begin(),b.begin());seen.add(a.key);
 for(let i=0;i<30;i++){
  const before=a.key;a.tick(PROFESSOR_MIC_SECONDS-.01);b.tick(PROFESSOR_MIC_SECONDS-.01);assert.equal(a.key,before);
  a.tick(.01);b.tick(.01);assert.equal(a.key,b.key);assert.notEqual(a.key,before);seen.add(a.key);
 }
 assert.deepEqual([...seen].sort(),[...PROFESSOR_MIC_KEYS].sort());
 const last=a.key;a.end();assert.equal(a.begin()===last,false);
});
test('paused and inactive microphone portraits do not advance, including replay and long active ticks',()=>{
 const a=new ProfessorMicCycle(42),b=new ProfessorMicCycle(42);a.begin();b.begin();const first=a.key;
 a.tick(20,true);for(const invalid of [NaN,Infinity,-1,0])a.tick(invalid);assert.equal(a.key,first);assert.equal(a.elapsed,0);
 a.tick(PROFESSOR_MIC_SECONDS*4+.4);for(let n=0;n<4;n++)b.tick(PROFESSOR_MIC_SECONDS);b.tick(.4);assert.equal(a.key,b.key);assert.ok(Math.abs(a.elapsed-b.elapsed)<1e-8);
 a.end();const stopped=a.key;a.tick(30);assert.equal(a.key,stopped);assert.equal(a.elapsed,0);
});
