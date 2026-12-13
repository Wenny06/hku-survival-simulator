import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EncounterDemoPlayback,DEMO_EVENT_ORDER,DEMO_EVENT_DURATIONS,alarmDemoClock,demoEncounterRenderKey} from '../src/demo-encounter.ts';
import {ClassroomDemoPlayback} from '../src/demo-classroom.ts';
import {TIMING_WINDOW,ENCOUNTER_OUTCOME_SECONDS} from '../src/game/runner-v2.ts';
import {DECISION_SECONDS} from '../src/game/classroom-v2.ts';
import {TRAINING_COPY} from '../src/game/training.ts';
import {encounterDialogueBeat} from '../src/dialogue-v52.ts';

test('all nine rehearsals complete through ordinary inputs; matching remembers honestly revealed faces',()=>{
 for(const kind of DEMO_EVENT_ORDER){const demo=new EncounterDemoPlayback(kind),before=demo.snapshot();let outcomeAt=-1;for(let t=0;t<DEMO_EVENT_DURATIONS[kind];t+=.025){const e=demo.advanceTo(t);if(e.stage==='outcome'&&outcomeAt<0)outcomeAt=t}assert.equal(demo.encounter.stage,'outcome',kind);if(kind==='pairs')assert.ok(demo.encounter.failures<=6,'honest exploration may reveal mismatches');else assert.equal(demo.encounter.failures,0,kind);assert.ok(outcomeAt>0&&outcomeAt+ENCOUNTER_OUTCOME_SECONDS<DEMO_EVENT_DURATIONS[kind],kind+' leaves time for both dialogue turns');assert.equal(demo.model.mode,'encounter',kind+' never resumes running inside an incident clip');assert.equal(demo.encounter.id,before.id);assert.equal(demo.model.encounterHistory.length,0);}
});
test('the match demo keeps the actual 4-by-4 board, production tokens, legal swaps, and three matching rounds',()=>{
 const demo=new EncounterDemoPlayback('match'),q=demo.encounter.match!;assert.equal(q.tiles.length,16);assert.equal(q.target,3);assert.ok(q.tiles.every(n=>Number.isInteger(n)&&n>=0&&n<=4));assert.ok(demo.model.availableMatchMoves.length);const selections:number[]=[];let previous:number|null=null;for(let t=0;t<7;t+=1/120){demo.advanceTo(t);const selected=q.selected;if(selected!==null&&selected!==previous)selections.push(selected);previous=selected}assert.equal(demo.encounter.stage,'outcome');assert.equal(q.rounds,3);assert.ok(q.cleared>=9);assert.ok(selections.length>=3);assert.equal(demo.encounter.failures,0);
 const renderer=readFileSync('src/demo-guide.ts','utf8');assert.match(renderer,/incidentHTML\(e,loc/);assert.doesNotMatch(renderer,/private match\(/);
});
test('timing demo uses the actual narrow gold window and registers three separate successful passes',()=>{
 const demo=new EncounterDemoPlayback('timing'),q=demo.encounter.timing!;assert.equal(q.windowStart,TIMING_WINDOW.start);assert.equal(q.windowEnd,TIMING_WINDOW.end);assert.ok(q.windowEnd-q.windowStart<.15);const hitTimes:number[]=[];let hits=0;for(let t=0;t<6;t+=1/120){demo.advanceTo(t);if(q.hits>hits){hitTimes.push(t);hits=q.hits}}assert.equal(hits,3);assert.ok(hitTimes[1]-hitTimes[0]>.7);assert.ok(hitTimes[2]-hitTimes[1]>.6);assert.ok(hitTimes[2]-hitTimes[1]<hitTimes[1]-hitTimes[0],'successful passes accelerate the next real sweep');
});
test('replay seeking rebuilds private state and emits each simulated completion sound once',()=>{
 const demo=new EncounterDemoPlayback('keys');demo.advanceTo(7);const sounds=demo.drainSounds();assert.equal(sounds.filter(k=>k==='sfx_v52_resolved').length,1);demo.advanceTo(7.1);assert.deepEqual(demo.drainSounds(),[]);demo.advanceTo(.1);assert.equal(demo.encounter.index,0);demo.advanceTo(7);assert.equal(demo.drainSounds().filter(k=>k==='sfx_v52_resolved').length,1);
});
test('the grip and released clock are mutually exclusive assets across escape',()=>{
 for(let t=10.5;t<17;t+=.01){const clock=alarmDemoClock(t);assert.equal(clock.key,t<15.9?'v4-alarm-grip':'prop-P01-1');assert.equal(clock.released,t>=15.9);assert.ok(Number.isFinite(clock.x)&&Number.isFinite(clock.y));assert.ok(clock.alpha>=0&&clock.alpha<=1);}
 assert.ok(alarmDemoClock(15.89).alpha<.1);assert.equal(alarmDemoClock(15.9).alpha,1);
 const source=readFileSync('src/demo-guide.ts','utf8'),shot=source.slice(source.indexOf('const clock=alarmDemoClock(t)'),source.indexOf(' private metro('));assert.match(shot,/if\(clock.released\)/);assert.match(shot,/else this\.image\(clock.key/);assert.doesNotMatch(shot,/this\.image\('v4-alarm-grip'/);
});
test('classroom demo exposes three different safe neighbours, real reaction clock, and an ordinary valid choice',()=>{
 const demo=new ClassroomDemoPlayback(),c=demo.advanceTo(25.1);assert.equal(c.professor,'question');assert.equal(c.decision!.npcActions.length,3);assert.equal(new Set(c.decision!.npcActions).size,3);assert.ok(c.decision!.remaining<=DECISION_SECONDS);for(const action of c.decision!.npcActions)assert.ok(c.decision!.options.find(o=>o.action===action)?.reduction);demo.advanceTo(27);assert.equal(c.stats.correctChoices,1);assert.equal(c.stats.wrongChoices,0);assert.equal(c.rescuesUsed,0);
});
test('boss guide uses a visible mouse pointer and no keyboard-movement instructions',()=>{
 assert.match(TRAINING_COPY.boss.beats.en[0],/mouse/);const source=readFileSync('src/demo-guide.ts','utf8'),boss=source.slice(source.indexOf(' private boss('));assert.match(boss,/this\.mousePointer\(/);assert.doesNotMatch(boss,/WASD|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|KeyW|KeyA|KeyS|KeyD/);assert.match(boss,/sfx_v52_skill_warning/);assert.match(boss,/remaining\.toFixed\(1\)/);
});

test('outcome render key stays fixed within each dialogue turn while progress advances every frame',()=>{
 for(const kind of DEMO_EVENT_ORDER){
  const demo=new EncounterDemoPlayback(kind),keys=new Map<number,Set<string>>(),progress=new Map<number,Set<string>>();
  for(let t=0;t<DEMO_EVENT_DURATIONS[kind];t+=1/60){const e=demo.advanceTo(t);if(e.stage!=='outcome')continue;const beat=encounterDialogueBeat(e.kind,ENCOUNTER_OUTCOME_SECONDS-e.remaining,'M01','Matthew'),state={index:beat.index,side:beat.side,name:beat.name.en,line:beat.line.en,progress:beat.progress},key=demoEncounterRenderKey(e,'en',demo.cursor,state);if(!keys.has(beat.index)){keys.set(beat.index,new Set());progress.set(beat.index,new Set())}keys.get(beat.index)!.add(key);progress.get(beat.index)!.add(beat.progress.toFixed(4));}
  assert.equal(keys.size,2,kind+' shows two turns');for(const [index,keySet]of keys){assert.equal(keySet.size,1,kind+' preserves turn '+index+' DOM');assert.ok(progress.get(index)!.size>100,kind+' still advances its meter')}assert.notEqual([...keys.get(0)!][0],[...keys.get(1)!][0]);
 }
});
test('continuous balance and timing motion do not replace the structural demo panel',()=>{
 for(const kind of ['balance','timing'] as const){const demo=new EncounterDemoPlayback(kind),keys=new Set<string>(),positions=new Set<number>();for(let t=0;t<2;t+=1/60){const e=demo.advanceTo(t);if(e.stage!=='input')continue;keys.add(demoEncounterRenderKey(e,'zh'));positions.add(e.balance?.position??e.timing!.position)}assert.equal(keys.size,1,kind);assert.ok(positions.size>100,kind+' updates motion separately')}
});
