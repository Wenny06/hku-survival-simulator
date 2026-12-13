import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_CONFIG,ENCOUNTER_GAMES,type EncounterGame} from '../src/game/runner-v2.ts';
import {runnerEncounterCue} from '../src/game/runner-training-cue-v68.ts';
import {needleCanFire} from '../src/game/precision-incidents-v77.ts';
import {TrainingCoach,type TrainingCue} from '../src/game/training.ts';

function incident(game:EncounterGame){
 for(let seed=0;seed<200;seed++){
  const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);
  if(r.encounter?.game===game)return r;
 }
 throw Error('Missing production incident '+game);
}
function input(game:EncounterGame){const r=incident(game);r.tick(.65+RUNNER_CONFIG.eventStoryTime+RUNNER_CONFIG.eventInstructionTime);return r}
function continueCoach(cue:TrainingCue,key:string){const coach=new TrainingCoach();assert.equal(coach.visit(cue,true),true);assert.equal(coach.input('NotAControl',cue),false);assert.equal(coach.waiting,cue.id);assert.equal(coach.input(key,cue),true);assert.equal(coach.waiting,null);assert.equal(coach.visit(cue,true),false,'the same instruction cannot freeze a later round');}

test('all nine production incident games get their own usable training controls',()=>{
 const expected:Record<EncounterGame,{id:string;control:string}>={keys:{id:'keys',control:''},memory:{id:'recall',control:''},rps:{id:'rps',control:'Digit1'},match:{id:'match',control:'Mouse'},balance:{id:'balance',control:'KeyA'},timing:{id:'timing',control:'Space'},pairs:{id:'pairs',control:'Mouse'},dalgona:{id:'dalgona',control:'Mouse'},needle:{id:'needle',control:'Space'}};
 for(const game of ENCOUNTER_GAMES){
  const r=input(game);if(game==='memory')r.tick(RUNNER_CONFIG.memoryPreview);
  const e=r.encounter!,guide=runnerEncounterCue(r)!;
  assert.equal(guide.id,expected[game].id);assert.equal(guide.wait,game!=='timing'&&game!=='needle');
  if(game==='timing'||game==='needle'){const coach=new TrainingCoach();assert.equal(coach.visit(guide,true),false,'the pointer must move before the first Space press');assert.equal(coach.waiting,null);}
  else continueCoach(guide,expected[game].control||e.sequence[0]);
  if(game==='keys'||game==='memory'){assert.equal(r.pressEncounter(e.sequence[0]),true);assert.equal(e.index,1);}
  if(game==='rps'){assert.equal(r.chooseRPS('rock'),true);assert.equal(e.stage,'round-result');}
  if(game==='match'){const [a,b]=r.availableMatchMoves[0];r.selectMatch(a);assert.equal(r.selectMatch(b),true);assert.equal(e.match!.rounds,1);assert.match(guide.en,/adjacent.*three.*three rounds/);assert.match(guide.zh,/相邻.*三轮/);continueCoach(guide,'Enter');}
  if(game==='balance'){assert.equal(r.setBalanceDirection(-1),true);assert.equal(e.balance!.control,-1);assert.match(guide.en,/green/);assert.match(guide.zh,/绿色/);for(const key of ['KeyA','KeyD','ArrowLeft','ArrowRight'])assert.ok(guide.keys.includes(key));}
  if(game==='timing'){while(e.timing!.position<e.timing!.windowStart+.01)r.tick(1/120);assert.equal(r.tapTiming(),true);assert.equal(e.timing!.hits,1);assert.match(guide.en,/yellow/);assert.match(guide.zh,/黄色/);}
  if(game==='pairs'){assert.equal(r.selectPair(0),true);assert.equal(e.pairs!.open.length,1);assert.match(guide.zh,/5对/)}
  if(game==='dalgona'){const point=e.dalgona!.points[0];assert.equal(r.startDalgonaTrace(point.x,point.y),true);assert.match(guide.zh,/按住鼠标左键/)}
  if(game==='needle'){while(!needleCanFire(e.needle!))r.tick(1/120);assert.equal(r.fireNeedle(),true);assert.equal(e.needle!.inserted,false);r.tick(.24);assert.equal(e.needle!.inserted,true);assert.equal(guide.wait,false)}
 }
});

test('read stages preserve the existing quiet cue and memory shows its real two-second preview',()=>{
 for(const game of ENCOUNTER_GAMES){
  const r=incident(game),e=r.encounter!;
  for(const stage of ['alert','story','instructions','outcome'] as const){e.stage=stage;const guide=runnerEncounterCue(r)!;assert.equal(guide.id,'read');assert.deepEqual(guide.keys,[]);assert.equal(guide.wait,false);const coach=new TrainingCoach();assert.equal(coach.visit(guide,true),false);}
 }
 const r=input('memory'),preview=runnerEncounterCue(r)!;
 assert.equal(r.encounter!.stage,'preview');assert.equal(preview.id,'remember');assert.deepEqual(preview.keys,[]);assert.equal(preview.wait,false);assert.match(preview.zh,/2秒/);
 r.tick(RUNNER_CONFIG.memoryPreview);const recall=runnerEncounterCue(r)!;assert.equal(recall.id,'recall');for(const key of r.encounter!.sequence)assert.ok(recall.keys.includes(key));
});

test('keys retain the actual sequence without sharing its mutable array, and non-incidents defer to other cues',()=>{
 const r=input('keys'),guide=runnerEncounterCue(r)!;assert.deepEqual(guide.keys,r.encounter!.sequence);guide.keys[0]='changed';assert.notEqual(r.encounter!.sequence[0],'changed');
 const fresh=new RunnerV2(7025);assert.equal(runnerEncounterCue(fresh),null);fresh.mode='encounter';assert.equal(runnerEncounterCue(fresh),null);r.mode='run';assert.equal(runnerEncounterCue(r),null);
});
