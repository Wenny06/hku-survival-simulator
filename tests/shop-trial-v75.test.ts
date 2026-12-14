import test from 'node:test';
import assert from 'node:assert/strict';
import {ShopTrial,SHOP_TRIAL_KEY,SHOP_TRIAL_MS,parseShopTrial} from '../src/game/shop-trial-v75.ts';
import {FIRST_LOOK_KEY} from '../src/game/first-look-v64.ts';
import {Workshop,WORKSHOP_KEY,parseWorkshop} from '../src/game/workshop.ts';
import {FixedRoster,FIXED_CAST,ROSTER_KEY} from '../src/game/fixed-cast.ts';
import {CampusStyles,COSMETICS,COSMETIC_KEY} from '../src/game/cosmetics.ts';
import {SKILL_PRICES,type SkillId} from '../src/game/skills.ts';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';

class Storage{data=new Map<string,string>();getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.data.set(key,value)}}
const students:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
const START=1_800_000_000_000;
function walletRecord(coins=5000,owned:string[]=[]){return JSON.stringify({version:1,coins,owned,paidSkills:[],avatars:[],selectedId:null,claims:['retained'],chapterClaims:[],clearCredits:{}});}

test('first-visit trial is decided before later initialization writes and lasts exactly five wall-clock days',()=>{
 const storage=new Storage();let now=START;const trial=new ShopTrial(storage,{now:()=>now});
 assert.equal(SHOP_TRIAL_MS,5*24*60*60*1000);assert.equal(trial.active,true);assert.equal(trial.remainingMs,SHOP_TRIAL_MS);assert.equal(trial.endsAt,START+SHOP_TRIAL_MS);
 assert.deepEqual(JSON.parse(storage.getItem(SHOP_TRIAL_KEY)!),{version:1,status:'trial',startedAt:START,endsAt:START+SHOP_TRIAL_MS});
 storage.setItem('hku-muted','false');storage.setItem('hku-device-progress-v1','existing after initialization');
 now+=12345;const wallet=new Workshop(storage,{now:()=>now});assert.equal(wallet.trialActive,true);assert.equal(wallet.trialRemainingMs,SHOP_TRIAL_MS-12345);assert.equal(wallet.trialEndsAt,START+SHOP_TRIAL_MS);
 now=START+SHOP_TRIAL_MS-1;assert.equal(wallet.trialRemainingMs,1);assert.equal(wallet.trialActive,true);
 now++;assert.equal(wallet.trialRemainingMs,0);assert.equal(wallet.trialActive,false);assert.equal(new Workshop(storage,{now:()=>now}).trialActive,false);
});

test('valid old24-hour passes extend to five days from arrival, including a previously expired first day',()=>{
 const originalDay=24*60*60*1000;
 for(const elapsed of [0,originalDay-1,originalDay,2*originalDay,SHOP_TRIAL_MS-1,SHOP_TRIAL_MS,SHOP_TRIAL_MS+1]){
  const storage=new Storage();let now=START+elapsed;
  storage.setItem(SHOP_TRIAL_KEY,JSON.stringify({version:1,status:'trial',startedAt:START,endsAt:START+originalDay}));
  const retained={wallet:walletRecord(321,['cast-U01','skill-laser']),progress:'original progression',records:'original scorecards'};
  storage.setItem(WORKSHOP_KEY,retained.wallet);storage.setItem('hku-device-progress-v1',retained.progress);storage.setItem('hku-run-records-v67',retained.records);
  const trial=new ShopTrial(storage,{now:()=>now});
  assert.equal(trial.endsAt,START+SHOP_TRIAL_MS);assert.equal(trial.remainingMs,Math.max(0,SHOP_TRIAL_MS-elapsed));assert.equal(trial.active,elapsed<SHOP_TRIAL_MS);
  assert.deepEqual(JSON.parse(storage.getItem(SHOP_TRIAL_KEY)!),{version:1,status:'trial',startedAt:START,endsAt:START+SHOP_TRIAL_MS});
  assert.equal(storage.getItem(WORKSHOP_KEY),retained.wallet);assert.equal(storage.getItem('hku-device-progress-v1'),retained.progress);assert.equal(storage.getItem('hku-run-records-v67'),retained.records);
  now+=1234;const reloaded=new ShopTrial(storage,{now:()=>now});assert.equal(reloaded.endsAt,START+SHOP_TRIAL_MS);assert.equal(reloaded.remainingMs,Math.max(0,SHOP_TRIAL_MS-elapsed-1234));
 }
});

test('only exact old or current trial windows migrate; malformed and retired markers never grant a fresh pass',()=>{
 const originalDay=24*60*60*1000;
 for(const duration of [0,originalDay-1,originalDay+1,2*originalDay,SHOP_TRIAL_MS-1,SHOP_TRIAL_MS+1]){
  const storage=new Storage(),raw=JSON.stringify({version:1,status:'trial',startedAt:START,endsAt:START+duration});
  storage.setItem(SHOP_TRIAL_KEY,raw);assert.equal(parseShopTrial(raw),null);assert.equal(new ShopTrial(storage,{now:()=>START+2*originalDay}).active,false);
 }
 const nearLimit=8.64e15-originalDay;
 assert.equal(parseShopTrial(JSON.stringify({version:1,status:'trial',startedAt:nearLimit,endsAt:8.64e15})),null,'an extension beyond the timestamp limit is invalid');
 for(const marker of [{version:1,status:'legacy'},{version:1,status:'claimed',purchase:'cast-U10'}]){
  const storage=new Storage();storage.setItem(marker.status==='legacy'?SHOP_TRIAL_KEY:FIRST_LOOK_KEY,JSON.stringify(marker));
  assert.equal(new ShopTrial(storage,{now:()=>START}).active,false);
 }
});

test('damaged, impossible and preexisting-device markers cannot mint or extend a trial',()=>{
 for(const raw of ['bad','null',JSON.stringify({version:2,status:'trial',startedAt:START,endsAt:START+SHOP_TRIAL_MS}),JSON.stringify({version:1,status:'trial',startedAt:START,endsAt:START+SHOP_TRIAL_MS+1}),JSON.stringify({version:1,status:'trial',startedAt:-1,endsAt:SHOP_TRIAL_MS-1}),JSON.stringify({version:1,status:'trial',startedAt:START+.5,endsAt:START+SHOP_TRIAL_MS+.5})]){
  assert.equal(parseShopTrial(raw),null);const storage=new Storage();storage.setItem(SHOP_TRIAL_KEY,raw);storage.setItem(FIRST_LOOK_KEY,JSON.stringify({version:1,status:'available'}));assert.equal(new ShopTrial(storage,{now:()=>START}).active,false);
 }
 for(const key of ['hku-language','hku-playtest-wallet-v69']){const storage=new Storage();storage.setItem(key,'preexisting');assert.equal(new ShopTrial(storage,{now:()=>START}).active,false);}
 const invalidClock=new Storage();assert.equal(new ShopTrial(invalidClock,{now:()=>NaN}).active,false);assert.equal(new ShopTrial(invalidClock,{now:()=>START}).active,false);
 const storage=new Storage();let now=START;const trial=new ShopTrial(storage,{now:()=>now});now=START-1;assert.equal(trial.remainingMs,0,'clock rollback never extends the original window');now=START+1;assert.equal(trial.remainingMs,SHOP_TRIAL_MS-1);
});

test('the whole active shop is temporary access, never an ownership or paid-skill ledger promotion',()=>{
 const storage=new Storage(),wallet=new Workshop(storage,{now:()=>START});
 const items=[...FIXED_CAST.map(s=>'cast-'+s.id),...Object.keys(SKILL_PRICES).map(id=>'skill-'+id),...COSMETICS.filter(c=>c.price>0).map(c=>c.id)];
 for(const id of items){assert.equal(wallet.owns(id),true,id);assert.equal(wallet.ownsPermanent(id),false,id);const result=id.startsWith('cast-')||id.startsWith('skill-')?wallet.purchaseFixed(id):wallet.purchaseCosmetic(id);assert.equal(result,'owned',id);assert.equal(wallet.coins,0);}
 const raw=parseWorkshop(storage.getItem(WORKSHOP_KEY));assert.ok(items.every(id=>!raw.owned.includes(id)));assert.deepEqual(raw.paidSkills,[]);
 for(const id of ['home-day','home-rain','victory-classic','report-journal','loading-day'])assert.equal(wallet.ownsPermanent(id),true,id);
 for(const id of ['cast-U11','skill-nonsense','victory-confetti','home-nonsense','__proto__'])assert.equal(wallet.owns(id),false,id);
 assert.equal(wallet.purchaseCosmetic('victory-confetti'),'unknown');assert.equal(wallet.purchaseFixed('cast-U11'),'unknown');
});

test('all fourteen students and all cosmetic categories revert live at expiry, then persist valid defaults',()=>{
 const storage=new Storage();let now=START;const wallet=new Workshop(storage,{now:()=>now}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet);
 for(const id of students){assert.equal(roster.unlocked(id),true);assert.equal(roster.equip(id,'ant'),true);assert.equal(styles.equip('victory-hug',id),true);}
 assert.equal(roster.select('U10'),true);assert.equal(styles.equip('home-night','U10'),true);assert.equal(styles.equip('loading-sunset','U10'),true);assert.equal(styles.equip('report-student','U10'),true);
 now+=SHOP_TRIAL_MS;assert.equal(wallet.trialActive,false);assert.equal(roster.selectedId,null);for(const student of FIXED_CAST)assert.equal(roster.unlocked(student.id),false);
 for(const id of students){assert.equal(roster.skill(id).id,roster.nativeSkill(id));assert.equal(styles.victory(id),'victory-classic');}
 assert.equal(styles.home,'home-day');assert.equal(styles.loading,'loading-day');assert.equal(styles.report,'report-journal');
 roster.normalizeAccess();styles.normalizeAccess();assert.deepEqual(JSON.parse(storage.getItem(ROSTER_KEY)!),{version:1,selectedId:null,equipped:{}});assert.deepEqual(JSON.parse(storage.getItem(COSMETIC_KEY)!),{version:1,victories:{},report:'report-journal',loading:'loading-day',home:'home-day'});
});

test('expiry preserves prior permanent unlocks, coins and independent score records while removing only temporary choices',()=>{
 const storage=new Storage();storage.setItem(FIRST_LOOK_KEY,JSON.stringify({version:1,status:'available'}));storage.setItem(WORKSHOP_KEY,walletRecord(5555,['cast-U01','skill-laser','home-night','victory-peace','report-ticket']));storage.setItem('hku-device-progress-v1','unchanged progression');storage.setItem('hku-run-records-v67','unchanged score cards');
 let now=START;const wallet=new Workshop(storage,{now:()=>now}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet);
 roster.select('U01');roster.equip('U01','laser');styles.equip('home-night','U01');styles.equip('victory-peace','U01');styles.equip('report-ticket','U01');styles.equip('loading-sunset','U01');
 now+=SHOP_TRIAL_MS;roster.normalizeAccess();styles.normalizeAccess();assert.equal(roster.selectedId,'U01');assert.equal(roster.skill('U01').id,'laser');assert.equal(styles.home,'home-night');assert.equal(styles.victory('U01'),'victory-peace');assert.equal(styles.report,'report-ticket');assert.equal(styles.loading,'loading-day');
 assert.equal(wallet.coins,5555);assert.equal(storage.getItem('hku-device-progress-v1'),'unchanged progression');assert.equal(storage.getItem('hku-run-records-v67'),'unchanged score cards');
 assert.equal(wallet.ownsPermanent('skill-ant'),false);assert.equal(wallet.purchaseFixed('skill-ant'),'bought');assert.equal(wallet.coins,1555);assert.equal(wallet.ownsPermanent('skill-ant'),true);assert.equal(roster.equip('U01','ant'),true);
});

test('expired temporary skill choices cannot be resurrected by another stale roster or style viewer',()=>{
 const storage=new Storage();let now=START;const wallet=new Workshop(storage,{now:()=>now}),one=new FixedRoster(storage,wallet),two=new FixedRoster(storage,wallet),a=new CampusStyles(storage,wallet),b=new CampusStyles(storage,wallet);
 one.select('U10');one.equip('M01','ant');a.equip('home-night','M01');a.equip('victory-hug','M01');two.reload();b.reload();
 now+=SHOP_TRIAL_MS;one.normalizeAccess();a.normalizeAccess();assert.equal(two.equip('M01','shield'),true);assert.equal(b.equip('report-journal','M01'),true);
 const roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet);assert.equal(roster.selectedId,null);assert.equal(roster.skill('M01').id,'shield');assert.equal(styles.home,'home-day');assert.equal(styles.victory('M01'),'victory-classic');
});
