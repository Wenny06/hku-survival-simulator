import test from 'node:test';
import assert from 'node:assert/strict';
import {EquipmentState,equipmentHTML,equipmentSkills,applyEquipmentAction} from '../src/equipment-v56.ts';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {FIXED_CAST,FixedRoster} from '../src/game/fixed-cast.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {Localizer} from '../src/i18n.ts';

class Storage{data=new Map<string,string>();getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.data.set(key,value)}}
function setup(lang:'en'|'zh'='en'){
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:10000,owned:FIXED_CAST.map(s=>'cast-'+s.id),avatars:[],claims:['existing'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),loc=new Localizer(lang),state=new EquipmentState('U10');
 const url=(key:string)=>'/actual/'+key+'.webp',art=(key:string,cls='',alt='')=>`<img class="${cls}" src="${url(key)}" alt="${alt}">`;
 return{storage,wallet,roster,styles,loc,state,url,render:()=>equipmentHTML(state,wallet,roster,styles,loc,art,url)};
}

test('equipment opens an owned-only inventory for all14 students, with one native free skill and no purchase path',()=>{
 const q=setup();for(const student of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[]){q.state.select(student);assert.deepEqual(equipmentSkills(student,q.roster).map(s=>s.id),[q.roster.nativeSkill(student)]);const html=q.render();assert.equal((html.match(/data-gear-item="skill-/g)||[]).length,1);assert.ok(html.includes('data-gear-item="skill-'+q.roster.nativeSkill(student)+'"'));assert.doesNotMatch(html,/data-act="(?:shop-|cast-(?:skill-)?buy)|coin-disk|data-price|data-gear-item="home-|data-gear-item="loading-/);assert.match(html,/gear-tab:skills/);assert.match(html,/gear-tab:victory/);assert.match(html,/gear-tab:report/)}
 assert.equal(q.wallet.coins,10000);
});

test('equipping from the library spends nothing and changes only the viewed student, leaving the game selection untouched',()=>{
 const q=setup('zh');q.roster.select('M01');q.wallet.purchaseFixed('skill-laser');q.wallet.purchaseCosmetic('victory-hug');q.wallet.purchaseCosmetic('report-ticket');const coins=q.wallet.coins,owned=q.storage.getItem(WORKSHOP_KEY);
 assert.equal(applyEquipmentAction(q.state,'gear-skill:laser',q.roster,q.styles),true);assert.equal(q.roster.skill('U10').id,'laser');assert.equal(q.roster.nativeSkill('U10'),'pulse');assert.equal(q.roster.skill('M01').id,'shield');assert.equal(q.roster.selectedId,'M01');
 assert.equal(applyEquipmentAction(q.state,'gear-style:victory-hug',q.roster,q.styles),true);assert.equal(q.styles.victory('U10'),'victory-hug');assert.equal(q.styles.victory('M01'),'victory-classic');
 assert.equal(applyEquipmentAction(q.state,'gear-style:report-ticket',q.roster,q.styles),true);assert.equal(q.styles.report,'report-ticket');assert.equal(q.wallet.coins,coins);assert.equal(q.storage.getItem(WORKSHOP_KEY),owned);
 const html=q.render();assert.match(html,/专属技能 · 免费使用/);assert.match(html,/data-act="gear-skill:laser" disabled/);assert.match(html,/data-act="gear-skill:pulse"/);assert.doesNotMatch(html,/data-gear-item="skill-shield"|data-gear-item="skill-slow"/);
 assert.equal(applyEquipmentAction(q.state,'gear-student:U01',q.roster,q.styles),true);assert.equal(q.state.student,'U01');assert.equal(q.roster.selectedId,'M01');assert.equal(q.wallet.coins,coins);
});

test('inventory rejects unowned skills/styles and unrelated purchases, while rendering only acquired victories and reports',()=>{
 const q=setup();const raw=q.storage.getItem(WORKSHOP_KEY);assert.equal(applyEquipmentAction(q.state,'gear-skill:slow',q.roster,q.styles),false);assert.equal(applyEquipmentAction(q.state,'gear-style:victory-hug',q.roster,q.styles),false);assert.equal(applyEquipmentAction(q.state,'gear-style:report-ticket',q.roster,q.styles),false);
 assert.equal(applyEquipmentAction(q.state,'gear-style:home-day',q.roster,q.styles),false);assert.equal(applyEquipmentAction(q.state,'gear-style:loading-day',q.roster,q.styles),false);assert.equal(applyEquipmentAction(q.state,'gear-tab:home',q.roster,q.styles),false);assert.equal(applyEquipmentAction(q.state,'gear-student:not-a-student',q.roster,q.styles),false);assert.equal(q.storage.getItem(WORKSHOP_KEY),raw);
 applyEquipmentAction(q.state,'gear-tab:victory',q.roster,q.styles);let html=q.render();assert.ok(html.includes('data-gear-item="victory-classic"'));assert.doesNotMatch(html,/data-gear-item="victory-peace"|data-gear-item="victory-hug"|data-gear-item="victory-confetti"/);
 q.wallet.purchaseCosmetic('victory-hug');html=q.render();assert.ok(html.includes('data-gear-item="victory-hug"'));assert.ok(html.includes(q.url('v49-U10-hug')));
 applyEquipmentAction(q.state,'gear-tab:report',q.roster,q.styles);html=q.render();assert.ok(html.includes('data-gear-item="report-journal"'));assert.doesNotMatch(html,/data-gear-item="report-ticket"|data-gear-item="report-student"/);q.wallet.purchaseCosmetic('report-ticket');html=q.render();assert.ok(html.includes('data-gear-item="report-ticket"'));assert.ok(html.includes(q.url('v50-report-ticket')));
});
