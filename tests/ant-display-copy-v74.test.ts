import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTERS} from '../src/game/device-progress.ts';
import {RESCUE_HINTS,ASSIST_DETAILS,rescueOptions} from '../src/game/rescue.ts';
import {Localizer} from '../src/i18n.ts';
import {rescueHintForSkill,assistDetailForSkill,SKILL_SHOP_HELP,legacyBossRules} from '../src/ant-display-copy-v74.ts';

test('all ordinary rescue copy retains its original objects and Ant changes only the Boss display',()=>{
 for(const chapter of CHAPTERS){
  for(const skill of [undefined,'shield','laser','slow','pulse','aegis','supernova'] as const){assert.equal(rescueHintForSkill(chapter,skill),RESCUE_HINTS[chapter]);assert.equal(assistDetailForSkill(chapter,skill),ASSIST_DETAILS[chapter])}
  if(chapter!=='boss'){assert.equal(rescueHintForSkill(chapter,'ant'),RESCUE_HINTS[chapter]);assert.equal(assistDetailForSkill(chapter,'ant'),ASSIST_DETAILS[chapter])}
 }
 assert.deepEqual(rescueOptions(1),{hint:true,assist:false,story:false});assert.deepEqual(rescueOptions(2),{hint:true,assist:true,story:false});assert.deepEqual(rescueOptions(3,false),{hint:false,assist:false,story:false});
});

test('Ant failure help explains automatic persistent shrinking without Q, two charges or a cooldown',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),hint=loc.pick(rescueHintForSkill('boss','ant')),assist=loc.pick(assistDetailForSkill('boss','ant')),rules=legacyBossRules(loc,'ant');
  for(const text of [hint,assist,rules.description,rules.controls]){
   assert.doesNotMatch(text,/\bQ\b|twice|two skills|two uses|cooldown|两次|冷却/i);assert.match(text,language==='zh'?/自动/:/automatic/i);
  }
  assert.match(hint,language==='zh'?/被砸中仍会失败/:/A hit still ends/);assert.match(assist,/35/);assert.match(assist,language==='zh'?/更疏缓/:/lighter/);assert.match(assist,language==='zh'?/本次挑战结束/:/rest of this attempt/);
  assert.deepEqual(legacyBossRules(loc,'shield'),{description:loc.t('bossDescription'),controls:loc.t('bossControls')});
  const shop=loc.pick(SKILL_SHOP_HELP);assert.match(shop,language==='zh'?/主动技能.*两次.*被动技能.*自动/:/Active abilities.*two uses.*Ant is passive.*automatic/);
 }
});

test('failure and legacy expanded rules request the equipped-skill copy without changing rescue controls',()=>{
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),legacy=readFileSync(new URL('../src/tutorial-ui.ts',import.meta.url),'utf8'),cast=readFileSync(new URL('../src/cast-ui.ts',import.meta.url),'utf8');
 const end=main.slice(main.indexOf(' endHTML(){'),main.indexOf(' quizHTML(){'));
 assert.match(end,/loc\.pick\(rescueHintForSkill\(chapter,session\.skill\.id(?:,handMode97\.mode)?\)\)/);assert.match(end,/loc\.pick\(assistDetailForSkill\(chapter,session\.skill\.id(?:,handMode97\.mode)?\)\)/);
 assert.match(end,/rescueOptions\(session\.chapterDeaths\[chapter\],!hardBoss\)/);assert.match(end,/options\.assist\?btn\('retry-assist'/);
 assert.match(legacy,/bossRules=legacyBossRules\(loc,skill\.id\)/);assert.match(legacy,/bossRules\.description/);assert.match(legacy,/bossRules\.controls/);assert.match(cast,/loc\.pick\(SKILL_SHOP_HELP\)/);
});
