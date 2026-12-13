import test from 'node:test';
import assert from 'node:assert/strict';
import {FixedRoster,FIXED_CAST} from '../src/game/fixed-cast.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';

class Storage {
 private values=new Map<string,string>();
 getItem(key:string){return this.values.get(key)??null}
 setItem(key:string,value:string){this.values.set(key,value)}
}
function setup(){
 const storage=new Storage();
 storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:1000,owned:[...FIXED_CAST.map(s=>'cast-'+s.id),'skill-laser','skill-shield','victory-hug','victory-peace','report-ticket'],avatars:[],paidSkills:['laser','shield'],claims:[],chapterClaims:[],clearCredits:{}}));
 let blocked=false;
 const flaky={getItem:(key:string)=>storage.getItem(key),setItem:(key:string,value:string)=>{if(blocked)throw Error('temporary quota');storage.setItem(key,value)}};
 return{storage,wallet:new Workshop(storage),flaky,block:()=>{blocked=true},recover:()=>{blocked=false}};
}

test('after a temporary roster write failure, retry merges other students’ latest equipment and then resumes reloading',()=>{
 const q=setup(),one=new FixedRoster(q.flaky,q.wallet),two=new FixedRoster(q.storage,q.wallet);
 q.block();
 assert.equal(one.equip('M01','laser'),true);
 assert.equal(two.equip('F01','shield'),true);
 q.recover();
 assert.equal(one.equip('U10','laser'),true);
 const saved=new FixedRoster(q.storage,q.wallet);
 assert.equal(saved.skill('M01').id,'laser');
 assert.equal(saved.skill('F01').id,'shield');
 assert.equal(saved.skill('U10').id,'laser');
 assert.equal(two.equip('M01','shield'),true);
 one.reload();
 assert.equal(one.skill('M01').id,'shield');
});

test('pending selection survives failed storage while unrelated remote skill changes are retained',()=>{
 const q=setup(),one=new FixedRoster(q.flaky,q.wallet),two=new FixedRoster(q.storage,q.wallet);
 q.block();
 assert.equal(one.select('U10'),true);
 assert.equal(two.equip('F01','shield'),true);
 one.reload();
 assert.equal(one.selectedId,'U10');
 assert.equal(one.skill('F01').id,'shield');
 q.recover();
 assert.equal(one.equip('M01','laser'),true);
 const saved=new FixedRoster(q.storage,q.wallet);
 assert.equal(saved.selectedId,'U10');
 assert.equal(saved.skill('F01').id,'shield');
 assert.equal(two.select('U01'),true);
 one.reload();
 assert.equal(one.selectedId,'U01');
});

test('pending celebration changes merge by student and do not become permanently pinned after recovery',()=>{
 const q=setup(),one=new CampusStyles(q.flaky,q.wallet),two=new CampusStyles(q.storage,q.wallet);
 q.block();
 assert.equal(one.equip('victory-hug','U01'),true);
 assert.equal(two.equip('victory-peace','U10'),true);
 one.reload();
 assert.equal(one.victory('U01'),'victory-hug');
 assert.equal(one.victory('U10'),'victory-peace');
 q.recover();
 assert.equal(one.equip('report-ticket','M01'),true);
 const saved=new CampusStyles(q.storage,q.wallet);
 assert.equal(saved.victory('U01'),'victory-hug');
 assert.equal(saved.victory('U10'),'victory-peace');
 assert.equal(two.equip('victory-classic','U01'),true);
 one.reload();
 assert.equal(one.victory('U01'),'victory-classic');
});

test('a pending shared style merges by category through recovery without reverting another scene choice',()=>{
 const q=setup(),one=new CampusStyles(q.flaky,q.wallet),two=new CampusStyles(q.storage,q.wallet);
 q.block();
 assert.equal(one.equip('home-rain','M01'),true);
 assert.equal(two.equip('report-ticket','F01'),true);
 one.reload();
 assert.equal(one.home,'home-rain');
 assert.equal(one.report,'report-ticket');
 q.recover();
 assert.equal(one.equip('victory-peace','U10'),true);
 const saved=new CampusStyles(q.storage,q.wallet);
 assert.equal(saved.home,'home-rain');
 assert.equal(saved.report,'report-ticket');
 assert.equal(two.equip('home-day','M01'),true);
 one.reload();
 assert.equal(one.home,'home-day');
});
