import test from 'node:test';
import assert from 'node:assert/strict';
import {CLEARED_LOADOUTS_KEY,ClearedLoadouts,clearedLoadoutId,parseClearedLoadout,parseClearedLoadouts,type ClearedLoadout} from '../src/game/cleared-loadouts-v80.ts';
import type {StudentId} from '../src/game/config.ts';

class Storage{
 values=new Map<string,string>();
 getItem(key:string){return this.values.get(key)??null;}
 setItem(key:string,value:string){this.values.set(key,value);}
}
const students:StudentId[]=['M01','F01','M02','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'];
const kit:ClearedLoadout={skill:'cannon',victory:'victory-peace',report:'report-ticket'};

test('all fourteen students retain separate exact completed combinations after reload',()=>{
 const storage=new Storage(),store=new ClearedLoadouts(storage);
 for(const [index,student]of students.entries()){
  assert.equal(store.list(student).length,0);
  const first=store.record(student,kit,{completedAt:100+index,routeId:'admiralty'})!;
  assert.equal(first.id,clearedLoadoutId(kit));assert.equal(first.source,'clear');
  assert.equal(store.record(student,kit,{completedAt:200+index,routeId:'hku'})!.id,first.id);
  store.record(student,{...kit,skill:'ant'},{completedAt:300+index,routeId:'hku'});
  assert.equal(store.list(student).length,2,'one repeated kit is not duplicated');
 }
 const reloaded=new ClearedLoadouts(storage);assert.equal(reloaded.persistent,true);
 for(const student of students){const entries=reloaded.list(student);assert.deepEqual(entries.map(entry=>entry.skill),['ant','cannon']);assert.equal(entries[1].routeId,'admiralty');assert.equal(reloaded.has(student,entries[0].id),true);}
 store.record('M01',{skill:'laser',victory:'victory-hug',report:'report-student'},{completedAt:900});
 assert.equal(store.list('M01').length,3);assert.equal(store.list('F01').length,2,'a different character does not inherit the newly proven combination');
});

test('owned items and old progress never manufacture a completed kit; legacy import is explicit and upgrades after a real clear',()=>{
 const storage=new Storage();storage.setItem('hku-device-progress-v1',JSON.stringify({version:1,students:{M01:{completedRuns:4}}}));
 storage.setItem('hku-campus-styles-v1',JSON.stringify({version:1,report:'report-student',victories:{M01:'victory-hug'}}));
 const store=new ClearedLoadouts(storage);assert.deepEqual(store.list('M01'),[]);
 const imported=store.record('M01',kit,{source:'legacy-current',completedAt:100})!;assert.equal(imported.source,'legacy-current');
 const proven=store.record('M01',kit,{source:'clear',completedAt:200,routeId:'hku'})!;assert.equal(proven.source,'clear');assert.equal(proven.completedAt,200);assert.equal(proven.routeId,'hku');assert.equal(store.list('M01').length,1);
 store.record('M01',kit,{source:'legacy-current',completedAt:50});assert.equal(store.list('M01')[0].source,'clear');assert.equal(store.list('M01')[0].completedAt,200);
 assert.equal(store.has('M01',clearedLoadoutId({...kit,report:'report-student'})),false,'individual proven items cannot be recombined');
});

test('input and every public snapshot are detached from the persisted combination',()=>{
 const storage=new Storage(),store=new ClearedLoadouts(storage),input={...kit};
 const saved=store.record('M01',input,{completedAt:1})!;input.skill='ant';saved.skill='shield';
 for(const snapshot of [store.get('M01',saved.id)!,store.list('M01')[0]]){snapshot.skill='slow';snapshot.report='report-student';snapshot.completedAt=0;}
 assert.deepEqual(store.get('M01',saved.id),{...kit,id:clearedLoadoutId(kit),source:'clear',completedAt:1});
 assert.equal(new ClearedLoadouts(storage).get('M01',saved.id)!.skill,'cannon');
});

test('malformed characters, items, metadata and forged stable IDs cannot grant a saved configuration',()=>{
 const invalid:unknown[]=[null,[],{}, {...kit,skill:'unknown'},{...kit,skill:'CANNON'},{...kit,victory:'home-night'},{...kit,victory:'victory-confetti'},{...kit,report:'loading-day'},{...kit,report:'https://invalid.example/card'}];
 for(const value of invalid)assert.equal(parseClearedLoadout(value),null);
 const store=new ClearedLoadouts(null);
 for(const id of ['__proto__','unknown','diy-retired-avatar']){assert.equal(store.record(id as StudentId,kit),null);assert.deepEqual(store.list(id as StudentId),[]);}
 for(const options of [{completedAt:-1},{completedAt:NaN},{completedAt:Infinity},{completedAt:1.5},{routeId:'unknown'},{source:'assumed'}])assert.equal(store.record('M01',kit,options as never),null);
 const valid={...kit,id:clearedLoadoutId(kit),source:'clear',completedAt:1};
 const raw={version:1,students:{M01:[valid,{...valid,id:'forged'},{...valid,skill:'unknown'},{...valid,source:'assumed'}],F01:[{...valid,report:'home-rain'}],unknown:[valid]}};
 const parsed=parseClearedLoadouts(JSON.stringify(raw));assert.equal(parsed.students.M01!.length,1);assert.equal(parsed.students.F01,undefined);assert.equal(Object.keys(parsed.students).length,1);
 for(const value of [null,'{broken',JSON.stringify({version:2,students:{M01:[valid]}})])assert.deepEqual(parseClearedLoadouts(value),{version:1,students:{}});
});

test('two stale tabs preserve unrelated saved kits, and storage failure honestly retains this tab’s new kit',()=>{
 const storage=new Storage(),a=new ClearedLoadouts(storage),b=new ClearedLoadouts(storage);
 a.record('M01',kit,{completedAt:1});b.record('F01',{...kit,skill:'ant'},{completedAt:2});a.reload();assert.equal(a.list('M01').length,1);assert.equal(a.list('F01').length,1);
 a.record('M01',{...kit,skill:'shield'},{completedAt:3});b.record('M01',{...kit,skill:'slow'},{completedAt:4});a.reload();assert.deepEqual(a.list('M01').map(entry=>entry.skill),['slow','shield','cannon']);
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}},memory=new ClearedLoadouts(blocked);assert.equal(memory.persistent,false);assert.ok(memory.record('U10',kit,{completedAt:5}));memory.reload();assert.equal(memory.list('U10').length,1);
 const quotaStorage={getItem(){return null;},setItem(){throw Error('quota');}},quota=new ClearedLoadouts(quotaStorage);assert.ok(quota.record('U08',kit,{completedAt:6}));assert.equal(quota.persistent,false);assert.ok(quota.record('U08',{...kit,skill:'ant'},{completedAt:7}));assert.equal(quota.list('U08').length,2);
 assert.ok(storage.getItem(CLEARED_LOADOUTS_KEY));
});
