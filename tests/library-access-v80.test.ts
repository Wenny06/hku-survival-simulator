import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {FIXED_CAST,FixedRoster} from '../src/game/fixed-cast.ts';
import {DeviceProgress,CHAPTERS,completedJourneyCount} from '../src/game/device-progress.ts';
import {ClearedLoadouts,clearedLoadoutId} from '../src/game/cleared-loadouts-v80.ts';
import {libraryStudents,syncLibraryClears} from '../src/game/library-access-v80.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {RunRecords,type RunRecordInput} from '../src/game/run-records-v67.ts';
import {gradeChapter} from '../src/game/chapter-grades.ts';
import {recoverRecordedProgress} from '../src/game/progress-recovery-v95.ts';
import {personalTop10,bestLeaderboardSubmission} from '../src/game/leaderboard-v82.ts';
import {renderStudentCard} from '../src/student-cards-v56.ts';
import {Localizer} from '../src/i18n.ts';

class Storage{values=new Map<string,string>();getItem(key:string){return this.values.get(key)??null;}setItem(key:string,value:string){this.values.set(key,value);}}
const ids:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(student=>student.id)];
function setup(){
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:10000,owned:FIXED_CAST.map(student=>'cast-'+student.id),avatars:[],claims:['retained'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),progress=new DeviceProgress(storage),loadouts=new ClearedLoadouts(storage),records=new RunRecords(storage,{indexedDB:null});
 return{storage,wallet,roster,styles,progress,loadouts,records};
}
function complete(progress:DeviceProgress,id:StudentId){return progress.recordCompletion({characterId:id,routeId:'hku',titleId:'first-day',stars:4,score:80});}
function run(id:string,studentId:StudentId,extra:Partial<RunRecordInput>={}):RunRecordInput{
 const chapterGrades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,gradeChapter(chapter,{energy:100,stamina:100,remaining:100,survivalSeconds:35,correctChoices:5,questions:5,helpGiven:2})]));
 return{version:1,id,studentId,routeId:'hku',completedAt:100,gameVersion:'8.0',bossSeconds:35,report:{chapterGrades,earnedTitles:['first-day'],coinsEarned:230,totalTime:300,deaths:0,trainRemaining:12,checkinRemaining:30,energy:100,satiety:90,timesPicked:0,helpGiven:2},overall:{stars:4,score:80,titleId:'campus-pro'},kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-ticket',heroKey:`v49-${studentId}-peace`,loadout:{skill:'cannon',victory:'victory-peace',report:'report-ticket'},...extra};
}

test('only complete-day students appear, including all fourteen normal, assisted and story completions',async()=>{
 const q=setup();await q.records.ready;assert.deepEqual(libraryStudents(q.progress,q.loadouts),[]);
 q.loadouts.record('M01',{skill:'shield',victory:'victory-classic',report:'report-journal'});q.progress.recordAttempt('F01',{deaths:1});assert.deepEqual(libraryStudents(q.progress,q.loadouts),[]);
 for(const [index,id]of ids.entries()){if(index%3===0)complete(q.progress,id);else q.progress.recordExperience(id,'hku',index%3===1?'assisted':'story');}
 syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles);
 const entries=libraryStudents(q.progress,q.loadouts);assert.deepEqual(entries.map(entry=>entry.id),ids);assert.ok(entries.every(entry=>entry.loadouts.length===1));
 entries[0].loadouts[0].skill='ant';assert.equal(q.loadouts.list('M01')[0].skill,'shield','public library snapshots are detached');
});

test('legacy migration captures the current kit once without spending or granting items; later gear changes remain unproven',async()=>{
 const q=setup();await q.records.ready;complete(q.progress,'U08');assert.equal(q.wallet.purchaseFixed('skill-cannon'),'bought');assert.equal(q.roster.equip('U08','cannon'),true);
 q.wallet.purchaseCosmetic('victory-peace');q.wallet.purchaseCosmetic('report-ticket');q.styles.equip('victory-peace','U08');q.styles.equip('report-ticket','U08');
 const before={wallet:q.storage.getItem(WORKSHOP_KEY),progress:JSON.stringify(q.progress.getAll()),records:q.records.list(),styles:q.styles.report};
 syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles);
 assert.deepEqual(q.loadouts.list('U08').map(({skill,victory,report,source})=>({skill,victory,report,source})),[{skill:'cannon',victory:'victory-peace',report:'report-ticket',source:'legacy-current'}]);
 assert.equal(q.storage.getItem(WORKSHOP_KEY),before.wallet);assert.equal(JSON.stringify(q.progress.getAll()),before.progress);assert.deepEqual(q.records.list(),before.records);assert.equal(q.styles.report,before.styles);
 q.wallet.purchaseFixed('skill-ant');q.roster.equip('U08','ant');q.styles.equip('victory-classic','U08');q.styles.equip('report-journal','U08');syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles);
 assert.equal(q.loadouts.list('U08').length,1);assert.equal(q.loadouts.list('U08')[0].skill,'cannon');assert.equal(q.loadouts.has('U08',clearedLoadoutId({skill:'ant',victory:'victory-classic',report:'report-journal'})),false);
});

test('recorded full-clear configurations import by their own student, deduplicate, and take priority over legacy equipment',async()=>{
 const q=setup();await q.records.ready;complete(q.progress,'M01');complete(q.progress,'F01');
 await q.records.append(run('actual-one','M01'));await q.records.append(run('same-kit','M01',{completedAt:200}));await q.records.append(run('another-kit','F01',{loadout:{skill:'ant',victory:'victory-hug',report:'report-student'}}));await q.records.append(run('uncleared','U10'));
 const before=q.storage.getItem(WORKSHOP_KEY);syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles);
 assert.equal(q.loadouts.list('M01').length,1);assert.equal(q.loadouts.list('M01')[0].skill,'cannon');assert.equal(q.loadouts.list('M01')[0].source,'clear');assert.equal(q.loadouts.list('M01')[0].completedAt,100);
 assert.equal(q.loadouts.list('F01')[0].skill,'ant');assert.equal(q.loadouts.list('U10').length,0);assert.equal(q.storage.getItem(WORKSHOP_KEY),before);
 syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles);assert.equal(q.loadouts.list('M01').length,1);assert.equal(q.loadouts.list('F01').length,1);
});

test('legacy import can be disabled; partial snapshots cannot prove a kit, while complete assisted or story snapshots can',async()=>{
 const q=setup();await q.records.ready;for(const id of ['M01','F01','M02','F02'] as StudentId[])complete(q.progress,id);
 const partial=run('partial','M01');delete partial.report.chapterGrades.runner;await q.records.append(partial);
 await q.records.append(run('assisted','F01',{kind:'assisted',assistedChapters:['alarm'],rescueModes:{alarm:'assisted',metro:'standard',runner:'standard',classroom:'standard',boss:'standard'}}));
 const story=run('story','M02',{kind:'story',skippedChapters:['boss'],rescueModes:{alarm:'standard',metro:'standard',runner:'standard',classroom:'standard',boss:'story'}});delete story.report.chapterGrades.boss;await q.records.append(story);
 syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles,false);
 assert.equal(q.loadouts.list('M01').length,0);assert.equal(q.loadouts.list('F02').length,0);assert.equal(q.loadouts.list('F01').length,1);assert.equal(q.loadouts.list('M02').length,1);
});


test('fully skipped archived journeys unlock the library, saved kits and every character passport without any leaderboard entry',async()=>{
 const q=setup();await q.records.ready;
 for(const [index,id]of ids.entries()){
  const story=run('skipped-full-'+id,id,{completedAt:100+index,kind:'story',skippedChapters:[...CHAPTERS],rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'story']))});
  story.report.chapterGrades={};story.report.coinsEarned=0;story.overall={stars:0,score:0,titleId:'campus-story'};
  assert.ok(await q.records.append(story));
 }
 assert.equal(libraryStudents(q.progress,q.loadouts).length,0,'cards alone have not yet been reconciled');
 assert.equal(recoverRecordedProgress(q.progress,q.records.list()),true);
 syncLibraryClears(q.progress,q.loadouts,q.records,q.roster,q.styles,false);
 const reloaded=new DeviceProgress(q.storage),entries=libraryStudents(reloaded,new ClearedLoadouts(q.storage));
 assert.deepEqual(entries.map(entry=>entry.id),ids);
 for(const id of ids){
  const record=reloaded.getStudent(id)!;assert.equal(completedJourneyCount(record),1);assert.equal(record.completedRuns,0);assert.equal(record.storyRuns,1);assert.equal(record.bestStars,0);assert.equal(record.bestScore,0);
  assert.equal(q.records.best(id),null);assert.equal(entries.find(entry=>entry.id===id)!.loadouts[0].skill,'cannon');
  const card=renderStudentCard({id,index:0,selected:false,cleared:reloaded.canPractice(id),loc:new Localizer('zh'),art:()=>'',roster:q.roster});
  assert.ok(card.includes('data-card-passport-id="'+id+'"'));assert.ok(card.includes('双击角色卡，查看通关详情'));
 }
 assert.ok(q.records.list().every(record=>!record.eligible));assert.deepEqual(personalTop10(q.records.list()),[]);assert.equal(bestLeaderboardSubmission(q.records.list()),null);
 assert.equal(recoverRecordedProgress(reloaded,q.records.list()),false,'refresh does not recount the same full journeys');
});
