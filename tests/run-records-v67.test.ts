import test from 'node:test';
import assert from 'node:assert/strict';
import {RunRecords,parseRunRecord,bestRunRecord,type RunRecordInput,type RunRecordsBackend} from '../src/game/run-records-v67.ts';
import {createLocalRunRecordsBackend} from '../src/game/run-records-storage-v67.ts';
import {CHAPTERS,type ProgressStorage} from '../src/game/device-progress.ts';
import {gradeChapter} from '../src/game/chapter-grades.ts';
import type {StudentId} from '../src/game/config.ts';

class Storage implements ProgressStorage{
 values=new Map<string,string>();
 getItem(key:string){return this.values.get(key)??null;}
 setItem(key:string,value:string){this.values.set(key,value);}
}
class SharedBackend implements RunRecordsBackend{
 readonly kind='indexeddb' as const;
 records=new Map<string,unknown>();failRead=false;failWrite=false;
 async load(){if(this.failRead)throw Error('unavailable');return structuredClone([...this.records.values()]);}
 async putIfAbsent(record:{id:string}){if(this.failWrite)throw Error('quota');if(this.records.has(record.id))return false;this.records.set(record.id,structuredClone(record));return true;}
}
const allStudents:StudentId[]=['M01','F01','M02','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'];
function run(id='run-one',studentId:StudentId='M01',extra:Partial<RunRecordInput>={}):RunRecordInput{
 const chapterGrades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,gradeChapter(chapter,{energy:100,stamina:100,remaining:100,survivalSeconds:35,correctChoices:5,questions:5,helpGiven:2})]));
 return{version:1,id,studentId,routeId:'admiralty',completedAt:1_800_000_000_000,gameVersion:'6.7',bossSeconds:35,
  report:{chapterGrades,earnedTitles:['first-day'],coinsEarned:230,totalTime:322.45,deaths:0,trainRemaining:12.3,checkinRemaining:36.5,energy:100,satiety:83.2,timesPicked:0,helpGiven:2},
  overall:{stars:5,score:100,titleId:'hku-legend'},kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-ticket',heroKey:`v49-${studentId}-peace`,...extra};
}

test('new cards retain a validated exact loadout while legacy cards remain loadout-free',async()=>{
 const old=run('legacy');assert.equal(parseRunRecord(old)!.loadout,undefined);assert.equal(Object.hasOwn(parseRunRecord(old)!,'loadout'),false);
 const storage=new Storage(),records=new RunRecords(storage,{indexedDB:null});await records.ready;
 const input=run('kit-card','U08',{loadout:{skill:'cannon',victory:'victory-peace',report:'report-ticket'}});
 assert.equal(await records.append(input),true);input.loadout!.skill='ant';
 const snapshot=records.get('kit-card')!;assert.deepEqual(snapshot.loadout,{skill:'cannon',victory:'victory-peace',report:'report-ticket'});snapshot.loadout!.victory='victory-hug';
 const reloaded=new RunRecords(storage,{indexedDB:null});await reloaded.ready;assert.equal(reloaded.get('kit-card')!.loadout!.victory,'victory-peace');
 for(const loadout of [null,{}, {skill:'unknown',victory:'victory-peace',report:'report-ticket'},{skill:'cannon',victory:'home-night',report:'report-ticket'},{skill:'cannon',victory:'victory-confetti',report:'report-ticket'},{skill:'cannon',victory:'victory-peace',report:'loading-day'}])assert.equal(parseRunRecord({...run('invalid-kit'),loadout}),null);
});

test('all fourteen students keep separate immutable full cards after reload, without clipping history to one best run',async()=>{
 const storage=new Storage(),records=new RunRecords(storage,{indexedDB:null});await records.ready;
 for(const [index,studentId]of allStudents.entries()){
  const first=run(`first-${studentId}`,studentId,{completedAt:index+1});assert.equal(await records.append(first),true);
  const later=run(`later-${studentId}`,studentId,{completedAt:100+index,overall:{stars:4,score:88,titleId:'campus-pro'},theme:'report-student'});assert.equal(await records.append(later),true);
 }
 const reloaded=new RunRecords(storage,{indexedDB:null});await reloaded.ready;assert.equal(reloaded.persistent,true);assert.equal(reloaded.storageKind,'local');assert.equal(reloaded.list().length,28);
 for(const studentId of allStudents){assert.deepEqual(reloaded.list(studentId).map(record=>record.id),[`later-${studentId}`,`first-${studentId}`]);const best=reloaded.best(studentId)!;assert.equal(best.id,`first-${studentId}`);assert.equal(best.theme,'report-ticket');assert.equal(best.heroKey,`v49-${studentId}-peace`);assert.equal(best.report.totalTime,322.45);assert.equal(best.report.satiety,83.2);assert.equal(best.report.chapterGrades.boss!.parts.length,4);}
});

test('final assisted clears are discounted, skips excluded and accidental help flags recover from final modes',async()=>{
 const records=new RunRecords(null);await records.ready;
 const standard=run('standard','M01',{overall:{stars:3,score:62,titleId:'determined-student'}});await records.append(standard);
 await records.append(run('assisted','M01',{kind:'assisted',assistedChapters:['alarm'],rescueModes:{...standard.rescueModes,alarm:'assisted'}}));
 const skipped=run('skipped','M01',{kind:'story',skippedChapters:['boss'],rescueModes:{...standard.rescueModes,boss:'story'}});delete skipped.report.chapterGrades.boss;await records.append(skipped);
 await records.append(run('rewound-help','M01',{kind:'standard',assistedChapters:['metro']}));
 await records.append(run('rewound-skip','M01',{kind:'standard',skippedChapters:['runner']}));
 assert.equal(records.list('M01').length,5);assert.equal(records.best('M01')!.id,'rewound-help');
 assert.equal(records.get('assisted')!.eligible,true);assert.equal(records.get('assisted')!.report.chapterGrades.alarm!.score,60);assert.equal(records.get('skipped')!.eligible,false);
 for(const id of ['rewound-help','rewound-skip']){assert.equal(records.get(id)!.eligible,true,id);assert.equal(records.get(id)!.kind,'standard');assert.deepEqual(records.get(id)!.assistedChapters,[]);assert.deepEqual(records.get(id)!.skippedChapters,[]);}
 const oldKind=run('old-kind','M02',{kind:'assisted',assistedChapters:['runner']});assert.equal(parseRunRecord(oldKind)!.eligible,true);assert.equal(parseRunRecord(oldKind)!.kind,'standard');
 const uncertain=run('missing-clear','M02',{kind:'assisted',assistedChapters:['runner']});delete uncertain.rescueModes.boss;assert.equal(parseRunRecord(uncertain)!.eligible,false);assert.equal(parseRunRecord(uncertain)!.kind,'assisted');
 const allSkipped=run('all-skipped','F01',{kind:'story',skippedChapters:[...CHAPTERS],rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'story'])),overall:{stars:0,score:0,titleId:'determined-student'}});allSkipped.report.chapterGrades={};assert.equal(await records.append(allSkipped),true);assert.equal(records.get('all-skipped')!.overall.score,0);assert.equal(records.best('F01'),null);
});

test('best result keeps one actual stars/score pair, retains its saved rubric, and breaks equal totals by original date',async()=>{
 const records=new RunRecords(null);await records.ready;
 await records.append(run('five-stars','M01',{overall:{stars:5,score:80,titleId:'campus-pro'},completedAt:20}));
 await records.append(run('more-points','M01',{overall:{stars:4,score:99,titleId:'campus-pro'},completedAt:30}));
 assert.equal(records.best('M01')!.id,'five-stars');assert.equal(records.best('M01')!.overall.score,80);
 await records.append(run('five-better','M01',{overall:{stars:5,score:81,titleId:'campus-pro'},completedAt:40}));
 await records.append(run('five-equal','M01',{overall:{stars:5,score:81,titleId:'campus-pro'},completedAt:50}));
 assert.equal(records.best('M01')!.id,'five-better');assert.equal(bestRunRecord(records.list(),'M01')!.id,'five-better');
 const source=run('old-rules','F02',{bossSeconds:45,gameVersion:'6.2',overall:{stars:3.4,score:74,titleId:'morning-survivor'}});await records.append(source);
 assert.equal(records.get('old-rules')!.overall.stars,3.4);assert.equal(records.get('old-rules')!.bossSeconds,45,'later rules never regrade the saved card');
});

test('saving the same run again never overwrites its original card, even through a stale second tab',async()=>{
 const backend=new SharedBackend(),a=new RunRecords(null,{backend}),b=new RunRecords(null,{backend});await Promise.all([a.ready,b.ready]);
 const original=run();assert.equal(await a.append(original),true);
 assert.equal(await a.append({...original,overall:{stars:1,score:1,titleId:'needs-a-nap'}}),false);
 assert.equal(await b.append({...original,studentId:'F01',heroKey:'v49-F01-hug'}),false);
 assert.equal(b.get(original.id)!.studentId,'M01');assert.equal(b.get(original.id)!.overall.score,100);
 await b.append(run('another','F01'));await a.refresh();assert.equal(a.list().length,2);assert.equal(a.best('F01')!.id,'another');
 assert.equal(await a.append({...original,id:'another'}),false);
});

test('all public snapshots and append input are detached from the persistent record',async()=>{
 const records=new RunRecords(null),source=run();await records.ready;await records.append(source);
 source.report.chapterGrades.alarm!.parts[0].points=0;source.overall.score=1;source.assistedChapters.push('boss');
 for(const snapshot of [records.get('run-one')!,records.list()[0],records.best('M01')!]){snapshot.report.earnedTitles.length=0;snapshot.report.chapterGrades.boss!.parts.length=0;snapshot.overall.score=0;snapshot.rescueModes.boss='story';}
 const kept=records.get('run-one')!;assert.equal(kept.overall.score,100);assert.equal(kept.report.chapterGrades.alarm!.parts[0].points,55);assert.equal(kept.report.chapterGrades.boss!.parts.length,4);assert.deepEqual(kept.report.earnedTitles,['first-day']);assert.equal(kept.eligible,true);
});

test('malformed cards cannot create a best, and an incomplete standard snapshot stays unqualified',async()=>{
 const records=new RunRecords(null);await records.ready;const base=run();
 const malformed:unknown[]=[null,[],{...base,version:2},{...base,studentId:'__proto__'},{...base,routeId:'elsewhere'},{...base,completedAt:NaN},{...base,overall:{...base.overall,score:101}},{...base,overall:{...base.overall,stars:Infinity}},{...base,heroKey:'https://bad.example/image.png'},{...base,heroKey:'v49-U10-hug'},{...base,assistedChapters:['unknown']},{...base,skippedChapters:['unknown']},{...base,rescueModes:{...base.rescueModes,unknown:'assisted'}},{...base,report:{...base.report,coinsEarned:-1}},{...base,report:{...base.report,chapterGrades:{alarm:{chapter:'alarm',stars:5,score:100,parts:[{id:'x',en:'X',zh:'X',points:120,max:100}]}}}}];
 for(const raw of malformed){assert.equal(parseRunRecord(raw),null);assert.equal(await records.append(raw),false);}
 const incomplete=run('incomplete');delete incomplete.report.chapterGrades.boss;assert.equal(await records.append(incomplete),true);assert.equal(records.get('incomplete')!.eligible,false);assert.equal(records.best('M01'),null);
 const falseFlag={...run('lie'),kind:'assisted',rescueModes:{...base.rescueModes,alarm:'assisted'},eligible:true};assert.equal(parseRunRecord(falseFlag)!.eligible,true);assert.equal(parseRunRecord(falseFlag)!.report.chapterGrades.alarm!.stars,3);
});

test('storage outages retain every card honestly in local or tab memory instead of crashing or dropping the newest run',async()=>{
 const storage=new Storage(),backend=new SharedBackend(),previous=run('previous');backend.records.set(previous.id,previous);
 const records=new RunRecords(storage,{backend});await records.ready;backend.failWrite=true;
 assert.equal(await records.append(run('after-error')),true);assert.equal(records.lastError,'write-failed');assert.equal(records.storageKind,'local');assert.equal(records.persistent,true);assert.equal(records.list().length,2);
 const localReload=new RunRecords(storage,{indexedDB:null});await localReload.ready;assert.equal(localReload.list().length,2);
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}},memory=new RunRecords(blocked,{indexedDB:null});await memory.ready;assert.equal(memory.persistent,false);assert.equal(memory.storageKind,'memory');assert.equal(await memory.append(run('blocked-card')),true);assert.equal(memory.list().length,1);
 const full={getItem(){return null;},setItem(){throw Error('quota');}},quota=new RunRecords(full,{indexedDB:null});await quota.ready;assert.equal(await quota.append(run('quota-card')),true);assert.equal(quota.persistent,false);assert.equal(quota.get('quota-card')!.id,'quota-card');assert.equal(await quota.append(run('quota-next')),true);assert.equal(quota.list().length,2);
});

test('fallback cards migrate back into a recovered IndexedDB backend without losing primary or secondary runs',async()=>{
 const storage=new Storage(),local=createLocalRunRecordsBackend(storage);const cached=run('while-offline');await local.putIfAbsent(cached);
 const backend=new SharedBackend(),primary=run('primary','F02');backend.records.set(primary.id,primary);
 const recovered=new RunRecords(storage,{backend});await recovered.ready;assert.equal(recovered.storageKind,'indexeddb');assert.equal(recovered.persistent,true);assert.equal(recovered.list().length,2);assert.ok(backend.records.has(cached.id));
 const reload=new RunRecords(null,{backend});await reload.ready;assert.equal(reload.list().length,2);
});

test('the complete per-character archive has no arbitrary one-hundred-card retention cap',async()=>{
 const backend=new SharedBackend(),records=new RunRecords(null,{backend});await records.ready;
 for(let n=0;n<257;n++)await records.append(run(`long-history-${n}`,'U10',{completedAt:n}));
 const reload=new RunRecords(null,{backend});await reload.ready;assert.equal(reload.list('U10').length,257);assert.equal(reload.get('long-history-0')!.id,'long-history-0');assert.equal(reload.list('U10')[0].id,'long-history-256');
});
