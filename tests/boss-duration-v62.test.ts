import test from 'node:test';
import assert from 'node:assert/strict';
import {AssignmentBoss,BOSS_SECONDS,BOSS_RAMP_SECONDS,BOSS_AVATAR} from '../src/game/boss.ts';
import {CHARACTERS} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {SKILLS} from '../src/game/skills.ts';
import {gradeChapter} from '../src/game/chapter-grades.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {TRAINING_COPY} from '../src/game/training.ts';
import {ASSIST_DETAILS} from '../src/game/rescue.ts';

const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const collision=(b:AssignmentBoss)=>({id:9999,x:b.x,y:b.y-BOSS_AVATAR.centerOffset,vx:0,vy:0,w:90,h:90,kind:0,angle:0});

test('the old thirty-second bell is no longer a clear, and the actual thirty-five-second boundary clears once',()=>{
 assert.equal(BOSS_SECONDS,35);
 const oldBell=new AssignmentBoss('M01',7025);oldBell.elapsed=29.99;oldBell.hazards=[collision(oldBell)];oldBell.tick(.01);assert.equal(oldBell.mode,'lost');
 const finalBell=new AssignmentBoss('M01',7025);finalBell.elapsed=BOSS_SECONDS-.01;finalBell.hazards=[collision(finalBell)];finalBell.tick(.01);
 assert.equal(finalBell.mode,'won');assert.equal(finalBell.elapsed,35);assert.equal(finalBell.remaining,0);
 assert.equal(finalBell.consumeEvents().filter(e=>e==='won').length,1);finalBell.tick(20);assert.equal(finalBell.elapsed,35);assert.equal(finalBell.consumeEvents().length,0);
});

test('the revised survival target leaves the existing first thirty seconds and final hazard ramp unchanged',()=>{
 assert.equal(BOSS_RAMP_SECONDS,30);const b=new AssignmentBoss('F01',7025);
 for(const seconds of [0,9.99,10,19.99,20,29.99,30,34.99]){
  b.elapsed=seconds;assert.equal(b.stage,seconds<10?0:seconds<20?1:2);
  close(b.spawnInterval,.4-.23*Math.min(1,seconds/30));
 }
});

test('all fourteen students can survive the complete thirty-five-second storm through ordinary pointer moves',()=>{
 const students=[...CHARACTERS.map(id=>({id,base:id,skill:SKILLS[id].id})),...FIXED_CAST];
 assert.equal(students.length,14);
 for(const student of students){
  const b=new AssignmentBoss(student.base,7025,true,student.skill),pilot=new QAPilot();let seenThirty=false;
  for(let frame=0;frame<(BOSS_SECONDS+1)*120&&b.mode==='playing';frame++){
   pilot.boss(b);b.tick(1/120);
   if(!seenThirty&&b.elapsed>=30){seenThirty=true;assert.equal(b.mode,'playing',student.id+' at old limit');assert.ok(b.remaining<=5&&b.remaining>=5-1/120-1e-7,student.id+' still has five seconds')}
  }
  assert.ok(seenThirty,student.id);assert.equal(b.mode,'won',student.id);assert.equal(b.elapsed,35,student.id);assert.ok(b.skillUsed,student.id);
 }
});

test('boss rubric and both-language goal/assistance text use the full thirty-five-second target',()=>{
 const atThirty=gradeChapter('boss',{survivalSeconds:30}),full=gradeChapter('boss',{survivalSeconds:35});
 assert.equal(atThirty.score,89);assert.equal(full.score,100);assert.equal(full.stars,5);
 for(const part of full.parts)assert.equal(part.points,part.max,part.id);
 assert.match(TRAINING_COPY.boss.goal.en,/thirty-five/);assert.match(TRAINING_COPY.boss.goal.zh,/35秒/);
 assert.match(ASSIST_DETAILS.boss.en,/35 seconds/);assert.match(ASSIST_DETAILS.boss.zh,/35秒/);
});
