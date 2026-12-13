import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RunnerDemoSchedule,DEMO_EVENT_ORDER,DEMO_EVENT_DURATIONS,EncounterDemoPlayback} from '../src/demo-encounter.ts';
import {StairDemoPlayback,STAIR_DEMO_SECONDS} from '../src/demo-stairs-v77.ts';

test('every cached cycle contains run/jump, three fresh incidents and sorting; each bag covers all nine',()=>{
 const firstPlans=new Set<string>();
 for(let seed=0;seed<96;seed++){
  const schedule=new RunnerDemoSchedule(seed);firstPlans.add(schedule.plan(0).games.join(','));
  for(let cycle=0;cycle<15;cycle++){
   const plan=schedule.plan(cycle);assert.equal(plan.games.length,3);assert.equal(new Set(plan.games).size,3);assert.equal(plan.segments.length,5);assert.deepEqual(plan.segments.map(segment=>segment.kind),['jump',...plan.games,'sort']);
   assert.equal(plan.start,cycle?schedule.plan(cycle-1).end:0);assert.equal(plan.duration,plan.end-plan.start);assert.equal(plan.segments.at(-1)!.duration,STAIR_DEMO_SECONDS.sort);
   if(cycle)assert.ok(plan.games.every(game=>!schedule.plan(cycle-1).games.includes(game)),'adjacent groups stay different across bag refills');
   for(const segment of plan.segments){assert.equal(schedule.at(segment.start+.01).kind,segment.kind);assert.ok(Math.abs(schedule.at(segment.start+.01).local-.01)<1e-9)}
   assert.equal(schedule.at(plan.end).kind,'jump');assert.equal(schedule.at(plan.end).cycle,cycle+1);
  }
  for(let cycle=0;cycle<15;cycle+=3){const bag=[0,1,2].flatMap(offset=>schedule.plan(cycle+offset).games);assert.deepEqual(new Set(bag),new Set(DEMO_EVENT_ORDER));assert.equal(bag.length,9)}
 }
 assert.ok(firstPlans.size>40,'different seeds genuinely vary the selected three and their order');
});

test('reading later frames or replaying cannot reroll an existing plan',()=>{
 const schedule=new RunnerDemoSchedule(7025),first=schedule.plan(0),snapshot=JSON.stringify(first);schedule.at(900);assert.equal(schedule.plan(0),first);assert.equal(JSON.stringify(schedule.plan(0)),snapshot);assert.equal(Object.isFrozen(first),true);assert.equal(Object.isFrozen(first.games),true);
 const fresh=new RunnerDemoSchedule(7025);assert.deepEqual(fresh.plan(8),schedule.plan(8));for(const elapsed of [0,6.9,7,45,58.9,59,78,105,118.9,119])assert.deepEqual(fresh.at(elapsed),schedule.at(elapsed));
 const source=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8');assert.match(source,/runnerSchedule=new RunnerDemoSchedule\(Math\.floor\(Math\.random\(\)/);assert.match(source,/demo-seed/);assert.match(source,/this\.runnerSchedule\.at\(elapsed\)/);assert.match(source,/runnerGames:this\.runnerSchedule\.plan\(clip\.cycle\)\.games/);
});

test('sorting swaps do not lock answers until the visible manual Check Order action',()=>{
 for(let seed=0;seed<40;seed++){
  const demo=new StairDemoPlayback(seed);demo.advanceTo(.9);assert.equal(demo.actions.length,1);assert.equal(demo.actions[0].action,'sort-check');assert.equal(demo.itemOrder.locked.filter(Boolean).length,0);assert.equal(demo.model.doorWait,1);assert.equal(demo.zeroCorrectFeedback,true);
  demo.advanceTo(2.6);assert.equal(demo.actions.length,3);assert.ok(demo.actions.slice(1).every(action=>action.action.startsWith('sort:')));assert.equal(demo.itemOrder.locked.filter(Boolean).length,0);assert.ok(demo.itemOrder.order.some((id,index)=>id===demo.itemOrder.answer[index]),'a correct position can exist before the next check');assert.equal(demo.model.doorWait,1);
  demo.advanceTo(3.4);assert.equal(demo.actions.at(-1)!.action,'sort-check');assert.ok(demo.itemOrder.locked.some(Boolean));assert.equal(demo.model.doorWait,1,'a correct-position check adds no penalty');
  demo.advanceTo(STAIR_DEMO_SECONDS.sort-.01);assert.equal(demo.complete,true);assert.equal(demo.progress,100);assert.equal(demo.itemOrder.locked.filter(Boolean).length,5);assert.equal(demo.itemOrder.checks,demo.actions.filter(action=>action.action==='sort-check').length);
  assert.equal(demo.model.wrongAnswers,1);for(const action of demo.actions){if(action.action!=='sort-check'){assert.equal(action.locksBefore,action.locksAfter);assert.equal(action.penaltyBefore,action.penaltyAfter)}else if(action.locksAfter===0){assert.equal(action.penaltyAfter,action.penaltyBefore+1)}else{assert.ok(action.locksAfter>action.locksBefore);assert.equal(action.penaltyBefore,action.penaltyAfter)}}
  const actions=structuredClone(demo.actions);demo.advanceTo(0);assert.equal(demo.complete,false);demo.advanceTo(STAIR_DEMO_SECONDS.sort-.01);assert.deepEqual(demo.actions,actions);
 }
 const source=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8');assert.match(source,/replaceHTMLKeepingSwapLoops\(this\.modelUI,`<section class="encounter-card panel sort-demo78/);assert.match(source,/sortHTML\(demo\.itemOrder/);assert.doesNotMatch(source,/footballHTML|updateFootballMotion|kind==='football'/);
});

test('the needle demonstration shows all three flights and landings before the completed dialogue',()=>{
 const demo=new EncounterDemoPlayback('needle'),initialAngle=demo.encounter.needle!.angle;demo.advanceTo(3.19);assert.equal(demo.encounter.stage,'input');assert.equal(demo.encounter.needle!.pins.length,9);assert.notEqual(demo.encounter.needle!.angle,initialAngle);assert.deepEqual(demo.pressedKeys,[]);
 let firstSpace=-1,outcome=-1;const flights=new Map<number,number[]>(),holds=new Map<number,number[]>(),speeds=new Map<number,number>();
 for(let time=3.2;time<DEMO_EVENT_DURATIONS.needle;time+=.01){
  demo.advanceTo(time);const q=demo.encounter.needle!;
  if(firstSpace<0&&demo.pressedKeys.includes('Space'))firstSpace=time;
  if(q.phase==='flying'){const key=q.insertions+1;flights.set(key,[...(flights.get(key)||[]),time]);speeds.set(key,q.speed)}
  if(q.inserted&&demo.encounter.stage==='input')holds.set(q.insertions,[...(holds.get(q.insertions)||[]),time]);
  if(outcome<0&&demo.encounter.stage==='outcome')outcome=time;
 }
 assert.ok(firstSpace>=3.2);assert.equal(flights.size,3);assert.equal(holds.size,3);assert.deepEqual([...speeds.values()],[1.5,2,2.65]);
 for(let pin=1;pin<=3;pin++){const flight=flights.get(pin)!,hold=holds.get(pin)!;assert.ok(flight.at(-1)!-flight[0]>=.21,'each actual projectile flight remains visible');assert.ok(hold.at(-1)!-hold[0]>=.95,'every landed pin holds for about a second');if(pin<3){assert.ok(flights.get(pin+1)![0]>hold.at(-1)!);assert.ok(speeds.get(pin+1)!>speeds.get(pin)!)} }
 assert.ok(outcome>holds.get(3)!.at(-1)!);assert.ok(outcome+4.8<DEMO_EVENT_DURATIONS.needle);assert.equal(demo.encounter.needle!.pins.length,12);assert.equal(demo.encounter.needle!.insertions,3);assert.equal(demo.encounter.failures,0);assert.equal(demo.encounter.stage,'outcome');
 const source=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8');assert.match(source,/insertions>=e\.needle\.target/);assert.match(source,/SPACE／点击发射，把针插进空隙/);assert.doesNotMatch(source,/All three pins restart automatically|随后自动从第1根重来/);
});
