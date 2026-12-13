import test from 'node:test';
import assert from 'node:assert/strict';
import {PAUSE_RESTART_COPY,pauseRestartTarget,restartPausedChapter,type PauseRestartState} from '../src/pause-restart-v74.ts';
import {CHAPTERS,RunJourney,type ChapterId} from '../src/game/device-progress.ts';
import {RunnerV2} from '../src/game/runner-v2.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {RescueLedger,chapterRescueAllowed} from '../src/game/rescue.ts';

const playing=(phase:string):PauseRestartState=>({phase,paused:true});

test('pause restart targets exactly the five live chapters and never guesses a chapter from transition screens',()=>{
 for(const chapter of CHAPTERS)assert.equal(pauseRestartTarget(playing(chapter)),chapter);
 for(const phase of ['tutorial','boss-tutorial','gate','train','sleep','menu','result','unknown'])assert.equal(pauseRestartTarget(playing(phase)),null);
 assert.deepEqual(PAUSE_RESTART_COPY,{en:'Restart this chapter',zh:'重来本关'});
});

test('unpaused, ended, archived, portrait, transitioning and rehearsal states reject the action before invoking any restart',()=>{
 for(const chapter of CHAPTERS){
  const forbidden=[{...playing(chapter),paused:false},...(['ended','archived','portrait','transitioning','rehearsal'] as const).map(flag=>({...playing(chapter),[flag]:true}))];
  for(const state of forbidden){let calls=0;assert.equal(restartPausedChapter(state,{startSection:()=>calls++,startBoss:()=>calls++}),null);assert.equal(calls,0)}
 }
});

test('restart dispatches exactly once to the current big chapter, including Boss whose previous section may differ',()=>{
 for(const chapter of CHAPTERS){const calls:ChapterId[]=[];assert.equal(restartPausedChapter(playing(chapter),{startSection:c=>calls.push(c),startBoss:()=>calls.push('boss')}),chapter);assert.deepEqual(calls,[chapter])}
});

test('a runner event restart rebuilds the whole runner while preserving the journey, prior grades, rewards, counters and rescue history',()=>{
 let runner=new RunnerV2(7025);runner.floor=3;runner.distance=1234;runner.mode='encounter';runner.remaining=22;runner.wrongAnswers=4;
 const journey=new RunJourney();journey.complete('alarm');journey.complete('metro');
 const rescue=new RescueLedger();rescue.choose('runner',true,2);rescue.choose('runner',false,0);rescue.skip('alarm',3);
 const prior={runId:'same-day',grades:{alarm:{score:90},metro:{score:88}},coinsEarned:120,wallet:500,charge:2,deaths:3,retries:4,chapterDeaths:{alarm:1,metro:0,runner:2,classroom:0,boss:0}};
 const snapshot=structuredClone(prior),old=runner;
 restartPausedChapter(playing('runner'),{startSection:chapter=>{assert.equal(chapter,'runner');runner=new RunnerV2(7025)},startBoss:()=>assert.fail('runner cannot restart Boss')});
 assert.notEqual(runner,old);assert.equal(runner.floor,0);assert.equal(runner.distance,0);assert.equal(runner.mode,'run');assert.equal(runner.wrongAnswers,0);assert.equal(runner.encounter,null);
 assert.deepEqual(prior,snapshot);assert.equal(rescue.assistedChapters.has('runner'),false);assert.equal(rescue.skippedChapters.has('alarm'),true);
 journey.complete('runner');journey.complete('classroom');journey.complete('boss');assert.equal(journey.canArchive,true,'earlier clears were retained');
});

test('Boss restart retains selected difficulty/equipment and resets Ant delay, while Hell still cannot acquire assistance',()=>{
 let boss=new AssignmentBoss('M01',7025,true,'ant','hell');boss.elapsed=25;boss.tick(.001);assert.equal(boss.avatarScale,.14);assert.equal(boss.skillUsed,true);
 const rescue=new RescueLedger();rescue.choose('boss',true,2);rescue.choose('boss',false,0,false);
 restartPausedChapter(playing('boss'),{startSection:()=>assert.fail('Boss must use its own start path'),startBoss:()=>{boss=new AssignmentBoss('M01',7025,true,'ant','hell');boss.assisted=chapterRescueAllowed('boss',boss.difficulty)&&rescue.assisted.has('boss')}});
 assert.equal(boss.difficulty,'hell');assert.equal(boss.duration,45);assert.equal(boss.skill,'ant');assert.equal(boss.elapsed,0);assert.equal(boss.avatarScale,1);assert.equal(boss.skillAt,null);assert.deepEqual(boss.skillActivations,[]);assert.equal(boss.skillUses,0);assert.equal(boss.skillCooldown,0);assert.equal(boss.assisted,false);assert.equal(rescue.assistedChapters.has('boss'),false);
});

test('restarting an unfinished practice chapter preserves its mode and chapter instead of creating a new day',()=>{
 for(const chapter of CHAPTERS){const journey=new RunJourney();journey.startPractice(chapter);const runId='same-practice-attempt';let restarted:ChapterId|null=null;
  restartPausedChapter(playing(chapter),{startSection:c=>{restarted=c},startBoss:()=>{restarted='boss'}});
  assert.equal(restarted,chapter);assert.equal(journey.mode,'practice');assert.equal(journey.practiceChapter,chapter);assert.equal(journey.canArchive,false);assert.equal(runId,'same-practice-attempt');
 }
});

test('live NPC/professor dialogue remains restartable, while completed outcome dialogue stays guarded',()=>{
 for(const chapter of CHAPTERS){const dialogue={...playing(chapter),story:true};assert.equal(pauseRestartTarget(dialogue),chapter);assert.equal(pauseRestartTarget({...dialogue,ended:true}),null)}
});
