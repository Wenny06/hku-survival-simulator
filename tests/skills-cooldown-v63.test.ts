import test from 'node:test';
import assert from 'node:assert/strict';
import {AssignmentBoss,BOSS_SKILL_COOLDOWN,BOSS_SKILL_USES} from '../src/game/boss.ts';
import {SKILL_DURATION,SKILL_COOLDOWN_SECONDS,PREMIUM_SKILLS,type SkillId} from '../src/game/skills.ts';

const ALL:SkillId[]=['shield','laser','slow','pulse','aegis','supernova'];
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<1e-6,`${actual} != ${expected}`);
/** Isolate clock semantics from projectiles while exercising real tick/skill APIs. */
function advance(b:AssignmentBoss,seconds:number){
 let left=seconds;
 while(left>1e-9){b.hazards=[];b.warnings=[];b.moveTo(42,196);const dt=Math.min(.001,left);b.tick(dt);left-=dt;assert.equal(b.mode,'playing')}
}
const boss=(skill:SkillId)=>new AssignmentBoss('M01',7025,true,skill);

test('the four basic powers last five seconds; premium descriptions and 10/8-second durations are unchanged',()=>{
 assert.equal(SKILL_COOLDOWN_SECONDS,7);assert.equal(BOSS_SKILL_COOLDOWN,7);assert.equal(BOSS_SKILL_USES,2);
 for(const skill of ALL.slice(0,4))assert.equal(SKILL_DURATION[skill],5,skill);
 assert.equal(SKILL_DURATION.aegis,10);assert.equal(SKILL_DURATION.supernova,8);
 assert.match(PREMIUM_SKILLS.find(s=>s.id==='aegis')!.description.zh,/10秒/);
 assert.match(PREMIUM_SKILLS.find(s=>s.id==='supernova')!.description.zh,/8秒/);
});

test('every equipped power completes its full effect, then requires seven complete seconds before another use',()=>{
 for(const skill of ALL){
  const b=boss(skill),duration=SKILL_DURATION[skill];assert.equal(b.useSkill(),true,skill);
  close(b.skillRemaining,duration);close(b.skillCooldown,0);assert.equal(b.skillReady,false);assert.equal(b.useSkill(),false);
  advance(b,duration-.001);close(b.skillRemaining,.001);close(b.skillCooldown,0);assert.equal(b.useSkill(),false);
  advance(b,.001);close(b.skillRemaining,0);close(b.skillCooldown,7);assert.equal(b.skillReady,false);assert.equal(b.useSkill(),false);
  advance(b,6.999);close(b.skillCooldown,.001);assert.equal(b.useSkill(),false);
  advance(b,.001);close(b.skillCooldown,0);assert.equal(b.skillReady,true);assert.equal(b.useSkill(),true);
  close(b.skillActivations[1],duration+7);assert.equal(b.skillUsesLeft,0);close(b.skillRemaining,duration);
  advance(b,duration);close(b.skillRemaining,0);close(b.skillCooldown,7);assert.equal(b.useSkill(),false);
  advance(b,7);assert.equal(b.skillReady,false);assert.equal(b.useSkill(),false);assert.equal(b.skillUses,2);
 }
});

test('a tick crossing the effect boundary charges only its inactive portion against cooldown',()=>{
 for(const skill of ALL){
  const b=boss(skill);b.useSkill();advance(b,SKILL_DURATION[skill]-.2);b.hazards=[];b.warnings=[];b.tick(.5);
  assert.equal(b.mode,'playing');close(b.skillRemaining,0);close(b.skillCooldown,6.7);
  advance(b,6.5);b.hazards=[];b.warnings=[];b.tick(.5);close(b.skillCooldown,0);
  assert.equal(b.skillReady,true);assert.equal(b.useSkill(),true);close(b.skillActivations[1],SKILL_DURATION[skill]+7.3);
 }
});

test('invalid/paused deltas consume neither effect nor cooldown, and a retry owns clean independent clocks',()=>{
 for(const skill of ALL){
  const b=boss(skill);b.useSkill();advance(b,SKILL_DURATION[skill]);advance(b,2);
  const before=JSON.stringify(b);for(const invalid of [0,-1,NaN,Infinity])b.tick(invalid);assert.equal(JSON.stringify(b),before);
  close(b.skillCooldown,5);const fresh=boss(skill);assert.equal(fresh.skillReady,true);close(fresh.skillRemaining,0);close(fresh.skillCooldown,0);assert.equal(fresh.skillUsesLeft,2);
  fresh.useSkill();close(fresh.skillRemaining,SKILL_DURATION[skill]);close(b.skillCooldown,5);
 }
});
