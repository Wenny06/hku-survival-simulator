import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,ENCOUNTER_GAMES,TIMING_WINDOW,ENCOUNTER_OUTCOME_SECONDS,RUNNER_CONFIG,type EncounterGame} from '../src/game/runner-v2.ts';
import {ClassroomV2,DECISION_SECONDS} from '../src/game/classroom-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function incident(kind:EncounterGame){const r=new RunnerV2(7025);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game=kind;r.tick(.65+RUNNER_CONFIG.eventStoryTime+RUNNER_CONFIG.eventInstructionTime);return r}

test('the ten-percent timing window is shared and accepts exactly its visible inclusive boundaries',()=>{
 close(TIMING_WINDOW.start,.45);close(TIMING_WINDOW.end,.55);close(TIMING_WINDOW.end-TIMING_WINDOW.start,.10);
 for(const [position,accepted] of [[.449999,false],[.45,true],[.5,true],[.55,true],[.550001,false]] as const){const r=incident('timing'),q=r.encounter!.timing!;assert.equal(q.windowStart,TIMING_WINDOW.start);assert.equal(q.windowEnd,TIMING_WINDOW.end);q.position=position;assert.equal(r.tapTiming(),accepted,String(position));assert.equal(q.hits,accepted?1:0);assert.equal(r.tapTiming(),false,'same-frame repeated taps cannot score again')}
});
test('all six ordinary incident action paths reach two frozen dialogue beats and preserve their clear release path',()=>{
 close(ENCOUNTER_OUTCOME_SECONDS,4.8);
 for(const kind of ENCOUNTER_GAMES){const r=incident(kind),pilot=new QAPilot();for(let n=0;n<30*120&&r.encounter?.stage!=='outcome';n++){pilot.runner(r);r.tick(1/120)}assert.equal(r.encounter?.stage,'outcome',kind);const remaining=r.encounter!.remaining,time=r.elapsed,race=r.remaining,distance=r.distance;assert.ok(remaining>4.7&&remaining<=ENCOUNTER_OUTCOME_SECONDS);r.tick(remaining-.001);close(r.elapsed,time);close(r.remaining,race);close(r.distance,distance);assert.equal(r.encounter?.stage,'outcome');assert.equal(r.pressEncounter('KeyX'),false);assert.equal(r.setBalanceDirection(1),false);r.tick(.001);assert.equal(r.mode,'run',kind);assert.ok(r.obstacles.every(o=>o.x<r.distance-180||o.x>r.distance+RUNNER_CONFIG.encounterClearance));assert.equal(r.encounterGameHistory[0],kind)}
});
test('all classroom decisions allow exactly three seconds and no-response still opens the quiz',()=>{
 close(DECISION_SECONDS,3);for(const assisted of [false,true]){const c=new ClassroomV2(7025);c.assisted=assisted;c.tick(8);assert.equal(c.professor,'question');close(c.decision!.remaining,3);const limit=c.decision!.remaining;c.tick(limit-.001);assert.equal(c.mode,'playing');assert.ok(c.decision);c.tick(.001);assert.equal(c.mode,'quiz');assert.equal(c.timesPicked,1);assert.equal(c.stats.missedChoices,1);const classroomClock=c.elapsed;c.tick(1);close(c.elapsed,classroomClock);close(c.quizRemaining,7)}
});
