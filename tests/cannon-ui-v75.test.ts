import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {CANNON_SHOTS,CANNON_COLUMN_WIDTH} from '../src/game/skills.ts';
import {RESCUE_HINTS,ASSIST_DETAILS} from '../src/game/rescue.ts';
import {bossTrainingGoal,bossTrainingBeats,bossTrainingKeyboard,bossDifficultyHTML} from '../src/boss-difficulty-v71.ts';
import {rescueHintForSkill,assistDetailForSkill,legacyBossRules,SKILL_SHOP_HELP} from '../src/ant-display-copy-v74.ts';
import {cannonStatus,cannonControls,cannonColumnContains,cannonDemoWork,cannonDemoView,CANNON_DEMO_SHOT_TIMES} from '../src/cannon-ui-v75.ts';

test('Cannon HUD and guide advertise exactly three immediate shots without timed-effect controls',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const left of [3,2,1]){const status=cannonStatus(left,loc);assert.ok(status.includes(language==='zh'?`${left}／3`:`${left}/3`));assert.match(status,/Q/);assert.match(status,language==='zh'?/无冷却/:/no cooldown/)}
  assert.doesNotMatch(cannonStatus(0,loc),/Q|cooldown|冷却/);assert.equal(cannonStatus(-1,loc),cannonStatus(0,loc));assert.equal(cannonStatus(9,loc),cannonStatus(3,loc));
  for(const difficulty of ['standard','hell'] as const){
   const texts=[bossTrainingGoal(loc,difficulty,'cannon'),...bossTrainingBeats('cannon')[language],bossTrainingKeyboard(loc,'cannon'),bossDifficultyHTML(loc,difficulty,'cannon'),cannonControls(loc)].join(' ');
   assert.ok(texts.includes(difficulty==='hell'?'45':'35'));assert.match(texts,/3/);assert.match(texts,/Q/);assert.match(texts,language==='zh'?/3列/:/three vertical columns/);
   assert.doesNotMatch(texts,/two skills|both skills|Two uses|7s|7-second|两次|冷却7秒|效果剩余/i);
  }
 }
});

test('the demo fires three rapid shots independently of cooldown and ends with an empty ammo budget',()=>{
 const loc=new Localizer('en');assert.equal(CANNON_DEMO_SHOT_TIMES.length,CANNON_SHOTS);
 assert.equal(cannonDemoView(0,loc).usesLeft,3);
 for(let i=0;i<CANNON_SHOTS;i++){
  const at=CANNON_DEMO_SHOT_TIMES[i],before=cannonDemoView(at-.001,loc),shot=cannonDemoView(at,loc);
  assert.equal(before.usesLeft,3-i);assert.equal(shot.usesLeft,2-i);assert.equal(shot.pressed,true);assert.equal(shot.flashes.length,i?2:1,'rapid shells can overlap in flight');
  if(i)assert.ok(at-CANNON_DEMO_SHOT_TIMES[i-1]<1,'each subsequent demonstration shot arrives within one second');
 }
 for(const difficulty of ['standard','hell'] as const){
  const duration=difficulty==='hell'?45:35,after=cannonDemoView(5,loc,difficulty),end=cannonDemoView(duration-.01,loc,difficulty);
  assert.equal(after.usesLeft,0);assert.equal(after.flashes.length,0);assert.equal(after.pressed,false);assert.equal(after.complete,false);assert.equal(end.complete,true);assert.ok(end.cue.en.includes(String(duration)));
 }
});

test('the visual clear matches the exact upward three-column corridor and cleared objects do not immediately reappear',()=>{
 assert.equal(CANNON_COLUMN_WIDTH,318);const shot={at:0,x:600,y:500};
 assert.equal(cannonColumnContains({x:600,y:200},shot),true);assert.equal(cannonColumnContains({x:759,y:200},shot),true);assert.equal(cannonColumnContains({x:759.001,y:200},shot),false);
 assert.equal(cannonColumnContains({x:600,y:500},shot),false);assert.equal(cannonColumnContains({x:600,y:550},shot),false);
 assert.equal(cannonDemoWork(5,3.299).visible,true);assert.equal(cannonDemoWork(5,3.3).visible,false);assert.equal(cannonDemoWork(5,5).visible,false);assert.equal(cannonDemoWork(5,6.1).visible,true,'a later newly spawned falling item can enter the cleared column');
 for(const time of [3.3,3.8,4.3,5])assert.equal(cannonDemoWork(0,time).visible,true,'far-side coursework remains on screen');
 const source=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8'),boss=source.slice(source.indexOf(' private boss(')),cannon=boss.slice(boss.indexOf('  if(cannon){'),boss.indexOf('  const duration=SKILL_DURATION'));
 assert.match(cannon,/paintCannonMortar\(c,/);assert.match(cannon,/shots:shotView\.flashes\.map/);assert.match(cannon,/age:t-shot\.at/);assert.match(cannon,/ammo:shotView\.usesLeft/);assert.doesNotMatch(cannon,/this\.image\('v50-icon-cannon'|for\(const side of \[-1,0,1\]\)|fillRect/);assert.match(cannon,/shotView\.pressed\?\[(?:'KeyQ'|[A-Za-z][A-Za-z0-9]*)\]/);assert.match(cannon,/return;/);assert.doesNotMatch(cannon,/this\.ring|sfx_v52_skill_warning|skillRemaining|skillCooldown|skill-ending/);
});

test('Cannon failure and legacy help show its three-shot rules while all earlier skill copy remains unchanged',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),hint=loc.pick(rescueHintForSkill('boss','cannon')),assist=loc.pick(assistDetailForSkill('boss','cannon')),legacy=legacyBossRules(loc,'cannon');
  for(const text of [hint,assist,legacy.description]){assert.match(text,/3/);assert.match(text,language==='zh'?/无冷却/:/no cooldown|without a cooldown/);assert.doesNotMatch(text,/twice|two skills|two uses|seven|7s|两次|冷却7秒/i)}
  assert.match(hint,language==='zh'?/3列/:/three vertical columns/);assert.match(hint,language==='zh'?/仍会失败/:/still ends/);assert.match(assist,/35/);assert.match(loc.pick(SKILL_SHOP_HELP),language==='zh'?/意大利炮有3次即发炮击，无冷却/:/Cannon has 3 instant shots with no cooldown/);
 }
 for(const skill of [undefined,'shield','laser','slow','pulse','aegis','supernova'] as const){assert.equal(rescueHintForSkill('boss',skill),RESCUE_HINTS.boss);assert.equal(assistDetailForSkill('boss',skill),ASSIST_DETAILS.boss)}
 assert.equal(rescueHintForSkill('runner','cannon'),RESCUE_HINTS.runner);assert.equal(assistDetailForSkill('runner','cannon'),ASSIST_DETAILS.runner);
});
