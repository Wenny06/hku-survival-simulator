import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {opensStudentPassport,studentFromCardAction} from '../src/game/student-selection-v56.ts';
test('all fourteen students select or keep their selection on every single click',()=>{
 const all:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
 for(const next of all)for(const cleared of [false,true]){
  assert.equal(opensStudentPassport(next,cleared,'click'),false,next);
  assert.equal(opensStudentPassport(next,cleared,'click'),false,'a later standalone click still only selects');
 }
});
test('a real double-click opens only completed students regardless of the starting selection',()=>{
 const all:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
 for(const next of all){
  assert.equal(opensStudentPassport(next,false,'dblclick'),false,next);
  assert.equal(opensStudentPassport(next,true,'dblclick'),true,next);
  assert.deepEqual((['click','click','dblclick'] as const).map(activation=>opensStudentPassport(next,true,activation)),[false,false,true],'native click/click/dblclick sequence opens exactly once');
 }
});
test('card actions resolve all default and collectible students without accepting equipment or unrelated actions',()=>{
 for(const id of CHARACTERS)assert.equal(studentFromCardAction('character:'+id),id);
 for(const {id}of FIXED_CAST)assert.equal(studentFromCardAction('cast-select:'+id),id);
 for(const action of ['', 'character:', 'character:U01', 'cast-select:M01','character:M00','character:M01:extra',' character:M01','character:M01 ', 'cast-select:U00','cast-select:U11','gear:M01','gear:U01','cast-view:U01','cast-buy:U01','profile-close','records-student:M01','shop'])assert.equal(studentFromCardAction(action),null,action);
});
