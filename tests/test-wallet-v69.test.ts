import test from 'node:test';
import assert from 'node:assert/strict';
import {Workshop,WORKSHOP_KEY,parseWorkshop} from '../src/game/workshop.ts';
import {WORKSHOP_CATALOG} from '../src/game/workshop-catalog.ts';
import {FIXED_CAST,FixedRoster} from '../src/game/fixed-cast.ts';
import {COSMETICS,CampusStyles} from '../src/game/cosmetics.ts';
import {SKILL_PRICES} from '../src/game/skills.ts';
import {CampusShopState,campusShopHTML} from '../src/campus-shop.ts';
import {Localizer} from '../src/i18n.ts';
import {SHOP_TRIAL_MS} from '../src/game/shop-trial-v75.ts';

class Storage{
 data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,value)}
}
function funded(coins:number){
 const storage=new Storage();
 storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins,owned:[],avatars:[],claims:['retained'],chapterClaims:[],clearCredits:{}}));
 return storage;
}
const persisted=(storage:Storage)=>parseWorkshop(storage.getItem(WORKSHOP_KEY));

test('ordinary new visitors retain zero earned coins while the full-shop trial is temporary',()=>{
 let now=1_800_000_000_000;const storage=new Storage(),wallet=new Workshop(storage,{now:()=>now});
 assert.equal(wallet.unlimitedCoins,false);assert.equal(wallet.coins,0);assert.equal(wallet.coinsText,'0');
 assert.equal(wallet.freeLookAvailable,true);
 assert.equal(wallet.purchaseFixed('skill-aegis'),'owned');
 assert.equal(wallet.purchaseCosmetic('home-night'),'owned');
 assert.equal(wallet.purchaseFixed('cast-U01'),'owned');
 assert.equal(wallet.ownsPermanent('cast-U01'),false);assert.equal(wallet.ownsPermanent('skill-aegis'),false);
 now+=SHOP_TRIAL_MS;
 assert.equal(wallet.freeLookAvailable,false);
 assert.equal(wallet.purchaseFixed('cast-U02'),'insufficient');
 assert.equal(wallet.coins,0);assert.equal(persisted(storage).coins,0);
});

test('testing can manually buy every character, skill, legacy catalog item and active cosmetic without spending earned coins',()=>{
 const storage=funded(23),wallet=new Workshop(storage,{unlimitedCoins:true});
 assert.equal(wallet.unlimitedCoins,true);assert.equal(wallet.coinsText,'∞');assert.ok(Number.isFinite(wallet.coins));
 assert.equal(wallet.freeLookAvailable,false);
 for(const student of FIXED_CAST)assert.equal(wallet.owns('cast-'+student.id),false,'testing does not pre-unlock '+student.id);
 for(const student of FIXED_CAST){assert.equal(wallet.purchaseFixed('cast-'+student.id),'bought');assert.equal(wallet.purchaseFixed('cast-'+student.id),'owned');}
 for(const skill of Object.keys(SKILL_PRICES)){assert.equal(wallet.purchaseFixed('skill-'+skill),'bought');assert.equal(wallet.purchaseFixed('skill-'+skill),'owned');}
 for(const item of WORKSHOP_CATALOG){const wasOwned=wallet.owns(item.id);assert.equal(wallet.purchase(item.id),wasOwned?'owned':'bought');assert.equal(wallet.owns(item.id),true);}
 for(const item of COSMETICS.filter(item=>!item.retired)){const wasOwned=wallet.owns(item.id);assert.equal(wallet.purchaseCosmetic(item.id),item.price===0||wasOwned?'owned':'bought');assert.equal(wallet.purchaseCosmetic(item.id),'owned');}
 assert.equal(wallet.coins,1e9);assert.equal(wallet.coinsText,'∞');
 assert.equal(persisted(storage).coins,23);assert.ok(persisted(storage).claims.includes('retained'));
 assert.equal(new Workshop(storage,{unlimitedCoins:true}).coinsText,'∞');
 const normal=new Workshop(storage);assert.equal(normal.coins,23);assert.equal(normal.unlimitedCoins,false);
 for(const student of FIXED_CAST)assert.equal(normal.owns('cast-'+student.id),true);
 for(const skill of Object.keys(SKILL_PRICES))assert.equal(normal.owns('skill-'+skill),true);
 assert.ok(!storage.getItem(WORKSHOP_KEY)!.includes('Infinity'));
 assert.equal(Object.hasOwn(JSON.parse(storage.getItem(WORKSHOP_KEY)!),'unlimitedCoins'),false);
});

test('ordinary chapter rewards still count and deduplicate while the testing allowance remains infinite',()=>{
 const storage=funded(7),wallet=new Workshop(storage,{unlimitedCoins:true});
 const reward=wallet.rewardChapter('test-run','alarm',5);
 assert.equal(reward?.coins,18);assert.equal(wallet.coinsText,'∞');assert.equal(persisted(storage).coins,25);
 assert.equal(wallet.purchaseFixed('cast-U10'),'bought');assert.equal(persisted(storage).coins,25);
 assert.equal(wallet.rewardChapter('test-run','alarm',5),null);assert.equal(persisted(storage).coins,25);
 assert.equal(wallet.rewardChapter('next-run','boss',3,true)?.coins,19);assert.equal(new Workshop(storage).coins,44);
 assert.equal(new Workshop(storage,{unlimitedCoins:true}).rewardChapter('next-run','boss',3,true),null);
});

test('testing preserves temporary trial boundaries and rejects unknown or retired purchases',()=>{
 let now=1_800_000_000_000;const storage=new Storage(),wallet=new Workshop(storage,{unlimitedCoins:true,now:()=>now});
 for(const id of ['cast-nope','skill-nope','home-nope'])assert.equal(wallet.purchaseFixed(id),'unknown');
 assert.equal(wallet.purchase('nope'),'unknown');assert.equal(wallet.purchaseCosmetic('nope'),'unknown');
 assert.equal(wallet.purchaseCosmetic('victory-confetti'),'unknown');
 assert.equal(wallet.freeLookAvailable,true);
 assert.equal(wallet.purchaseFixed('cast-U10'),'owned');assert.equal(wallet.ownsPermanent('cast-U10'),false);assert.equal(wallet.freeLookAvailable,true);
 now+=SHOP_TRIAL_MS;assert.equal(wallet.freeLookAvailable,false);
 assert.equal(wallet.purchaseFixed('cast-U01'),'bought');
 assert.equal(new Workshop(storage,{now:()=>now}).freeLookAvailable,false);assert.equal(new Workshop(storage,{now:()=>now}).coins,0);
 assert.equal(new Workshop(storage,{now:()=>now}).purchaseFixed('cast-U02'),'insufficient');
});

test('a testing option is explicit and per instance, even across stale viewers and failed writes',()=>{
 const storage=funded(0),normal=new Workshop(storage),testing=new Workshop(storage,{unlimitedCoins:true});
 assert.equal(normal.purchaseFixed('skill-aegis'),'insufficient');assert.equal(testing.purchaseFixed('skill-aegis'),'bought');
 normal.reload();assert.equal(normal.coins,0);assert.equal(normal.owns('skill-aegis'),true);
 assert.equal(normal.purchaseCosmetic('home-night'),'insufficient');
 assert.equal(new Workshop(storage,{unlimitedCoins:'true' as unknown as boolean}).unlimitedCoins,false);
 const backing=funded(0);let denied=false;const unavailable={getItem(key:string){if(denied)throw Error('blocked');return backing.getItem(key)},setItem(key:string,value:string){if(denied)throw Error('blocked');backing.setItem(key,value)}};
 const memory=new Workshop(unavailable,{unlimitedCoins:true});denied=true;
 assert.equal(memory.purchaseFixed('skill-supernova'),'bought');assert.equal(memory.purchaseCosmetic('report-ticket'),'bought');
 memory.reload();assert.equal(memory.owns('skill-supernova'),true);assert.equal(memory.owns('report-ticket'),true);assert.equal(memory.coinsText,'∞');
});

test('infinite affordance never serializes a non-finite balance and ordinary rewards keep the existing cap',()=>{
 const storage=funded(999999999),wallet=new Workshop(storage,{unlimitedCoins:true});
 wallet.purchaseFixed('skill-aegis');wallet.rewardChapter('capped','boss',5);
 const raw=JSON.parse(storage.getItem(WORKSHOP_KEY)!);
 assert.equal(raw.coins,1e9);assert.ok(Number.isFinite(raw.coins));assert.equal(new Workshop(storage).coins,1e9);
});

test('the live store shows an infinity label and allows paid-item testing without altering canonical price labels',()=>{
 const storage=funded(0),wallet=new Workshop(storage,{unlimitedCoins:true}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),state=new CampusShopState();
 state.tab='skills';
 const html=campusShopHTML(state,wallet,roster,styles,new Localizer('en'),(key,cls='',alt='')=>`<img src="/${key}.png" class="${cls}" alt="${alt}">`,key=>'/'+key+'.png','M01');
 assert.match(html,/<b id="shopCoins">∞<\/b>/);
 const button=html.match(/<button[^>]*data-act="shop-buy-skill:aegis"[^>]*>/)?.[0];
 assert.ok(button);assert.doesNotMatch(button,/\bdisabled\b/);
 assert.match(html,new RegExp('data-product="skill-aegis" data-price="'+SKILL_PRICES.aegis+'"'));
});
