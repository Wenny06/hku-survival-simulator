import test from 'node:test';
import assert from 'node:assert/strict';
import {DeviceProgress,DEVICE_PROGRESS_KEY,CHAPTERS,completedJourneyCount,type ProgressStorage,type CompletionHistoryEntry} from '../src/game/device-progress.ts';
import {recoverRecordedProgress} from '../src/game/progress-recovery-v95.ts';
import {recordFixture} from '../src/game/records-fixture-v67.ts';
import {bestRunRecord,parseRunRecord,type RunRecordInput} from '../src/game/run-records-v67.ts';
import {bestLeaderboardSubmission} from '../src/game/leaderboard-v82.ts';
import type {StudentId} from '../src/game/config.ts';
import {gradeRun} from '../src/game/chapter-grades.ts';

class Storage implements ProgressStorage{
 data=new Map<string,string>();writes=0;
 getItem(key:string){return this.data.get(key)??null;}
 setItem(key:string,value:string){this.data.set(key,value);this.writes++;}
}
const card=(index:number,kind:'standard'|'assisted'|'story'='standard',student:StudentId='M01'):RunRecordInput=>recordFixture(student,index,kind);
const completion=(record:RunRecordInput)=>({characterId:record.studentId,routeId:record.routeId,titleId:record.overall.titleId,stars:record.overall.stars,score:record.overall.score,chapters:record.report.chapterGrades});
function skippedCard(index:number,student:StudentId,skipped:readonly typeof CHAPTERS[number][]):RunRecordInput{
 const record=card(index,'standard',student);record.kind='story';record.skippedChapters=[...skipped];
 for(const chapter of CHAPTERS)if(skipped.includes(chapter)){record.rescueModes[chapter]='story';delete record.report.chapterGrades[chapter];}
 record.overall=gradeRun(record.report.chapterGrades,record.report.deaths);return record;
}


test('a lower-scoring second campus still unlocks the explorer in the normal completion path',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),best=card(1),lower=card(0);
 progress.recordCompletion(completion(best));progress.recordCompletion(completion(lower));
 const saved=new DeviceProgress(storage).getStudent('M01')!;
 assert.equal(saved.completedRuns,2);assert.equal(saved.bestScore,best.overall.score);
 assert.deepEqual(saved.completedRoutes,['hku','admiralty']);
 assert.ok(saved.achievements.includes('both-campuses'));assert.ok(saved.titles.includes('both-campuses'));
});

test('all durable full cards repair missing campus history rather than recovering only the best',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),best=card(1),lower=card(0);
 progress.restoreBest(completion(best));assert.deepEqual(progress.getStudent('M01')!.completedRoutes,[]);
 assert.equal(recoverRecordedProgress(progress,[best,lower]),true);
 const saved=progress.getStudent('M01')!,writes=storage.writes;
 assert.equal(saved.completedRuns,2);assert.equal(saved.bestStars,best.overall.stars);assert.equal(saved.bestScore,best.overall.score);
 assert.deepEqual(saved.completedRoutes,['admiralty','hku']);assert.ok(saved.achievements.includes('both-campuses'));
 assert.equal(recoverRecordedProgress(progress,[lower,best,best]),false);assert.equal(storage.writes,writes);
 assert.ok(new DeviceProgress(storage).getStudent('M01')!.achievements.includes('both-campuses'));
});

test('repair is additive for legacy counts, existing titles and lifetime counters',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),best=card(1),lower=card(0);
 for(let n=0;n<6;n++)progress.recordCompletion(completion(best));
 progress.recordAttempt('M01',{waterUses:23,helped:6});const before=progress.getStudent('M01')!;
 const source=JSON.stringify([lower,best]);assert.equal(recoverRecordedProgress(progress,[lower,best]),true);
 const saved=progress.getStudent('M01')!;assert.equal(saved.completedRuns,6);
 assert.deepEqual(saved.lifetime,before.lifetime);assert.equal(saved.bestScore,before.bestScore);
 for(const title of before.titles)assert.ok(saved.titles.includes(title));assert.ok(saved.titles.includes('both-campuses'));
 assert.equal(JSON.stringify([lower,best]),source);assert.equal(recoverRecordedProgress(progress,[lower,best]),false);
});

test('a full assisted second campus keeps exploration separate while its discounted score may rank',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),standard=card(0),assisted=card(1,'assisted');
 progress.recordCompletion(completion(standard));const before=progress.getStudent('M01')!;
 progress.recordExperience('M01','hku','assisted');const saved=new DeviceProgress(storage).getStudent('M01')!;
 assert.deepEqual(saved.completedRoutes,['admiralty']);assert.deepEqual(saved.exploredRoutes,['admiralty','hku']);
 assert.ok(saved.achievements.includes('both-campuses'));assert.equal(saved.completedRuns,1);assert.equal(saved.assistedRuns,1);
 assert.equal(saved.bestScore,before.bestScore);assert.equal(saved.bestStars,before.bestStars);assert.deepEqual(saved.lifetime,before.lifetime);
 assert.equal(parseRunRecord(assisted)!.eligible,true);assert.equal(bestRunRecord([standard,assisted])!.id,assisted.id);
 assert.equal(bestLeaderboardSubmission([standard,assisted])!.runId,assisted.id);
});

test('historical full assisted cards recover exploration and a discounted best without inventing standard clears',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),first=card(0,'assisted'),second=card(1,'assisted');
 assert.equal(recoverRecordedProgress(progress,[first,second]),true);const saved=progress.getStudent('M01')!;
 assert.ok(saved.achievements.includes('both-campuses'));assert.equal(saved.completedRuns,0);assert.equal(saved.assistedRuns,2);
 assert.deepEqual(saved.completedRoutes,[]);assert.deepEqual(saved.exploredRoutes,['admiralty','hku']);assert.equal(saved.bestStars,4.6);assert.equal(saved.bestScore,92);
 assert.equal(bestLeaderboardSubmission([first,second])!.runId,first.id);assert.equal(recoverRecordedProgress(progress,[first,second]),false);
});

test('skips and incomplete or malformed records never invent a second completed campus',()=>{
 const progress=new DeviceProgress(null),first=card(0),story=card(1,'story'),incomplete=card(3,'assisted');
 delete incomplete.report.chapterGrades.boss;
 const missingModes=card(5,'assisted');delete missingModes.rescueModes.metro;
 recoverRecordedProgress(progress,[first,story,incomplete,missingModes,{...card(7),routeId:'elsewhere'}]);
 const saved=progress.getStudent('M01')!;assert.deepEqual(saved.exploredRoutes,['admiralty']);assert.equal(saved.completedRuns,1);
 assert.equal(saved.assistedRuns,0);assert.equal(saved.achievements.includes('both-campuses'),false);
 progress.recordExperience('M01','hku','story');assert.equal(progress.getStudent('M01')!.achievements.includes('both-campuses'),false);
});

test('old accidental aid flags are judged by the actual final chapter clear modes',()=>{
 const progress=new DeviceProgress(null),first=card(0),second=card(1);
 second.kind='assisted';second.assistedChapters=['alarm'];
 assert.equal(parseRunRecord(second)!.eligible,true);recoverRecordedProgress(progress,[first,second]);
 const saved=progress.getStudent('M01')!;assert.equal(saved.completedRuns,2);assert.equal(saved.assistedRuns,0);assert.ok(saved.achievements.includes('both-campuses'));
});

test('fourteen characters and separate browsers never borrow each others campus clears',()=>{
 const ids:StudentId[]=['M01','M02','F01','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'];
 const storage=new Storage(),progress=new DeviceProgress(storage);
 recoverRecordedProgress(progress,ids.flatMap((id,index)=>index%2?[card(0,'standard',id)]:[card(0,'standard',id),card(1,'standard',id)]));
 const reloaded=new DeviceProgress(storage);
 for(const [index,id] of ids.entries())assert.equal(reloaded.getStudent(id)!.achievements.includes('both-campuses'),index%2===0,id);
 assert.equal(new DeviceProgress(new Storage()).getStudent('M01'),null);
 const snapshot=reloaded.getStudent('M01')!;snapshot.exploredRoutes!.length=0;assert.equal(reloaded.getStudent('M01')!.exploredRoutes!.length,2);
});

test('legacy known assisted last campus is recovered without fabricating skipped or selected campuses',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage);progress.recordCompletion(completion(card(0)));progress.recordExperience('M01','hku','assisted');
 const raw=JSON.parse(storage.getItem(DEVICE_PROGRESS_KEY)!);delete raw.students.M01.exploredRoutes;raw.students.M01.titles=raw.students.M01.titles.filter((title:string)=>title!=='both-campuses');
 storage.setItem(DEVICE_PROGRESS_KEY,JSON.stringify(raw));const restored=new DeviceProgress(storage).getStudent('M01')!;
 assert.ok(restored.achievements.includes('both-campuses'));assert.deepEqual(restored.completedRoutes,['admiralty']);
 raw.students.M01.latestTitleId='campus-story';raw.students.M01.storyRuns=1;storage.setItem(DEVICE_PROGRESS_KEY,JSON.stringify(raw));
 assert.equal(new DeviceProgress(storage).getStudent('M01')!.achievements.includes('both-campuses'),false);
 assert.equal(CHAPTERS.length,5);
});

test('complete journeys with a skipped Boss or all skipped chapters recover every student without a ranked best',()=>{
 const ids:StudentId[]=['M01','M02','F01','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'];
 const storage=new Storage(),progress=new DeviceProgress(storage),records=ids.map((id,index)=>skippedCard(index,id,index%2?CHAPTERS:['boss']));
 const before=JSON.stringify(records);assert.equal(recoverRecordedProgress(progress,records),true);
 const writes=storage.writes;
 for(const id of ids){
  const record=progress.getStudent(id)!;assert.equal(progress.canPractice(id),true,id);assert.equal(completedJourneyCount(record),1,id);
  assert.equal(record.storyRuns,1);assert.equal(record.completedRuns,0);assert.equal(record.assistedRuns,0);assert.equal(record.latestTitleId,'campus-story');
  assert.equal(record.bestStars,0);assert.equal(record.bestScore,0);assert.deepEqual(record.bestChapters,{});assert.deepEqual(record.completedRoutes,[]);assert.deepEqual(record.exploredRoutes,[]);
  assert.equal(record.achievements.includes('both-campuses'),false);assert.equal(bestRunRecord(records,id),null);
  assert.equal(new DeviceProgress(storage).canPractice(id),true,'refresh preserves the journey unlock');
 }
 assert.equal(bestLeaderboardSubmission(records),null);assert.equal(JSON.stringify(records),before);
 assert.equal(recoverRecordedProgress(progress,[...records,...records].reverse()),false);assert.equal(storage.writes,writes,'repeated boot never recounts the journey');
});

test('a recovered skipped journey preserves previous normal bests, counters and campus rewards',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage),normal=card(0),story=skippedCard(1,'M01',['alarm','boss']);
 progress.recordCompletion(completion(normal));progress.recordAttempt('M01',{waterUses:12,helped:4});progress.recordExperience('M01','hku','story');
 const before=progress.getStudent('M01')!,input=[normal,story];recoverRecordedProgress(progress,input);const after=progress.getStudent('M01')!;
 assert.equal(after.storyRuns,1,'already archived story evidence is not added twice');assert.equal(after.completedRuns,1);assert.equal(completedJourneyCount(after),2);
 assert.equal(after.bestScore,before.bestScore);assert.equal(after.bestStars,before.bestStars);assert.deepEqual(after.bestChapters,before.bestChapters);assert.deepEqual(after.lifetime,before.lifetime);
 assert.deepEqual(after.completedRoutes,['admiralty']);assert.deepEqual(after.exploredRoutes,['admiralty']);assert.equal(after.achievements.includes('both-campuses'),false);
 assert.equal(bestLeaderboardSubmission(input)!.runId,normal.id);assert.equal(bestRunRecord(input)!.id,normal.id);
});

test('unfinished skipped journeys cannot unlock practice before the final chapter is resolved',()=>{
 const progress=new DeviceProgress(null),noBoss=skippedCard(0,'M01',['alarm']),missingMode=skippedCard(1,'F01',['boss']),earlyExit=skippedCard(2,'U01',['alarm','metro']);
 delete noBoss.rescueModes.boss;delete noBoss.report.chapterGrades.boss;delete missingMode.rescueModes.runner;delete earlyExit.report.chapterGrades.classroom;
 assert.equal(recoverRecordedProgress(progress,[noBoss,missingMode,earlyExit]),false);
 for(const id of ['M01','F01','U01'] as const)assert.equal(progress.canPractice(id),false,id);
});

test('completion-history validation accepts only fully evidenced skipped journeys and keeps score restoration separate',()=>{
 const progress=new DeviceProgress(null),record=skippedCard(0,'M01',CHAPTERS);
 const full:CompletionHistoryEntry={...completion(record),id:record.id,completedAt:record.completedAt,mode:'story',skippedChapters:[...CHAPTERS]};
 const invalid:CompletionHistoryEntry[]=[{...full,mode:'standard'},{...full,mode:'assisted'},{...full,skippedChapters:[]},{...full,skippedChapters:['boss']},{...full,skippedChapters:['bogus'] as typeof full.skippedChapters}];
 for(const candidate of invalid)assert.equal(progress.restoreCompletionHistory([candidate]),false);
 assert.equal(progress.restoreCompletionHistory([full]),true);assert.equal(completedJourneyCount(progress.getStudent('M01')),1);assert.equal(progress.restoreBest(full),false);
 assert.equal(progress.getStudent('M01')!.bestScore,0);assert.equal(progress.restoreCompletionHistory([full,full]),false);
 assert.equal(completedJourneyCount(null),0);assert.equal(completedJourneyCount(undefined),0);
});
