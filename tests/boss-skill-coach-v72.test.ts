import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {renderBossSkillCoach,updateBossSkillCoach,type BossSkillCoachModel} from '../src/boss-skill-coach-v72.ts';

const model=(extra:Partial<BossSkillCoachModel>={}):BossSkillCoachModel=>({elapsed:15,mode:'playing',skillUses:0,skillReady:true,...extra});
class FakeNode{
 hidden=true;
 writes=0;
 value='';
 classes=new Set<string>();
 children=new Map<string,FakeNode>();
 classList={toggle:(name:string,force?:boolean)=>{const on=force??!this.classes.has(name);if(on)this.classes.add(name);else this.classes.delete(name);return on}};
 get textContent(){return this.value}
 set textContent(value:string){this.writes++;this.value=value}
 querySelector(selector:string){return this.children.get(selector)||null}
}
function tree(){const root=new FakeNode(),coach=new FakeNode(),copy=new FakeNode();root.children.set('#bossSkillCoach72',coach);coach.children.set('[data-boss-skill-coach-copy]',copy);return{root:root as unknown as ParentNode,coach,copy}}

test('the unused-skill reminder starts exactly at fifteen active seconds in either Boss duration',()=>{
 const loc=new Localizer('en');
 for(const bossDuration of [35,45]){
  const {root,coach}=tree();
  for(const elapsed of [0,14,14.999999]){updateBossSkillCoach(root,model({elapsed}),loc);assert.equal(coach.hidden,true)}
  for(const elapsed of [15,15.000001,bossDuration-.001]){updateBossSkillCoach(root,model({elapsed}),loc);assert.equal(coach.hidden,false)}
  for(const elapsed of [NaN,Infinity,-Infinity]){updateBossSkillCoach(root,model({elapsed}),loc);assert.equal(coach.hidden,true)}
 }
});

test('the first activation, unavailable skill and ended attempts hide the reminder immediately',()=>{
 const loc=new Localizer('zh'),{root,coach}=tree();
 for(const change of [{skillUses:1},{skillUses:2},{skillReady:false},{mode:'won'},{mode:'lost'},{mode:'paused'}]){
  updateBossSkillCoach(root,model(),loc);assert.equal(coach.hidden,false);
  updateBossSkillCoach(root,model(change),loc);assert.equal(coach.hidden,true);assert.ok(coach.classes.has('hidden'));
 }
 updateBossSkillCoach(root,model({elapsed:0}),loc);assert.equal(coach.hidden,true,'a retry starts with no stale reminder');
});

test('pause and gentle modes freeze the mounted cue while repeated frames retain its text and nodes',()=>{
 const {root,coach,copy}=tree(),loc=new Localizer('en');updateBossSkillCoach(root,model(),loc);
 assert.equal(copy.textContent,'Press Q to use your skill');const writes=copy.writes;
 for(let frame=0;frame<180;frame++)updateBossSkillCoach(root,model({elapsed:15+frame/60}),loc);
 assert.equal(copy.writes,writes);assert.equal(coach.children.get('[data-boss-skill-coach-copy]'),copy);
 updateBossSkillCoach(root,model(),loc,true,true);assert.equal(coach.hidden,false);assert.ok(coach.classes.has('is-paused'));assert.ok(coach.classes.has('is-gentle'));
 updateBossSkillCoach(root,model(),new Localizer('zh'),false,false);assert.equal(copy.textContent,'按Q释放技能');assert.equal(copy.writes,writes+1);assert.equal(coach.classes.has('is-paused'),false);assert.equal(coach.classes.has('is-gentle'),false);
});

test('the compact keyboard diagram stays inside the HUD and supports static reduced-motion presentation',()=>{
 const html=renderBossSkillCoach(),css=readFileSync(new URL('../src/boss-skill-coach-v72.css',import.meta.url),'utf8');
 assert.match(html,/<kbd>Q<\/kbd>/);assert.match(html,/hidden role="status" aria-live="polite"/);assert.match(html,/class="boss-skill-coach72__pointer"/);
 assert.doesNotMatch(html,/<button|onclick=|data-act=/,'the reminder never intercepts gameplay input');
 assert.match(css,/\.boss-skill \.boss-skill-coach72\{position:static/);assert.match(css,/max-width:calc\(245\*var\(--u\)\)/);assert.match(css,/pointer-events:none/);
 assert.doesNotMatch(css,/position:fixed/);assert.match(css,/is-paused[^}]*animation-play-state:paused/);assert.match(css,/is-gentle[^}]*animation:none!important/);assert.match(css,/prefers-reduced-motion:reduce/);
 updateBossSkillCoach(new FakeNode() as unknown as ParentNode,model(),new Localizer('en'));
});
