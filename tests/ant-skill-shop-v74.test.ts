import test from 'node:test';
import assert from 'node:assert/strict';
import {SKILLS,PREMIUM_SKILLS,SKILL_PRICES,SKILL_DURATION,ANT_START_SECONDS,ANT_SHRINK_SECONDS,ANT_MIN_SCALE,antScaleAt,isPassiveSkill,isSkillId} from '../src/game/skills.ts';
import {FIXED_CAST,FixedRoster,getSkill,premiumPurchase} from '../src/game/fixed-cast.ts';
import {Workshop,WORKSHOP_KEY,parseWorkshop} from '../src/game/workshop.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {CampusShopState,campusShopHTML,shopSkillPreviewLabel,ALL_STUDENTS} from '../src/campus-shop.ts';
import {Localizer} from '../src/i18n.ts';
import {SHOP_TRIAL_MS} from '../src/game/shop-trial-v75.ts';

class Storage{data=new Map<string,string>();getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.data.set(key,value)}}
function setup(coins=4000,unlimitedCoins=false){
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins,owned:FIXED_CAST.map(s=>'cast-'+s.id),avatars:[],claims:['retained'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage,{unlimitedCoins}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),state=new CampusShopState();
 const render=(lang:'en'|'zh'='en')=>campusShopHTML(state,wallet,roster,styles,new Localizer(lang),(key,cls='',alt='')=>`<img src="/art/${key}.png" class="${cls}" alt="${alt}">`,key=>'/art/'+key+'.png','M01');
 return{storage,wallet,roster,styles,state,render};
}
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`);

test('Ant is the paid passive premium and no student receives it as a free native skill',()=>{
 assert.equal(SKILL_PRICES.ant,4000);assert.ok(Object.entries(SKILL_PRICES).filter(([id])=>id!=='ant').every(([,price])=>price<SKILL_PRICES.ant));
 assert.equal(isSkillId('ant'),true);assert.equal(isPassiveSkill('ant'),true);assert.equal(SKILL_DURATION.ant,0);assert.equal(isPassiveSkill('supernova'),false);assert.equal(isPassiveSkill('nonsense'),false);
 assert.equal(premiumPurchase('skill-ant')?.price,4000);assert.equal(getSkill('ant').en,'Gap Survivor: Ant');assert.equal(getSkill('ant').zh,'夹缝生存·蚁人版');assert.equal(PREMIUM_SKILLS.find(s=>s.id==='ant')?.passive,true);
 const {wallet,roster}=setup();for(const id of ALL_STUDENTS){assert.notEqual(roster.nativeSkill(id),'ant');assert.equal(roster.canEquip(id,'ant'),false);assert.equal(roster.equip(id,'ant'),false);}assert.equal(wallet.owns('skill-ant'),false);
 assert.deepEqual(Object.values(SKILLS).map(s=>SKILL_DURATION[s.id]),[5,5,5,5]);assert.equal(SKILL_DURATION.aegis,10);assert.equal(SKILL_DURATION.supernova,8);
});

test('Ant follows the shared ten-second delay and smooth ten-second ramp, then remains at fourteen percent',()=>{
 assert.equal(ANT_START_SECONDS,10);assert.equal(ANT_SHRINK_SECONDS,10);assert.equal(ANT_MIN_SCALE,.14);
 for(const elapsed of [-10,0,9.999,10])assert.equal(antScaleAt(elapsed),1);
 close(antScaleAt(15),.57);assert.equal(antScaleAt(20),.14);assert.equal(antScaleAt(60),.14);
 let previous=1;for(let elapsed=0;elapsed<=60;elapsed+=.025){const scale=antScaleAt(elapsed);assert.ok(Number.isFinite(scale)&&scale>=.14&&scale<=1);assert.ok(scale<=previous+1e-12);previous=scale;}
 assert.equal(antScaleAt(NaN),1);assert.equal(antScaleAt(Infinity),.14);
 assert.ok(1-antScaleAt(10.01)<.00001,'the ramp starts gently');assert.ok(antScaleAt(19.99)-.14<.00001,'the ramp settles gently');
});

test('real wallets must pay once and the persistent unlock equips all fourteen students without changing native entitlements',()=>{
 const poor=setup(3999),before=poor.storage.getItem(WORKSHOP_KEY);assert.equal(poor.wallet.purchaseFixed('skill-ant'),'insufficient');assert.equal(poor.wallet.coins,3999);assert.equal(poor.storage.getItem(WORKSHOP_KEY),before);
 const q=setup();assert.equal(q.wallet.purchaseFixed('skill-ant'),'bought');assert.equal(q.wallet.coins,0);assert.equal(q.wallet.purchaseFixed('skill-ant'),'owned');assert.equal(q.wallet.coins,0);
 for(const id of ALL_STUDENTS){assert.equal(q.roster.equip(id,'ant'),true,id);assert.equal(q.roster.skill(id).id,'ant');assert.notEqual(q.roster.nativeSkill(id),'ant');}
 const reloadedWallet=new Workshop(q.storage),reloadedRoster=new FixedRoster(q.storage,reloadedWallet);assert.equal(reloadedWallet.owns('skill-ant'),true);assert.equal(reloadedWallet.coins,0);
 for(const id of ALL_STUDENTS)assert.equal(reloadedRoster.skill(id).id,'ant',id);
 const saved=parseWorkshop(q.storage.getItem(WORKSHOP_KEY));assert.ok(saved.paidSkills.includes('ant'));assert.ok(saved.claims.includes('retained'));
 let now=1_800_000_000_000;const fresh=new Workshop(new Storage(),{now:()=>now});assert.equal(fresh.purchaseFixed('skill-ant'),'owned');assert.equal(fresh.ownsPermanent('skill-ant'),false,'trial access never promotes Ant to a paid unlock');now+=SHOP_TRIAL_MS;assert.equal(fresh.freeLookAvailable,false);assert.equal(fresh.purchaseFixed('skill-ant'),'insufficient');
});

test('the test allowance buys Ant without writing infinite or fake earned coins',()=>{
 const q=setup(17,true);assert.equal(q.wallet.purchaseFixed('skill-ant'),'bought');assert.equal(q.wallet.coinsText,'∞');assert.equal(parseWorkshop(q.storage.getItem(WORKSHOP_KEY)).coins,17);
 assert.equal(q.roster.equip('U10','ant'),true);const ordinary=new Workshop(q.storage);assert.equal(ordinary.coins,17);assert.equal(ordinary.owns('skill-ant'),true);assert.equal(new FixedRoster(q.storage,ordinary).skill('U10').id,'ant');
});

test('the passive preview compresses the ramp, holds its tiny pose, resets cleanly and never changes purchases',()=>{
 const q=setup(),before=q.storage.getItem(WORKSHOP_KEY);q.state.tab='skills';q.state.trySkill('ant');assert.equal(q.state.previewBossElapsed,10);assert.equal(q.state.previewScale,1);assert.equal(q.state.previewRemaining,18);
 q.state.tick(3);close(q.state.previewBossElapsed,15);close(q.state.previewScale,.57);
 q.state.tick(3);assert.equal(q.state.previewBossElapsed,20);assert.equal(q.state.previewScale,.14);
 q.state.tick(11);assert.equal(q.state.previewSkill,'ant');assert.equal(q.state.previewScale,.14);
 for(const dt of [0,-1,NaN,Infinity]){const snapshot=JSON.stringify(q.state);q.state.tick(dt);assert.equal(JSON.stringify(q.state),snapshot);}
 assert.equal(shopSkillPreviewLabel(q.state,new Localizer('en')),'Passive · persistent (demo)');assert.equal(shopSkillPreviewLabel(q.state,new Localizer('zh')),'被动 · 持续生效（演示）');
 const preview=q.render();assert.match(preview,/Passive · persistent \(demo\)/);assert.doesNotMatch(preview,/0\.0s|expired/);assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.wallet.owns('skill-ant'),false);assert.equal(q.roster.skill('M01').id,'shield');
 q.state.tick(1);assert.equal(q.state.previewSkill,null);assert.equal(q.state.previewScale,1);assert.equal(shopSkillPreviewLabel(q.state,new Localizer('en')),'');
 q.state.trySkill('ant');assert.equal(q.state.previewElapsed,0);q.state.tick(2);q.state.select('F01');assert.equal(q.state.previewElapsed,0);assert.equal(q.state.previewScale,1);
 q.state.trySkill('laser');assert.equal(q.state.previewRemaining,5);q.state.tick(2);assert.equal(shopSkillPreviewLabel(q.state,new Localizer('en')),'3.0s');assert.equal(q.state.previewScale,1);
});

test('the live store offers Ant to every student at one visible price with passive copy and a safe preview',()=>{
 const q=setup();q.state.tab='skills';const before=q.storage.getItem(WORKSHOP_KEY);
 for(const lang of ['en','zh'] as const)for(const id of ALL_STUDENTS){q.state.select(id);const html=q.render(lang),product=html.match(/<article[^>]*data-product="skill-ant"[^>]*>[\s\S]*?<\/article>/)?.[0];assert.ok(product,id);
  assert.match(product,/data-price="4000"/);assert.match(product,/data-signature="false"/);assert.match(product,/data-passive="true"/);assert.match(product,/v50-icon-ant\.png/);assert.match(product,/data-act="shop-preview-skill:ant"/);assert.match(product,/data-act="shop-buy-skill:ant"/);assert.doesNotMatch(product,/data-act="shop-equip-skill:ant"/);
  assert.ok(product.includes(lang==='zh'?'夹缝生存·蚁人版':'Gap Survivor: Ant'));assert.ok(product.includes(lang==='zh'?'被动 · 持续生效':'Passive · persistent'));assert.ok(product.includes(lang==='zh'?'缩小86%':'86% smaller'));
 }
 assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.wallet.coins,4000);
});
