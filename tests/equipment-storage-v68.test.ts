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
 return{storage,wallet:new Workshop(storage)};
}

test('two opened equipment viewers preserve different students’ most recently saved skills',()=>{
 const {storage,wallet}=setup(),one=new FixedRoster(storage,wallet),two=new FixedRoster(storage,wallet);
 assert.equal(one.equip('M01','laser'),true);
 assert.equal(two.equip('F01','shield'),true);
 const saved=new FixedRoster(storage,wallet);
 assert.equal(saved.skill('M01').id,'laser');
 assert.equal(saved.skill('F01').id,'shield');
});

test('selecting a student and changing equipment preserve each other across opened viewers',()=>{
 const {storage,wallet}=setup(),one=new FixedRoster(storage,wallet),two=new FixedRoster(storage,wallet);
 assert.equal(one.equip('U10','laser'),true);
 assert.equal(two.select('U01'),true);
 assert.equal(one.equip('F01','shield'),true);
 const saved=new FixedRoster(storage,wallet);
 assert.equal(saved.selectedId,'U01');
 assert.equal(saved.skill('U10').id,'laser');
 assert.equal(saved.skill('F01').id,'shield');
});

test('different students’ celebration choices survive writes from an older style viewer',()=>{
 const {storage,wallet}=setup(),one=new CampusStyles(storage,wallet),two=new CampusStyles(storage,wallet);
 assert.equal(one.equip('victory-hug','U01'),true);
 assert.equal(two.equip('victory-peace','U10'),true);
 const saved=new CampusStyles(storage,wallet);
 assert.equal(saved.victory('U01'),'victory-hug');
 assert.equal(saved.victory('U10'),'victory-peace');
});

test('equipping a report does not reset another viewer’s latest homepage scene',()=>{
 const {storage,wallet}=setup(),one=new CampusStyles(storage,wallet),two=new CampusStyles(storage,wallet);
 assert.equal(one.equip('home-rain','M01'),true);
 assert.equal(two.equip('report-ticket','F01'),true);
 const saved=new CampusStyles(storage,wallet);
 assert.equal(saved.home,'home-rain');
 assert.equal(saved.report,'report-ticket');
});

test('a write failure keeps later equipment changes in tab memory without reloading an older snapshot',()=>{
 const {storage,wallet}=setup();
 new FixedRoster(storage,wallet).select('M01');
 new CampusStyles(storage,wallet).equip('home-day','M01');
 const full={getItem:(key:string)=>storage.getItem(key),setItem(){throw Error('quota')}};
 const roster=new FixedRoster(full,wallet),styles=new CampusStyles(full,wallet);
 assert.equal(roster.select('U10'),true);
 assert.equal(roster.equip('M01','laser'),true);
 assert.equal(roster.equip('F01','shield'),true);
 roster.reload();
 assert.equal(roster.selectedId,'U10');
 assert.equal(roster.skill('M01').id,'laser');
 assert.equal(roster.skill('F01').id,'shield');
 assert.equal(styles.equip('home-rain','M01'),true);
 assert.equal(styles.equip('victory-hug','U01'),true);
 assert.equal(styles.equip('report-ticket','F01'),true);
 styles.reload();
 assert.equal(styles.home,'home-rain');
 assert.equal(styles.victory('U01'),'victory-hug');
 assert.equal(styles.report,'report-ticket');
});
