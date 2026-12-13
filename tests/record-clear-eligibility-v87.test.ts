import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,DeviceProgress,type CompletionResult,type ProgressStorage} from '../src/game/device-progress.ts';
import {parseRunRecord,RunRecords,bestRunRecord,type RunRecordInput} from '../src/game/run-records-v67.ts';
import {personalTop10,bestLeaderboardSubmission} from '../src/game/leaderboard-v82.ts';

function record(id:string,extra:Partial<RunRecordInput>={}):RunRecordInput{
 return{version:1,id,studentId:'M01',routeId:'admiralty',completedAt:1_800_000_000_000,gameVersion:'8.6',bossSeconds:35,
  report:{chapterGrades:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,{chapter,stars:4,score:80,parts:[]}])),earnedTitles:[],coinsEarned:100,totalTime:250,deaths:0,trainRemaining:10,checkinRemaining:20,energy:80,satiety:80,timesPicked:0,helpGiven:1},
  overall:{stars:4,score:80,titleId:'campus-pro'},kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-ticket',heroKey:'v49-M01-peace',...extra};
}
class Storage implements ProgressStorage{data=new Map<string,string>();writes=0;getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.writes++;this.data.set(key,value)}}
const completion=(r:ReturnType<typeof parseRunRecord>):CompletionResult=>({characterId:r!.studentId,routeId:r!.routeId,titleId:r!.overall.titleId,stars:r!.overall.stars,score:r!.overall.score,chapters:r!.report.chapterGrades});

test('legacy help toggles and old kind flags are corrected only when all final clears are evidenced',async()=>{
 const source=record('accidental-help',{kind:'assisted',assistedChapters:['alarm','runner']}),before=structuredClone(source),parsed=parseRunRecord(source)!;
 assert.equal(parsed.eligible,true);assert.equal(parsed.kind,'standard');assert.deepEqual(parsed.assistedChapters,[]);assert.deepEqual(source,before);
 const storage=new Storage(),history=new RunRecords(storage,{indexedDB:null});await history.ready;await history.append(source);const reloaded=new RunRecords(storage,{indexedDB:null});await reloaded.ready;
 assert.equal(reloaded.best('M01')!.id,source.id);assert.equal(personalTop10(reloaded.list())[0].recordId,source.id);assert.equal(bestLeaderboardSubmission(reloaded.list())!.runId,source.id);
 const priorSkip=record('replayed-skip',{kind:'story',skippedChapters:['metro']});assert.equal(parseRunRecord(priorSkip)!.eligible,true);
 const missing=record('missing',{kind:'assisted',assistedChapters:['alarm']});delete missing.rescueModes.boss;assert.equal(parseRunRecord(missing)!.eligible,false);
 const missingGrade=record('missing-grade',{kind:'assisted',assistedChapters:['alarm']});delete missingGrade.report.chapterGrades.boss;assert.equal(parseRunRecord(missingGrade)!.eligible,false);
});

test('a chapter actually cleared with aid or skipped still excludes the run regardless of top-level claims',()=>{
 const aided=record('actual-aid');aided.rescueModes.runner='assisted';const parsed=parseRunRecord(aided)!;assert.equal(parsed.kind,'assisted');assert.deepEqual(parsed.assistedChapters,['runner']);assert.equal(parsed.eligible,false);
 const skip=record('actual-skip');skip.rescueModes.boss='story';delete skip.report.chapterGrades.boss;assert.equal(parseRunRecord(skip)!.kind,'story');assert.equal(parseRunRecord(skip)!.eligible,false);
 assert.deepEqual(personalTop10([aided,skip]),[]);assert.equal(bestLeaderboardSubmission([aided,skip]),null);
});

test('canonical historical Hell totals receive the bonus once and inconsistent totals never become eligible',()=>{
 const old=record('hell-old',{bossDifficulty:'hell'}),adjusted=parseRunRecord(old)!;assert.equal(adjusted.overall.stars,4.3);assert.equal(adjusted.overall.score,86);assert.equal(adjusted.report.bossDifficulty,'hell');assert.equal(adjusted.eligible,true);
 assert.deepEqual(parseRunRecord(adjusted),adjusted);assert.equal(personalTop10([old])[0].run.score,86);assert.equal(bestLeaderboardSubmission([old])!.stars,4.3);
 const already=record('hell-new',{bossDifficulty:'hell',overall:{stars:4.3,score:86,titleId:'campus-pro'}});assert.equal(parseRunRecord(already)!.overall.score,86);
 const bad=record('bad-hell',{bossDifficulty:'hell',overall:{stars:5,score:99,titleId:'hku-legend'}});assert.equal(parseRunRecord(bad)!.eligible,false);assert.deepEqual(personalTop10([bad]),[]);
 assert.equal(bestRunRecord([parseRunRecord(record('normal'))!,adjusted])!.id,'hell-old');
});

test('restoring recovered record bests is idempotent and never recounts completions or grants achievements',()=>{
 const storage=new Storage(),progress=new DeviceProgress(storage);progress.recordExperience('M01','admiralty','assisted');const before=progress.getStudent('M01')!,r=parseRunRecord(record('recovered',{kind:'assisted',assistedChapters:['alarm'],bossDifficulty:'hell'}))!;
 assert.equal(progress.restoreBest(completion(r)),true);const restored=progress.getStudent('M01')!,writes=storage.writes;
 assert.equal(restored.completedRuns,before.completedRuns);assert.equal(restored.assistedRuns,before.assistedRuns);assert.deepEqual(restored.lifetime,before.lifetime);assert.deepEqual(restored.titles,before.titles);assert.deepEqual(restored.achievements,before.achievements);assert.equal(restored.latestTitleId,before.latestTitleId);assert.equal(restored.bestStars,4.3);assert.equal(restored.bestScore,86);
 assert.equal(progress.restoreBest(completion(r)),false);assert.equal(storage.writes,writes);const again=new DeviceProgress(storage);assert.equal(again.getStudent('M01')!.bestScore,86);
 again.recordCompletion({...completion(r),stars:3,score:60});assert.equal(again.getStudent('M01')!.bestStars,4.3);assert.equal(again.getStudent('M01')!.bestScore,86);assert.equal(again.getStudent('M01')!.completedRuns,1);
 const fresh=new DeviceProgress(null);assert.equal(fresh.restoreBest(completion(r)),true);assert.equal(fresh.getStudent('M01')!.completedRuns,0);assert.equal(fresh.canPractice('M01'),true);
 const incomplete={...completion(r),chapters:{alarm:{stars:4,score:80}}};assert.equal(fresh.restoreBest(incomplete),false);
});
