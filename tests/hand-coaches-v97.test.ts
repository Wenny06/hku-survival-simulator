import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {renderBossSkillCoach,updateBossSkillCoach} from '../src/boss-skill-coach-v72.ts';
import {renderBossSkillReady95,updateBossSkillReady95} from '../src/skill-ready-v95.ts';
import {renderVitalsCoach,updateVitalsCoach,vitalsCoachView,type VitalsCoachModel} from '../src/vitals-coach-v70.ts';
import {cannonStatus,cannonControls,cannonDemoView} from '../src/cannon-ui-v75.ts';
import {rescueHintForSkill,assistDetailForSkill,legacyBossRules} from '../src/ant-display-copy-v74.ts';

class FakeNode{
 hidden=true;
 writes=0;
 private value='';
 style:{animationPlayState?:string}={};
 classes=new Set<string>();
 children=new Map<string,FakeNode>();
 classList={add:(name:string)=>this.classes.add(name),toggle:(name:string,on:boolean)=>on?this.classes.add(name):this.classes.delete(name)};
 get textContent(){return this.value}
 set textContent(value:string){this.writes++;this.value=value}
 querySelector(selector:string){return this.children.get(selector)||null}
 child(selector:string){const node=new FakeNode();this.children.set(selector,node);return node}
}
const root=(node:FakeNode)=>node as unknown as ParentNode;
const classroom=(extra:Partial<VitalsCoachModel>={}):VitalsCoachModel=>({energy:40,stamina:40,blockedActions:['notes'],mode:'playing',professor:'teaching',activeAction:null,...extra});

test('Boss reminders and ready cues follow hand mode in place without changing the active clock',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),tree=new FakeNode(),coach=tree.child('#bossSkillCoach72'),coachText=coach.child('[data-boss-skill-coach-copy]'),coachKey=coach.child('kbd');
  const ready=tree.child('#bossSkillReady95'),readyText=ready.child('[data-skill-ready-copy95]'),readyKey=ready.child('kbd');tree.child('.boss-skill');
  const model={elapsed:15,mode:'playing',skillUses:0,skillReady:true,skillReadyAt:14},before=JSON.stringify(model);
  for(const mode of ['right','left','right'] as const){
   updateBossSkillCoach(root(tree),model,loc,false,false,mode);
   updateBossSkillReady95(root(tree),model,loc,false,false,mode);
   const key=mode==='left'?'P':'Q';
   assert.equal(coachKey.textContent,key);assert.equal(readyKey.textContent,key);
   assert.equal(coachText.textContent,language==='zh'?`按${key}释放技能`:`Press ${key} to use your skill`);
   assert.equal(readyText.textContent,language==='zh'?'技能冷却好了 · 按':'Skill ready · Press');
   assert.equal(coach.hidden,false);assert.equal(ready.hidden,false);assert.equal(JSON.stringify(model),before);
   const writes=[coachText.writes,coachKey.writes,readyText.writes,readyKey.writes];
   for(let i=0;i<30;i++){updateBossSkillCoach(root(tree),model,loc,false,false,mode);updateBossSkillReady95(root(tree),model,loc,false,false,mode)}
   assert.deepEqual([coachText.writes,coachKey.writes,readyText.writes,readyKey.writes],writes,'stable frames preserve mounted animation nodes and text');
  }
  updateBossSkillCoach(root(tree),model,loc,true,true,'left');updateBossSkillReady95(root(tree),model,loc,true,true,'left');
  for(const node of [coach,ready]){assert.ok(node.classes.has('is-paused'));assert.ok(node.classes.has('is-gentle'))}
  assert.equal(coach.children.get('kbd'),coachKey);assert.equal(ready.children.get('kbd'),readyKey);
 }
 for(const html of [renderBossSkillCoach('left'),renderBossSkillReady95('left')]){assert.match(html,/<kbd>P<\/kbd>/);assert.match(html,/role="status"/);assert.doesNotMatch(html,/<kbd>Q<\/kbd>|<button/)}
});

test('classroom recovery, warning and stop instructions consistently use M for sleep and I for eating',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const [extra,word] of [[{},language==='zh'?'按':'Press'],[{professor:'looking'},language==='zh'?'等':'Wait'],[{professor:'looking',activeAction:'sleep'},language==='zh'?'立即按':'Press']] as const){
   const view=vitalsCoachView(classroom(extra),loc,'left');
   assert.deepEqual(view.rows.map(row=>row.key),['M','I']);
   assert.ok(view.rows[0].instruction.includes('M'));assert.ok(view.rows[1].instruction.includes('I'));assert.ok(view.rows[0].instruction.includes(word));
  }
  for(const [kind,action,key] of [['energy','sleep','M'],['stamina','eat','I']] as const){
   const row=vitalsCoachView(classroom({professor:'looking',activeAction:action}),loc,'left').rows.find(r=>r.kind===kind)!;
   assert.equal(row.urgent,true);assert.equal(row.key,key);assert.ok(row.instruction.includes(key));
  }
  const tree=new FakeNode(),coach=tree.child('#vitalsCoach70');coach.child('[data-vital-heading]');const warning=tree.child('#vitalsWarning');
  const keys=(['energy','stamina'] as const).map(kind=>{const row=coach.child(`[data-vital-row="${kind}"]`);row.child('[data-vital-title]');row.child('[data-vital-instruction]');return row.child('kbd')});
  const state=classroom(),before=JSON.stringify(state);
  updateVitalsCoach(root(tree),state,loc,false,false,'left');assert.deepEqual(keys.map(k=>k.textContent),['M','I']);assert.equal(coach.hidden,false);
  updateVitalsCoach(root(tree),state,loc,true,true,'right');assert.deepEqual(keys.map(k=>k.textContent),['Z','E']);assert.equal(warning.style.animationPlayState,'paused');
  assert.equal(JSON.stringify(state),before);assert.equal(coach.children.get('[data-vital-row="energy"]')!.children.get('kbd'),keys[0]);
 }
 const html=renderVitalsCoach('left');assert.match(html,/<kbd>M<\/kbd>/);assert.match(html,/<kbd>I<\/kbd>/);assert.doesNotMatch(html,/<kbd>[ZE]<\/kbd>/);assert.match(html,/aria-live="polite"/);
});

test('Cannon help and demonstration retain all three shots and flight state when the firing key switches',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const text of [cannonStatus(3,loc,'left'),cannonControls(loc,'left'),loc.pick(rescueHintForSkill('boss','cannon','left')),legacyBossRules(loc,'cannon','left').controls,legacyBossRules({pick:value=>loc.pick(value),t:()=>loc.pick({en:'Press Q to use the skill.',zh:'按Q释放技能。'})},'shield','left').description,loc.pick(rescueHintForSkill('boss','shield','left'))]){
   assert.match(text,/P/);assert.doesNotMatch(text,/(?<![A-Za-z])Q(?![A-Za-z])/);
  }
  assert.doesNotMatch(cannonStatus(0,loc,'left'),/P|Q/);
  for(const difficulty of ['standard','hell'] as const)for(const at of [0,3.3,3.8,4.3,5,20]){
   const left=cannonDemoView(at,loc,difficulty,'left'),right=cannonDemoView(at,loc,difficulty,'right');
   for(const key of ['usesLeft','pressed','complete','flashes'] as const)assert.deepEqual(left[key],right[key]);
   assert.doesNotMatch(left.status,/(?<![A-Za-z])Q(?![A-Za-z])/);assert.doesNotMatch(loc.pick(left.cue),/(?<![A-Za-z])Q(?![A-Za-z])/);
  }
  for(const text of [loc.pick(rescueHintForSkill('boss','ant','left')),loc.pick(assistDetailForSkill('boss','ant','left')),legacyBossRules(loc,'ant','left').controls])assert.doesNotMatch(text,/(?<![A-Za-z])[QP](?![A-Za-z])/);
 }
});
