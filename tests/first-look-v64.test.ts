import test from 'node:test';
import assert from 'node:assert/strict';
import {Workshop,WORKSHOP_KEY,parseWorkshop} from '../src/game/workshop.ts';
import {FIRST_LOOK_KEY} from '../src/game/first-look-v64.ts';
import {SHOP_TRIAL_MS} from '../src/game/shop-trial-v75.ts';
import {FIXED_CAST,FixedRoster} from '../src/game/fixed-cast.ts';
import {COSMETICS,CampusStyles} from '../src/game/cosmetics.ts';
import {SKILL_PRICES} from '../src/game/skills.ts';

class Storage{
 data=new Map<string,string>();
 getItem(k:string){return this.data.get(k)??null}
 setItem(k:string,v:string){this.data.set(k,v)}
}
const oldWallet=(coins=0,owned:string[]=[])=>JSON.stringify({version:1,coins,owned,avatars:[],claims:['retained'],chapterClaims:[],clearCredits:{}});
const firstVisit=1_800_000_000_000;

test('new devices receive temporary full-shop access for exactly twenty-four hours without permanent gifts',()=>{
 let now=firstVisit;const storage=new Storage(),wallet=new Workshop(storage,{now:()=>now}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet);
 assert.equal(wallet.trialActive,true);assert.equal(wallet.freeLookAvailable,true);assert.equal(wallet.trialRemainingMs,SHOP_TRIAL_MS);assert.equal(wallet.trialEndsAt,firstVisit+SHOP_TRIAL_MS);assert.equal(wallet.coins,0);
 for(const {id}of FIXED_CAST){assert.equal(roster.unlocked(id),true,id);assert.equal(wallet.purchaseFixed('cast-'+id),'owned');assert.equal(wallet.ownsPermanent('cast-'+id),false);}
 for(const id of Object.keys(SKILL_PRICES)){assert.equal(wallet.owns('skill-'+id),true,id);assert.equal(wallet.purchaseFixed('skill-'+id),'owned');assert.equal(wallet.ownsPermanent('skill-'+id),false);}
 for(const item of COSMETICS){assert.equal(styles.owns(item.id),true,item.id);assert.equal(wallet.purchaseCosmetic(item.id),'owned');if(item.price)assert.equal(wallet.ownsPermanent(item.id),false);}
 assert.equal(wallet.coins,0);const saved=parseWorkshop(storage.getItem(WORKSHOP_KEY));assert.equal(saved.coins,0);assert.deepEqual(saved.paidSkills,[]);assert.ok(!saved.owned.some(id=>id.startsWith('cast-')||id.startsWith('skill-')));
 now=firstVisit+SHOP_TRIAL_MS-1;assert.equal(wallet.trialActive,true);assert.equal(wallet.trialRemainingMs,1);
 now++;assert.equal(wallet.trialActive,false);assert.equal(wallet.freeLookAvailable,false);assert.equal(wallet.trialRemainingMs,0);assert.equal(roster.unlocked('U10'),false);assert.equal(wallet.purchaseFixed('cast-U10'),'insufficient');assert.equal(wallet.purchaseFixed('skill-aegis'),'insufficient');assert.equal(wallet.purchaseCosmetic('home-night'),'insufficient');
});

test('refreshes, stale viewers and wallet-only resets keep the original trial deadline',()=>{
 let now=firstVisit;const storage=new Storage(),one=new Workshop(storage,{now:()=>now});const deadline=one.trialEndsAt;
 now+=60_000;const two=new Workshop(storage,{now:()=>now});assert.equal(two.trialEndsAt,deadline);assert.equal(two.trialRemainingMs,SHOP_TRIAL_MS-60_000);
 assert.equal(one.purchaseFixed('cast-U10'),'owned');assert.equal(two.purchaseFixed('cast-U01'),'owned');assert.equal(two.trialEndsAt,deadline);
 storage.data.delete(WORKSHOP_KEY);const reset=new Workshop(storage,{now:()=>now});assert.equal(reset.trialEndsAt,deadline);assert.equal(reset.trialRemainingMs,SHOP_TRIAL_MS-60_000);
 now=firstVisit+SHOP_TRIAL_MS;for(const wallet of [one,two,reset]){assert.equal(wallet.trialActive,false);assert.equal(wallet.owns('cast-U10'),false);}
 storage.data.delete(WORKSHOP_KEY);assert.equal(new Workshop(storage,{now:()=>now}).trialActive,false);
});

test('existing devices receive no new trial unless their old unredeemed gift explicitly migrates',()=>{
 const legacyKeys=[WORKSHOP_KEY,'hku-device-progress-v1','hku-fixed-cast-v1','hku-campus-styles-v1','hku-home-guide-v54','hku-language','hku-muted','hku-volume'];
 for(const key of legacyKeys){const storage=new Storage();storage.setItem(key,key===WORKSHOP_KEY?oldWallet(1000,['cast-U01']):'existing');const wallet=new Workshop(storage,{now:()=>firstVisit});assert.equal(wallet.trialActive,false,key);assert.equal(wallet.freeLookAvailable,false,key);if(key===WORKSHOP_KEY){assert.equal(wallet.coins,1000);assert.equal(wallet.ownsPermanent('cast-U01'),true);assert.equal(wallet.purchaseFixed('cast-U10'),'bought');assert.equal(wallet.coins,380);}}
 const available=new Storage();available.setItem(WORKSHOP_KEY,oldWallet(57));available.setItem(FIRST_LOOK_KEY,JSON.stringify({version:1,status:'available'}));const migrated=new Workshop(available,{now:()=>firstVisit});assert.equal(migrated.trialActive,true);assert.equal(migrated.trialEndsAt,firstVisit+SHOP_TRIAL_MS);assert.equal(migrated.coins,57);assert.equal(migrated.ownsPermanent('cast-U10'),false);
 const damaged=new Storage();damaged.setItem(FIRST_LOOK_KEY,'corrupt existing marker');assert.equal(new Workshop(damaged,{now:()=>firstVisit}).trialActive,false);
});

test('a character claimed under the old grant remains permanently owned without receiving a new trial',()=>{
 const storage=new Storage();storage.setItem(FIRST_LOOK_KEY,JSON.stringify({version:1,status:'claimed',purchase:'cast-U10'}));const wallet=new Workshop(storage,{now:()=>firstVisit});
 assert.equal(wallet.trialActive,false);assert.equal(wallet.owns('cast-U10'),true);assert.equal(wallet.ownsPermanent('cast-U10'),true);assert.equal(wallet.coins,0);assert.equal(wallet.purchaseFixed('cast-U01'),'insufficient');
 storage.data.delete(WORKSHOP_KEY);const reset=new Workshop(storage,{now:()=>firstVisit+SHOP_TRIAL_MS});assert.equal(reset.ownsPermanent('cast-U10'),true);assert.equal(reset.trialActive,false);assert.equal(JSON.parse(storage.getItem(FIRST_LOOK_KEY)!).purchase,'cast-U10');
});

test('previously paid items, currency and reward claims survive migration and expiry unchanged',()=>{
 let now=firstVisit;const storage=new Storage();storage.setItem(WORKSHOP_KEY,oldWallet(5000,['cast-U01','skill-laser','home-night','report-ticket']));storage.setItem(FIRST_LOOK_KEY,JSON.stringify({version:1,status:'available'}));
 const wallet=new Workshop(storage,{now:()=>now});assert.equal(wallet.trialActive,true);for(const id of ['cast-U01','skill-laser','home-night','report-ticket'])assert.equal(wallet.ownsPermanent(id),true,id);
 assert.equal(wallet.purchaseFixed('cast-U10'),'owned');assert.equal(wallet.purchaseFixed('skill-aegis'),'owned');assert.equal(wallet.purchaseCosmetic('loading-sunset'),'owned');assert.equal(wallet.coins,5000);
 now+=SHOP_TRIAL_MS;wallet.reload();for(const id of ['cast-U01','skill-laser','home-night','report-ticket'])assert.equal(wallet.owns(id),true,id);for(const id of ['cast-U10','skill-aegis','loading-sunset'])assert.equal(wallet.owns(id),false,id);
 assert.equal(wallet.purchaseFixed('skill-aegis'),'bought');assert.equal(wallet.coins,3500);const saved=parseWorkshop(storage.getItem(WORKSHOP_KEY));assert.ok(saved.claims.includes('retained'));assert.equal(saved.owned.includes('cast-U10'),false);assert.equal(saved.owned.includes('loading-sunset'),false);assert.equal(saved.owned.includes('skill-aegis'),true);
});

test('blocked storage keeps the same temporary trial in page memory without converting it to permanent ownership',()=>{
 let now=firstVisit;const storage={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 const one=new Workshop(storage,{now:()=>now});assert.equal(one.trialActive,true);assert.equal(one.purchaseFixed('cast-U10'),'owned');assert.equal(one.ownsPermanent('cast-U10'),false);
 now+=1000;const samePage=new Workshop(storage,{now:()=>now});assert.equal(samePage.trialEndsAt,one.trialEndsAt);assert.equal(samePage.trialRemainingMs,SHOP_TRIAL_MS-1000);
 now=firstVisit+SHOP_TRIAL_MS;assert.equal(one.trialActive,false);assert.equal(samePage.owns('cast-U10'),false);assert.equal(samePage.purchaseFixed('cast-U01'),'insufficient');
});
