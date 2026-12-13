import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RunnerV2,ENCOUNTER_GAMES,RUNNER_CONFIG,timingPointerSpeed,encounterStorySeconds,type EncounterGame} from '../src/game/runner-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {pointerActionAllowed} from '../src/game/input-policy.ts';
import {configureIPCharacters,configureIPDistractors} from '../src/game/ip-bank.ts';
configureIPCharacters(['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons'].flatMap(p=>JSON.parse(readFileSync('public/assets/'+p+'/manifest.json','utf8'))));
configureIPDistractors(JSON.parse(readFileSync('public/assets/v3/ip/distractors.json','utf8')));
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
function game(kind:EncounterGame,seed=7025){const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);assert.ok(r.encounter);r.encounter!.game=kind;r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);return r}
function play(r:RunnerV2,seconds=20){const p=new QAPilot();for(let n=0;n<seconds*120&&r.mode==='encounter';n++){p.runner(r);r.tick(1/120)}return r}
const matchIndexes=(tiles:number[])=>{const found=new Set<number>();for(let i=0;i<16;i++){if(i%4<2&&tiles[i]===tiles[i+1]&&tiles[i]===tiles[i+2])for(const j of [i,i+1,i+2])found.add(j);if(i<8&&tiles[i]===tiles[i+4]&&tiles[i]===tiles[i+8])for(const j of [i,i+4,i+8])found.add(j)}return found};

test('every complete race samples exactly three distinct types from all nine; seeds are deterministic and the pool is exercised',()=>{
 assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);const seen=new Set<string>();
 for(const seed of [1,2,3,4,5,8,21,88,7025,9702]){
  const r=new RunnerV2(seed),p=new QAPilot();for(let i=0;i<22000&&r.mode!=='won'&&r.mode!=='lost';i++){p.runner(r);r.tick(1/120)}assert.equal(r.mode,'won',String(seed));assert.equal(r.encounterHistory.length,3);assert.equal(new Set(r.encounterGameHistory).size,3);r.encounterGameHistory.forEach(g=>seen.add(g));assert.equal(r.hits,0);
  const again=new RunnerV2(seed),againPilot=new QAPilot();for(let i=0;i<22000&&again.mode!=='won'&&again.mode!=='lost';i++){againPilot.runner(again);again.tick(1/120)}assert.equal(again.mode,'won');assert.deepEqual(again.encounterGameHistory,r.encounterGameHistory);close(again.remaining,r.remaining);
 }
 assert.equal(seen.size,9);
});
test('match boards start without free matches, have a legal swap and only adjacent swaps may clear a row',()=>{
 for(const seed of [1,2,3,4,5,8,21,88,7025,9702]){const r=game('match',seed),e=r.encounter!,q=e.match!;assert.equal(e.stage,'input');assert.equal(q.tiles.length,16);assert.equal(matchIndexes(q.tiles).size,0);assert.ok(r.availableMatchMoves.length);const [a,b]=r.availableMatchMoves[0],before=[...q.tiles];r.selectMatch(a);r.selectMatch((a+10)%16);assert.deepEqual(q.tiles,before);q.selected=null;r.selectMatch(a);assert.ok(r.selectMatch(b));assert.ok(q.cleared>=3);assert.ok(q.lastCleared.length>=3);assert.equal(q.selected,null);play(r);assert.equal(r.mode,'run',String(seed))}
});
test('invalid match swaps revert without losing score or queuing stair punishment; a matched board refills with a legal move',()=>{
 const r=game('match'),q=r.encounter!.match!;let wrong: [number,number]|null=null;for(let i=0;i<16&&!wrong;i++)if(i%4<3&&!r.availableMatchMoves.some(m=>m[0]===i&&m[1]===i+1))wrong=[i,i+1];assert.ok(wrong);const before=[...q.tiles];r.selectMatch(wrong[0]);assert.equal(r.selectMatch(wrong[1]),false);assert.deepEqual(q.tiles,before);assert.equal(r.wrongAnswers,0);assert.equal(r.doorWait,0);r.tick(.25);const [a,b]=r.availableMatchMoves[0];r.selectMatch(a);r.selectMatch(b);const cleared=q.cleared;if(r.encounter!.stage==='input'){r.tick(.35);assert.equal(q.lastCleared.length,0);assert.ok(r.availableMatchMoves.length);assert.equal(matchIndexes(q.tiles).size,0);assert.equal(q.cleared,cleared)}play(r);assert.equal(r.mode,'run');assert.equal(r.encounterGameHistory[0],'match');
});
test('balancing needs an actual steering input, central time accumulates, failure resets safely and the pilot can recover',()=>{
 const r=game('balance'),e=r.encounter!,q=e.balance!,time=r.elapsed;
 r.tick(.5);assert.equal(q.progress,0);assert.equal(q.acted,false);
 assert.ok(r.setBalanceDirection(q.position>0?-1:1));assert.equal(q.acted,true);
 // A story-pool shuffle may change the starting wind. Ordinary150ms feedback
 // must actually bring the tray back to centre; one fixed100ms tap need not.
 let steps=0;
 for(;steps<240&&q.progress<=0;steps++){
  if(steps%18===0){const error=-q.position*2-q.velocity;assert.ok(r.setBalanceDirection(error>.025?1:error<-.025?-1:0))}
  r.tick(1/120);
 }
 assert.equal(e.balance,q);assert.equal(e.failures,0);assert.ok(q.progress>0,'ordinary steering must accumulate central time within two seconds');close(r.elapsed,time+.5+steps/120);
 q.position=1.01;r.tick(.01);assert.equal(e.failures,1);assert.notEqual(e.balance,q);assert.equal(e.balance!.progress,0);assert.equal(r.doorWait,0);play(r);assert.equal(r.mode,'run');assert.equal(r.encounterGameHistory[0],'balance');
});
test('timing input rejects early taps, cannot spam one sweep, and advances only after three separate successful passes',()=>{
 const r=game('timing'),e=r.encounter!,q=e.timing!;assert.equal(r.tapTiming(),false);assert.equal(e.failures,1);assert.equal(q.hits,0);r.tick(((q.windowStart+q.windowEnd)/2-q.position)/timingPointerSpeed(q.hits,r.assisted));assert.ok(q.position>=q.windowStart&&q.position<=q.windowEnd);assert.equal(r.tapTiming(),true);assert.equal(q.hits,1);assert.equal(r.tapTiming(),false);r.tick((q.windowEnd-q.windowStart)/4/timingPointerSpeed(q.hits,r.assisted));assert.equal(q.armed,false);assert.equal(r.tapTiming(),false);assert.equal(q.hits,1);play(r);assert.equal(r.mode,'run');assert.equal(r.encounterGameHistory[0],'timing');
});
test('new games pause by not ticking, reject invalid controls and retain the race deadline',()=>{
 for(const type of ['match','balance','timing'] as const){const r=game(type),state=JSON.stringify(r.encounter);r.tick(0);r.tick(NaN);assert.equal(JSON.stringify(r.encounter),state);assert.equal(r.pressEncounter('KeyX'),false);assert.equal(r.selectMatch(-1),false);assert.equal(r.setBalanceDirection(99 as -1),false);r.elapsed=r.duration-.01;r.remaining=.01;r.tick(.02);assert.equal(r.mode,'lost');close(r.remaining,0)}
 assert.equal(RUNNER_CONFIG.memoryPreview,2);assert.equal(RUNNER_CONFIG.memoryInput,Infinity);assert.equal(RUNNER_CONFIG.encounterSymbolTime,3);assert.equal(RUNNER_CONFIG.mathPenalty,1);
});
test('mouse policy permits puzzle/sorting/choice cards while movement and typed-memory prompts remain keyboard-only',()=>{
 for(const a of ['piece:1','slot:2','sort:0','sort-check','match:3','balance:left','timing-tap','ip:olaf','math:1','rps:rock']){assert.equal(pointerActionAllowed(a,'runner'),true,a);assert.equal(pointerActionAllowed(a,'alarm'),false,a)}
 for(const a of ['qte:KeyX','step:Space'])for(const phase of ['alarm','runner','classroom','boss'])assert.equal(pointerActionAllowed(a,phase),false,a);
 assert.equal(pointerActionAllowed('action:water','classroom',true),true);assert.equal(pointerActionAllowed('action:sleep','classroom',true),false);
});
