import test from 'node:test';
import assert from 'node:assert/strict';
import {AssignmentBoss} from '../src/game/boss.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';

for(const dt of [1/120,1/60,1/30,.05])test(`Ant QA uses the shrinking center to finish the ordinary full-run seed at ${dt}s ticks`,()=>{
 const b=new AssignmentBoss('M01',7025,true,'ant'),pilot=new QAPilot();
 for(let frame=0;frame<36/dt&&b.mode==='playing';frame++){pilot.boss(b);b.tick(dt)}
 assert.equal(b.mode,'won');assert.equal(b.elapsed,35);assert.equal(b.avatarScale,.14);
 assert.equal(b.skillUses,0);assert.equal(b.skillCooldown,0);assert.deepEqual(b.skillActivations,[10]);
 assert.equal(b.assisted,false);assert.ok(b.spawned>170);
});

test('the Ant pilot only moves through ordinary input and does not alter hazards, time, outcomes or passive skill state',()=>{
 const b=new AssignmentBoss('M01',99,true,'ant'),pilot=new QAPilot();b.elapsed=15;
 b.hazards=[{id:1,x:640,y:590,vx:20,vy:300,w:100,h:100,kind:0,angle:0}];
 const before={elapsed:b.elapsed,mode:b.mode,hazards:structuredClone(b.hazards),warnings:structuredClone(b.warnings),uses:b.skillUses,skillAt:b.skillAt,remaining:b.skillRemaining,cooldown:b.skillCooldown};
 b.useSkill=()=>{throw Error('Ant never needs a Q trigger')};pilot.boss(b);
 assert.deepEqual({elapsed:b.elapsed,mode:b.mode,hazards:b.hazards,warnings:b.warnings,uses:b.skillUses,skillAt:b.skillAt,remaining:b.skillRemaining,cooldown:b.skillCooldown},before);
 assert.ok(b.x>=42&&b.x<=1238&&b.y>=196&&b.y<=676);
});
