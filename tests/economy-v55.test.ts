import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {SKILLS,SKILL_PRICES,type SkillId} from '../src/game/skills.ts';
import {FIXED_CAST,FixedRoster,premiumPurchase,ROSTER_KEY} from '../src/game/fixed-cast.ts';
import {WORKSHOP_CATALOG,DEFAULT_APPEARANCE} from '../src/game/workshop-catalog.ts';
import {Workshop,WORKSHOP_KEY,parseWorkshop} from '../src/game/workshop.ts';
import {COSMETICS,COSMETIC_KEY,CampusStyles} from '../src/game/cosmetics.ts';

class Storage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
const students:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
const skills=Object.keys(SKILL_PRICES) as SkillId[];
function setup(coins=10000,owned=FIXED_CAST.map(s=>'cast-'+s.id)){
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins,owned,avatars:[],claims:['retained-proof'],chapterClaims:[],clearCredits:{}}));const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet);return{storage,wallet,roster};
}

test('all14 students have only their own free signature and no skill is a global starter gift',()=>{
 const {wallet,roster}=setup();for(const id of students){const expected=FIXED_CAST.find(s=>s.id===id)?.skill||SKILLS[id as keyof typeof SKILLS].id;assert.equal(roster.nativeSkill(id),expected);assert.equal(roster.skill(id).id,expected);for(const skill of skills){assert.equal(roster.canEquip(id,skill),skill===expected,id+':'+skill);assert.equal(roster.equip(id,skill),skill===expected,id+':'+skill)}}
 for(const skill of skills)assert.equal(wallet.owns('skill-'+skill),false,skill);
 assert.equal(new Workshop(null).ownsPermanent('skill-slow'),false);
});

test('one canonical positive price per skill applies to all characters and both purchase routes',()=>{
 for(const skill of skills){assert.ok(SKILL_PRICES[skill]>0);assert.equal(premiumPurchase('skill-'+skill)?.price,SKILL_PRICES[skill]);const standard=WORKSHOP_CATALOG.find(s=>s.id==='skill-'+skill);if(standard)assert.equal(standard.price,SKILL_PRICES[skill]);
  for(const id of students){const {storage,wallet,roster}=setup(4000);assert.equal(wallet.purchaseFixed('skill-'+skill),'bought',id+':'+skill);assert.equal(wallet.coins,4000-SKILL_PRICES[skill]);assert.equal(roster.equip(id,skill),true);assert.equal(roster.skill(id).id,skill);assert.equal(wallet.purchaseFixed('skill-'+skill),'owned');assert.equal(wallet.coins,4000-SKILL_PRICES[skill]);const nextWallet=new Workshop(storage),nextRoster=new FixedRoster(storage,nextWallet);assert.equal(nextWallet.owns('skill-'+skill),true);assert.equal(nextRoster.skill(id).id,skill);assert.equal(nextRoster.nativeSkill(id),roster.nativeSkill(id))}
  if(standard){const {storage,wallet}=setup(3000);assert.equal(wallet.purchase('skill-'+skill),'bought');assert.equal(wallet.coins,3000-SKILL_PRICES[skill]);assert.equal(new Workshop(storage).owns('skill-'+skill),true)}
 }
});

test('legacy free slow unlock is removed without losing paid items, archived avatars, coins or reward claims',()=>{
 const {storage}=setup(789,['cast-U01','skill-slow','skill-laser','skill-pulse','skill-aegis','victory-hug','report-ticket','loading-rain']);
 const raw=JSON.parse(storage.getItem(WORKSHOP_KEY)!);raw.avatars=[{id:'diy-archived1',name:'Archived',appearance:DEFAULT_APPEARANCE(),skill:'slow',updatedAt:12}];storage.setItem(WORKSHOP_KEY,JSON.stringify(raw));storage.setItem(ROSTER_KEY,JSON.stringify({version:1,selectedId:'U01',equipped:{M01:'slow',U01:'laser',F02:'aegis'}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet);assert.equal(wallet.coins,789);assert.equal(wallet.owns('skill-slow'),false);for(const id of raw.owned.filter((id:string)=>id!=='skill-slow'))assert.equal(wallet.owns(id),true,id);assert.equal(roster.skill('M01').id,'shield');assert.equal(roster.skill('U01').id,'laser');assert.equal(roster.skill('F02').id,'aegis');assert.equal(roster.skill('M02').id,'slow');assert.equal(wallet.avatars.length,1);assert.equal(wallet.selectedId,null);
 assert.equal(wallet.purchaseFixed('skill-slow'),'bought');assert.equal(wallet.coins,589);const next=new Workshop(storage);assert.equal(next.owns('skill-slow'),true);assert.equal(next.avatars.length,1);assert.equal(next.coins,589);const parsed=parseWorkshop(storage.getItem(WORKSHOP_KEY));assert.ok(parsed.claims.includes('retained-proof'));assert.ok(parsed.paidSkills.includes('slow'));assert.ok(new FixedRoster(storage,next).equip('M01','slow'));
});

test('unaffordable and unknown skills cannot equip or spend coins; an unequipped signature stays free',()=>{
 const {wallet,roster}=setup(179);for(const id of students)for(const skill of skills)if(skill!==roster.nativeSkill(id)){assert.equal(wallet.purchaseFixed('skill-'+skill),'insufficient');assert.equal(roster.equip(id,skill),false);assert.equal(wallet.coins,179)}assert.equal(wallet.purchaseFixed('skill-nonsense'),'unknown');assert.equal(roster.equip('M01','nonsense' as SkillId),false);assert.equal(wallet.coins,179);
 const paid=setup();paid.wallet.purchaseFixed('skill-laser');assert.equal(paid.roster.equip('M01','laser'),true);const before=paid.wallet.coins;assert.equal(paid.roster.equip('M01','shield'),true);assert.equal(paid.roster.nativeSkill('M01'),'shield');assert.equal(paid.wallet.coins,before);assert.equal(paid.wallet.owns('skill-shield'),false);
});

test('cosmetic prices stay character independent and home skins have two free choices plus paid sunset/night',()=>{
 const {storage,wallet}=setup(),styles=new CampusStyles(storage,wallet);assert.equal(styles.home,'home-day');assert.deepEqual(COSMETICS.filter(c=>c.category==='home').map(c=>[c.id,c.price]),[['home-day',0],['home-rain',0],['home-sunset',180],['home-night',220]]);
 assert.equal(styles.equip('home-rain','M01'),true);assert.equal(styles.home,'home-rain');assert.equal(wallet.coins,10000);assert.equal(styles.equip('home-night','F02'),false);
 for(const item of COSMETICS){const {storage,wallet}=setup(5000),styles=new CampusStyles(storage,wallet);const purchase=wallet.purchaseCosmetic(item.id);assert.equal(purchase,item.price?'bought':'owned');assert.equal(wallet.coins,5000-item.price);for(const id of students){assert.equal(styles.equip(item.id,id),true,id+':'+item.id);assert.equal(wallet.purchaseCosmetic(item.id),'owned');assert.equal(wallet.coins,5000-item.price)}const reloaded=new CampusStyles(storage,new Workshop(storage));if(item.category==='home')assert.equal(reloaded.home,item.id);if(item.category==='report')assert.equal(reloaded.report,item.id);if(item.category==='loading')assert.equal(reloaded.loading,item.id);if(item.category==='victory')for(const id of students)assert.equal(reloaded.victory(id),item.id)}
 storage.setItem(COSMETIC_KEY,JSON.stringify({version:1,home:'loading-day',report:'report-journal',loading:'loading-day',victories:{}}));assert.equal(new CampusStyles(storage,wallet).home,'home-day');
});
