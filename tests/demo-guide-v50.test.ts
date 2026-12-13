import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TRAINING_COPY} from '../src/game/training.ts';
import {EncounterDemoPlayback,runnerDemoAt,DEMO_EVENT_ORDER,RunnerDemoSchedule} from '../src/demo-encounter.ts';

test('public onboarding has no second game loader, iframe, storage or live-scene input',()=>{
 const ui=readFileSync('src/training-ui.ts','utf8'),demo=readFileSync('src/demo-guide.ts','utf8'),playback=readFileSync('src/demo-encounter.ts','utf8');
 assert.match(ui,/new DemoGuide/);assert.match(demo,/createElement\('canvas'\)/);
 assert.doesNotMatch(ui,/createElement\('iframe'\)|training-play|training.try|location\.search|new URL/);
 assert.doesNotMatch(demo+playback,/localStorage|sessionStorage|fetch\(|new Phaser|GameSession\(/);
 assert.match(demo,/this\.assets\.image\?\.\(key\)/);
});
test('each runner demo cycle runs, shows three incidents and checks the sorting stair',()=>{
 const demo=readFileSync('src/demo-guide.ts','utf8'),copy=TRAINING_COPY.runner;
 assert.equal(runnerDemoAt(3).kind,'jump');
 const schedule=new RunnerDemoSchedule(7025),games=new Set<string>();for(let cycle=0;cycle<3;cycle++){const plan=schedule.plan(cycle);assert.equal(plan.segments[0].kind,'jump');assert.equal(plan.segments.at(-1)!.kind,'sort');assert.equal(plan.games.length,3);plan.games.forEach(game=>games.add(game));}assert.deepEqual(games,new Set(DEMO_EVENT_ORDER));
 const renderer=demo.slice(demo.indexOf(' private runner('),demo.indexOf(' private classroom('));
 assert.doesNotMatch(renderer,/beginStair|stairFoot|answerMath|answerIP|\.puzzle/);assert.match(renderer,/sortHTML\(demo\.itemOrder/);
 assert.ok(copy.beats.en.join(' ').includes('SPACE'));assert.doesNotMatch(copy.beats.en.join(' '),/Piece|Solve.*stair/);
});
test('demo keys are depressed outside the scene, with the production two-second memory reveal',()=>{
 const demo=readFileSync('src/demo-guide.ts','utf8'),css=readFileSync('src/demo-guide.css','utf8'),memory=new EncounterDemoPlayback('memory');
 assert.equal(memory.advanceTo(1.99).stage,'preview');assert.equal(memory.advanceTo(2.01).stage,'input');assert.equal(memory.encounter.remaining,Infinity);
 assert.match(demo,/No separate input deadline/);assert.match(demo,/Arrow keys or WASD/);assert.match(demo,/← \/ → or A \/ D/);
 assert.match(demo,/cue\.pressed\.includes\(k\)\?'is-pressed'/);assert.match(css,/\.demo-key\.is-pressed\{[^}]*translateY/);
 assert.match(css,/\.demo-control-lane\{[^}]*border-top/);assert.match(demo,/if\(!this\.prefs\.paused&&!this\.reviewHold\)this\.elapsed\+=dt/);
});
