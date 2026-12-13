import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeChapter} from '../src/game/chapter-grades.ts';

test('Boss grades use the selected survival target without changing standard results',()=>{
 const standard=gradeChapter('boss',{survivalSeconds:35,skillUsed:true,skillAt:12});
 assert.equal(standard.score,100);
 assert.deepEqual(gradeChapter('boss',{survivalSeconds:35,bossTargetSeconds:35,skillUsed:true,skillAt:12}),standard);
 const hell=gradeChapter('boss',{survivalSeconds:45,bossTargetSeconds:45,skillUsed:true,skillAt:12});
 assert.equal(hell.score,100);assert.equal(hell.stars,5);
 const unfinished=gradeChapter('boss',{survivalSeconds:35,bossTargetSeconds:45});
 assert.ok(unfinished.score<100);
 assert.equal(unfinished.parts.find(p=>p.id==='survival')!.points,38.9);
 for(const invalid of [0,-1,NaN,Infinity])assert.deepEqual(gradeChapter('boss',{survivalSeconds:35,bossTargetSeconds:invalid,skillUsed:true,skillAt:12}),standard);
});
