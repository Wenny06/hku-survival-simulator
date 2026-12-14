import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {ANT_START_SECONDS,ANT_SHRINK_SECONDS,ANT_MIN_SCALE,antScaleAt,SKILL_PRICES,type SkillId} from '../src/game/skills.ts';
import {TRAINING_COPY} from '../src/game/training.ts';
import {bossTrainingGoal,bossTrainingBeats,bossTrainingKeyboard,bossDifficultyHTML,bossAntDemoView} from '../src/boss-difficulty-v71.ts';
import {EquipmentState,equipmentSkills,equipmentHTML,applyEquipmentAction} from '../src/equipment-v56.ts';
import {FIXED_CAST,FixedRoster,getSkill} from '../src/game/fixed-cast.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {skillShopHTML} from '../src/cast-ui.ts';

test('Ant instructions describe an automatic persistent ability without manual skill controls in either difficulty',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const difficulty of ['standard','hell'] as const){
   const goal=bossTrainingGoal(loc,difficulty,'ant'),beats=bossTrainingBeats('ant')[language],keyboard=bossTrainingKeyboard(loc,'ant'),selector=bossDifficultyHTML(loc,difficulty,'ant');
   assert.ok(goal.includes(difficulty==='hell'?'45':'35'));assert.ok(goal.includes(String(ANT_START_SECONDS)));
   assert.match(beats.join(' '),language==='zh'?/本次挑战结束/:/rest of this attempt/);
   assert.ok(beats.join(' ').includes(String(ANT_SHRINK_SECONDS)));
   assert.doesNotMatch([goal,...beats,keyboard,selector].join(' '),/\bQ\b|two skills|both skills|Two uses|cooldown|两次|冷却/);
  }
  for(const skill of ['shield','laser','slow','pulse','aegis','supernova'] as SkillId[]){
   assert.deepEqual(bossTrainingBeats(skill),TRAINING_COPY.boss.beats);
   assert.match(bossTrainingGoal(loc,'standard',skill),language==='zh'?/两次/:/two skills/);
   assert.match(bossTrainingKeyboard(loc,skill),/Q/);
  }
 }
});

test('the Ant demo countdown, shrink and persistent body size follow the production active-time curve',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const difficulty of ['standard','hell'] as const){
   const duration=difficulty==='hell'?45:35;
   for(const time of [0,9.9]){
    const view=bossAntDemoView(time,loc,difficulty);assert.equal(view.scale,1);assert.equal(view.percentage,100);assert.match(view.status,language==='zh'?/秒后自动/:/Automatic in/);
   }
   const start=bossAntDemoView(ANT_START_SECONDS,loc,difficulty),middle=bossAntDemoView(15,loc,difficulty),tiny=bossAntDemoView(20,loc,difficulty),end=bossAntDemoView(duration-.01,loc,difficulty);
   assert.equal(start.scale,1);assert.ok(middle.scale<1&&middle.scale>ANT_MIN_SCALE);assert.equal(middle.scale,antScaleAt(15));assert.equal(tiny.scale,ANT_MIN_SCALE);assert.equal(end.scale,ANT_MIN_SCALE);assert.equal(end.percentage,14);
   assert.match(tiny.status,language==='zh'?/持续本次挑战/:/lasts this attempt/);assert.ok(end.cue[language].includes(String(duration)));
   assert.equal(bossAntDemoView(duration-1.001,loc,difficulty).complete,false);assert.equal(end.complete,true);
   for(const time of [0,10,15,20,duration-.01]){const view=bossAntDemoView(time,loc,difficulty);assert.doesNotMatch([view.headline,view.status,view.cue[language]].join(' '),/\bQ\b|cooldown|Two uses|ENDING|两次|冷却/)}
  }
 }
});

test('the demonstration scales the actual student and keeps the marker above the new head before timed ability code',()=>{
 const demo=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8'),ui=readFileSync(new URL('../src/training-ui.ts',import.meta.url),'utf8');
 assert.match(demo,/this\.actor\('front',x,y,114\*scale\)/);assert.match(demo,/this\.marker\(x,y-125\*scale,t\)/);
 const boss=demo.slice(demo.indexOf(' private boss(')),branch=boss.indexOf('if(ant){'),end=boss.indexOf('if(cannon){'),timed=boss.indexOf('const duration=SKILL_DURATION');
 assert.ok(branch>=0&&branch<end&&end<timed);assert.match(boss.slice(branch,end),/keys:\['Mouse'\],pressed:\[\]/);assert.match(boss.slice(branch,end),/return;/);assert.doesNotMatch(boss.slice(branch,end),/KeyQ|sfx_v52_skill_warning/);
 assert.match(ui,/skill\?:SkillId/);assert.match(ui,/bossTrainingGoal\(loc,difficulty,skill\)/);assert.match(ui,/bossTrainingBeats\(skill,handMode\)/);assert.match(ui,/bossTrainingKeyboard\(loc,skill,handMode\)/);
});

class Storage{data=new Map<string,string>();getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.data.set(key,value)}}
test('a purchased Ant skill appears and equips for every student through the existing equipment entitlement path',()=>{
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:10000,owned:FIXED_CAST.map(student=>'cast-'+student.id),avatars:[],claims:['existing'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),state=new EquipmentState(),loc=new Localizer('en');
 for(const student of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[])assert.equal(equipmentSkills(student,roster).some(skill=>skill.id==='ant'),false);
 assert.equal(wallet.purchaseFixed('skill-ant'),'bought');assert.equal(wallet.coins,10000-SKILL_PRICES.ant);const balance=wallet.coins;
 for(const student of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[]){
  state.select(student);assert.equal(equipmentSkills(student,roster).filter(skill=>skill.id==='ant').length,1);assert.equal(applyEquipmentAction(state,'gear-skill:ant',roster,styles),true);assert.equal(roster.skill(student).id,'ant');
  const html=equipmentHTML(state,wallet,roster,styles,loc,(key)=>`<img src="/${key}.webp">`,key=>'/'+key+'.webp');assert.match(html,/data-gear-item="skill-ant"/);assert.match(html,/v50-icon-ant/);assert.ok(html.includes(loc.pick(getSkill('ant').description)));assert.match(html,/data-act="gear-skill:ant" disabled/);
 }
 assert.equal(wallet.coins,balance,'equipping the already purchased passive never charges again');
 const legacy=skillShopHTML('M01',wallet,roster,loc);assert.ok(legacy.includes(loc.pick(getSkill('ant'))));assert.match(legacy,/🐜/);assert.doesNotMatch(legacy,/>undefined<|undefined ·/);
});
