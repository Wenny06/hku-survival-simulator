import test from 'node:test';
import assert from 'node:assert/strict';
import {AssignmentBoss} from '../src/game/boss.ts';
import {SKILL_DURATION,SKILL_COOLDOWN_SECONDS,type SkillId} from '../src/game/skills.ts';
import {skillReadyNoticeVisible95,SKILL_READY_NOTICE_SECONDS,renderBossSkillReady95,updateBossSkillReady95} from '../src/skill-ready-v95.ts';
import {TRAINING_COPY} from '../src/game/training.ts';
import {RESCUE_HINTS} from '../src/game/rescue.ts';
import {SKILL_SHOP_HELP} from '../src/ant-display-copy-v74.ts';

const timed:SkillId[]=['shield','laser','slow','pulse','aegis','supernova'];
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
function advance(b:AssignmentBoss,seconds:number){for(let left=seconds;left>1e-8;){const dt=Math.min(.005,left);b.hazards=[];b.warnings=[];b.moveTo(42,196);b.tick(dt);left-=dt}}

test('both Boss difficulties emit one ready cue only after every timed skill completes its full effect and six-second rest',()=>{
 assert.equal(SKILL_COOLDOWN_SECONDS,6);
 for(const difficulty of ['standard','hell'] as const)for(const skill of timed){
  const b=new AssignmentBoss('M01',7025,true,skill,difficulty);
  assert.equal(b.skillReadyAt,null);assert.equal(skillReadyNoticeVisible95(b),false);assert.ok(b.useSkill());b.consumeEvents();
  advance(b,SKILL_DURATION[skill]);close(b.skillCooldown,6);assert.equal(b.skillReadyAt,null);
  advance(b,5.999);assert.equal(b.skillReady,false);assert.ok(!b.consumeEvents().includes('skill-ready'));
  advance(b,.001);assert.equal(b.skillReady,true);close(b.skillReadyAt!,SKILL_DURATION[skill]+6);
  assert.equal(b.consumeEvents().filter(e=>e==='skill-ready').length,1);assert.equal(skillReadyNoticeVisible95(b),true);
  advance(b,.2);assert.ok(!b.consumeEvents().includes('skill-ready'));
  assert.ok(b.useSkill());assert.equal(b.skillReadyAt,null);assert.equal(skillReadyNoticeVisible95(b),false);b.consumeEvents();
  advance(b,SKILL_DURATION[skill]+6);assert.equal(b.skillReady,false);assert.ok(!b.consumeEvents().includes('skill-ready'));
 }
});

test('ready acknowledgement uses active time and cannot replay on pause, expired notice, restart, terminal frame or uncharged skill',()=>{
 const b=new AssignmentBoss('M01',7025);b.useSkill();b.consumeEvents();advance(b,11);
 b.consumeEvents();const paused=JSON.stringify(b);for(const dt of [0,-1,NaN,Infinity])b.tick(dt);assert.equal(JSON.stringify(b),paused);assert.equal(skillReadyNoticeVisible95(b),true);
 advance(b,SKILL_READY_NOTICE_SECONDS+.001);assert.equal(skillReadyNoticeVisible95(b),false);assert.ok(!b.consumeEvents().includes('skill-ready'));
 const retry=new AssignmentBoss('M01',7025);assert.equal(retry.skillReadyAt,null);assert.equal(skillReadyNoticeVisible95(retry),false);assert.deepEqual(retry.consumeEvents(),[]);
 const ending=new AssignmentBoss('M01',7025);ending.elapsed=ending.duration-.01;ending.skillUses=1;ending.skillCooldown=.01;advance(ending,.01);assert.equal(ending.mode,'won');assert.equal(ending.skillReadyAt,null);assert.ok(!ending.consumeEvents().includes('skill-ready'));
 const noCharge=new AssignmentBoss('M01',7025,false);noCharge.skillUses=1;noCharge.skillCooldown=.01;advance(noCharge,.01);assert.equal(noCharge.skillReadyAt,null);assert.ok(!noCharge.consumeEvents().includes('skill-ready'));
 const stale=new AssignmentBoss('M01',7025);stale.useSkill();stale.consumeEvents();advance(stale,11);stale.mode='lost';assert.ok(!stale.consumeEvents().includes('skill-ready'),'a queued acknowledgement cannot play after failure');
});

test('Ant remains automatic and Cannon keeps all three immediate shots without an artificial cooldown notice',()=>{
 for(const skill of ['ant','cannon'] as const){
  const b=new AssignmentBoss('M01',7025,true,skill);
  if(skill==='cannon')for(let i=0;i<3;i++){assert.equal(b.skillReady,true);assert.ok(b.useSkill());assert.equal(b.skillCooldown,0)}
  else assert.equal(b.useSkill(),false);
  advance(b,20);assert.equal(b.skillReadyAt,null);assert.ok(!b.consumeEvents().includes('skill-ready'));
 }
});

test('shop, assistance hints and chapter demonstration read the same cooldown constant',()=>{
 for(const text of [TRAINING_COPY.boss.beats.en.join(' '),SKILL_SHOP_HELP.en,RESCUE_HINTS.boss.en])assert.match(text,/6s|6-second/);
 for(const text of [TRAINING_COPY.boss.beats.zh.join(' '),SKILL_SHOP_HELP.zh,RESCUE_HINTS.boss.zh])assert.match(text,/6秒/);
});

test('the bilingual ready cue is contained in the skill HUD, freezes its motion on pause and hides immediately after use',()=>{
 const classes=new Set<string>(),hudClasses=new Set<string>();const toggle=(set:Set<string>)=>(key:string,on:boolean)=>on?set.add(key):set.delete(key);
 const copy={textContent:''},key={textContent:'Q'};const node={hidden:true,classList:{toggle:toggle(classes)},querySelector:(selector:string)=>selector==='kbd'?key:copy};const hud={classList:{toggle:toggle(hudClasses)}};
 const root={querySelector:(selector:string)=>selector==='#bossSkillReady95'?node:hud} as unknown as ParentNode;
 const m={elapsed:11,mode:'playing',skillReady:true,skillReadyAt:11};
 updateBossSkillReady95(root,m,{pick:v=>v.zh},true,true);
 assert.equal(node.hidden,false);assert.ok(classes.has('is-paused'));assert.ok(classes.has('is-gentle'));assert.ok(hudClasses.has('has-ready-cue95'));assert.equal(copy.textContent,'技能冷却好了 · 按');
 updateBossSkillReady95(root,m,{pick:v=>v.en});assert.equal(copy.textContent,'Skill ready · Press');
 updateBossSkillReady95(root,{...m,skillReady:false},{pick:v=>v.zh});assert.equal(node.hidden,true);assert.ok(!hudClasses.has('has-ready-cue95'));
 const html=renderBossSkillReady95();assert.match(html,/role="status"/);assert.match(html,/<kbd[^>]*>Q<\/kbd>/);assert.doesNotMatch(html,/<button/);
});
