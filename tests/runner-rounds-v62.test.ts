import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_CONFIG,MATCH_ROUNDS,TIMING_WINDOW,TIMING_SPEEDS,timingPointerSpeed} from '../src/game/runner-v2.ts';
import {EncounterDemoPlayback,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';
import {incidentHTML} from '../src/runner-view.ts';
import {Localizer} from '../src/i18n.ts';
import '../src/copy-v53-mouse.ts';

function match(seed=7025){const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='match';r.tick(.65+RUNNER_CONFIG.eventStoryTime+RUNNER_CONFIG.eventInstructionTime);return r}
const doubleRow=[0,1,0,2,1,0,1,3,2,1,2,4,3,2,3,0];

test('one deliberate swap earns only one round even when it clears six tiles at once',()=>{
 const r=match(),e=r.encounter!,q=e.match!;assert.equal(MATCH_ROUNDS,3);assert.equal(q.rounds,0);assert.equal(q.target,3);
 for(let round=1;round<=3;round++){
  q.tiles=[...doubleRow];assert.ok(r.selectMatch(1));assert.ok(r.selectMatch(5));
  assert.equal(q.lastCleared.length,6);assert.equal(q.cleared,round*6);assert.equal(q.rounds,round);
  assert.equal(e.stage,round===3?'outcome':'input');
  assert.equal(r.selectMatch(0),false,'feedback/outcome rejects extra selections');
  if(round<3){r.tick(.35);assert.equal(q.rounds,round);assert.equal(q.lastCleared.length,0);assert.ok(r.availableMatchMoves.length);}
 }
 assert.equal(q.rounds,3);assert.equal(e.stage,'outcome');
});

test('three actual board refills require three matching swaps; idle time, invalid swaps and repeated inputs earn no rounds',()=>{
 for(const seed of [1,2,3,4,5,21,88,7025]){
  const r=match(seed),e=r.encounter!,q=e.match!;r.tick(.5);assert.equal(q.rounds,0);
  for(let round=1;round<=3;round++){
   const [a,b]=r.availableMatchMoves[0];r.selectMatch(a);r.selectMatch(b);assert.equal(q.rounds,round);
   assert.equal(e.stage,round===3?'outcome':'input');
   if(round<3){r.tick(.35);assert.ok(r.availableMatchMoves.length);assert.equal(q.rounds,round);}
  }
  assert.equal(e.failures,0);
 }
 const r=match(),q=r.encounter!.match!,legal=r.availableMatchMoves;
 const wrong=Array.from({length:16},(_,i)=>[i,i+1] as const).find(([a,b])=>a%4<3&&!legal.some(m=>m[0]===a&&m[1]===b));assert.ok(wrong);
 const before=[...q.tiles];r.selectMatch(wrong[0]);assert.equal(r.selectMatch(wrong[1]),false);assert.deepEqual(q.tiles,before);assert.equal(q.rounds,0);r.tick(.5);assert.equal(q.rounds,0);
});

test('a nonmatching swap leaves a readable hint until the next accepted selection in full and library games',()=>{
 for(const arcade of [false,true]){
  const r=arcade?new RunnerV2(7025):match();
  if(arcade){assert.ok(r.startArcade({kind:'incident',game:'match'}));r.tick(RUNNER_CONFIG.eventInstructionTime);}
  const e=r.encounter!,q=e.match!,legal=r.availableMatchMoves;
  assert.equal(q.invalidSwap,false);
  const wrong=Array.from({length:16},(_,i)=>[i,i+1] as const).find(([a,b])=>a%4<3&&!legal.some(m=>m[0]===a&&m[1]===b));assert.ok(wrong);
  const before=[...q.tiles];r.selectMatch(wrong[0]);assert.equal(r.selectMatch(wrong[1]),false);
  assert.deepEqual(q.tiles,before);assert.equal(q.invalidSwap,true);assert.equal(q.rounds,0);assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);
  assert.equal(r.selectMatch(0),false);assert.equal(q.invalidSwap,true,'input during the existing feedback lock does not dismiss the hint');
  r.tick(5);assert.equal(q.feedback,0);assert.equal(q.invalidSwap,true,'the hint outlasts the quarter-second swap feedback');
  for(const language of ['en','zh'] as const){
   const loc=new Localizer(language),html=incidentHTML(e,loc,()=>''),tip=language==='zh'?'只有能连成三个的图标才能交换。':'Swap only to make a match of 3 or more.';
   assert.ok(html.includes(tip));assert.match(html,/class="incident-small match-swap-error106" role="status" aria-live="polite"/);
  }
  assert.equal(r.selectMatch(-1),false);assert.equal(q.invalidSwap,true,'invalid controls do not dismiss the hint');
  const [a,b]=r.availableMatchMoves[0];assert.ok(r.selectMatch(a));assert.equal(q.invalidSwap,false);
  assert.ok(r.selectMatch(b));assert.equal(q.rounds,1);assert.equal(q.invalidSwap,false);
  for(const language of ['en','zh'] as const){const loc=new Localizer(language),html=incidentHTML(e,loc,()=>'' );assert.doesNotMatch(html,/match-swap-error106/);assert.ok(html.includes(loc.t('event.swap')));}
 }
});

test('live round text and the real mouse-input demonstration both describe three completed rounds',()=>{
 const demo=new EncounterDemoPlayback('match'),q=demo.encounter.match!,seen=new Set<number>();
 for(let t=0;t<DEMO_EVENT_DURATIONS.match;t+=1/120){demo.advanceTo(t);seen.add(q.rounds);}
 assert.deepEqual([...seen],[0,1,2,3]);assert.equal(q.rounds,3);assert.equal(demo.encounter.stage,'outcome');assert.equal(demo.encounter.failures,0);
 for(const lang of ['en','zh'] as const){const loc=new Localizer(lang),r=match();r.encounter!.match!.rounds=2;const html=incidentHTML(r.encounter!,loc,key=>`<img data-art="${key}">`);assert.match(html,lang==='en'?/Rounds completed 2 \/ 3/:/已完成轮次 2 \/ 3/);assert.match(loc.t('eventHowMatch'),lang==='en'?/each of 3 rounds/:/完成三轮/);assert.doesNotMatch(loc.t('eventHowMatch'),/clear 6|消除六个/);}
});

test('the yellow target narrows from twelve to ten percent while every original speed remains exact',()=>{
 assert.deepEqual(TIMING_WINDOW,{start:.45,end:.55});assert.deepEqual([...TIMING_SPEEDS],[.9,1.2,1.5]);
 for(const assisted of [false,true])for(let hits=0;hits<=7;hits++)assert.equal(timingPointerSpeed(hits,assisted),[.9,1.2,1.5][Math.min(2,hits)]*(assisted?.78:1));
 const demo=new EncounterDemoPlayback('timing');assert.equal(demo.encounter.timing!.windowStart,.45);assert.equal(demo.encounter.timing!.windowEnd,.55);
});
