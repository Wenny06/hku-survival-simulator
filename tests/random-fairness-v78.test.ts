import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RunnerV2,ENCOUNTER_GAMES,RUNNER_ENCOUNTERS,STAIR_GAMES,type EncounterGame} from '../src/game/runner-v2.ts';
import {configureIPCharacters,configureIPDistractors,type IPCharacter} from '../src/game/ip-bank.ts';
import {makeDalgona,DALGONA_CELL_COUNT,type DalgonaShape} from '../src/game/precision-incidents-v77.ts';
import {randomSeed} from '../src/game/config.ts';
import {RunnerDemoSchedule,DEMO_EVENT_ORDER} from '../src/demo-encounter.ts';

const bank=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons','v76/ip'].flatMap(part=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8')) as IPCharacter[]);
configureIPCharacters(bank);configureIPDistractors([]);
type PlanView={encounterGames:EncounterGame[];encounterPlan:Array<{id:string}>;ipPlan:IPCharacter[]};
const view=(model:RunnerV2)=>model as unknown as PlanView;
const countMap=(ids:readonly string[])=>new Map(ids.map(id=>[id,0]));
const bump=(map:Map<string,number>,id:string)=>map.set(id,map.get(id)!+1);
function closeFrequency(actual:number,expected:number,relative:number,label:string){assert.ok(Math.abs(actual-expected)<=expected*relative,`${label}: ${actual}, expected ${expected}`);}

test('the unmodified live shuffle gives every ordered three-of-nine incident draw exactly the same probability',()=>{
 assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);
 assert.deepEqual([...STAIR_GAMES],['sort','ip','football']);
 // Exhaust the equal-width RNG branches of the actual production Fisher–Yates
 // method. This test-local receiver introduces no gameplay/debug hook.
 const model=new RunnerV2(1),shuffle=(model as unknown as {shuffle(values:EncounterGame[]):EncounterGame[]}).shuffle;
 const branches:number[]=[],ordered=new Map<string,number>(),unordered=new Map<string,number>(),slots=Array.from({length:3},()=>countMap(ENCOUNTER_GAMES));let permutations=0;
 const visit=(i:number)=>{
  if(i>0){for(let j=0;j<=i;j++){branches.push((j+.5)/(i+1));visit(i-1);branches.pop();}return;}
  let at=0;const plan=shuffle.call({random:()=>branches[at++]} as unknown as RunnerV2,[...ENCOUNTER_GAMES]).slice(0,3);
  assert.equal(at,8);const key=plan.join('|'),setKey=[...plan].sort().join('|');
  ordered.set(key,(ordered.get(key)||0)+1);unordered.set(setKey,(unordered.get(setKey)||0)+1);plan.forEach((game,index)=>bump(slots[index],game));permutations++;
 };
 visit(8);assert.equal(permutations,362_880);assert.equal(ordered.size,504);assert.equal(unordered.size,84);
 for(const count of ordered.values())assert.equal(count,720);
 for(const count of unordered.values())assert.equal(count,4320);
 for(const slot of slots)for(const game of ENCOUNTER_GAMES)assert.equal(slot.get(game),40_320);
});

test('100,000 real race plans treat all46 IP materials and all9 incidents equally, independently of NPC scenes',()=>{
 assert.equal(bank.length,46);assert.equal(new Set(bank.map(card=>card.id)).size,46);
 const draws=100_000,ipFirst=countMap(bank.map(card=>card.id)),ipIncluded=countMap(bank.map(card=>card.id));
 const ipSlots=Array.from({length:4},()=>countMap(bank.map(card=>card.id)));
 const incidentFirst=countMap(ENCOUNTER_GAMES),incidentIncluded=countMap(ENCOUNTER_GAMES),slots=Array.from({length:3},()=>countMap(ENCOUNTER_GAMES));
 const sceneCounts=countMap(RUNNER_ENCOUNTERS.map(scene=>scene.id)),pairs=new Map<string,number>(),stairOrders=new Set<string>();
 for(let seed=0;seed<draws;seed++){
  const runner=new RunnerV2(seed),plan=view(runner);assert.equal(plan.encounterGames.length,3);assert.equal(new Set(plan.encounterGames).size,3);assert.equal(new Set(plan.encounterPlan.map(scene=>scene.id)).size,3);assert.equal(new Set(plan.ipPlan.map(card=>card.id)).size,4);
  assert.deepEqual([...runner.stairPlan].sort(),[...STAIR_GAMES].sort());stairOrders.add(runner.stairPlan.join('|'));
  bump(ipFirst,plan.ipPlan[0].id);plan.ipPlan.forEach((card,index)=>{bump(ipIncluded,card.id);bump(ipSlots[index],card.id)});bump(incidentFirst,plan.encounterGames[0]);
  plan.encounterGames.forEach((game,index)=>{bump(incidentIncluded,game);bump(slots[index],game);const scene=plan.encounterPlan[index].id;bump(sceneCounts,scene);const key=scene+'|'+game;pairs.set(key,(pairs.get(key)||0)+1);});
 }
 for(const card of bank){closeFrequency(ipFirst.get(card.id)!,draws/46,.12,card.id+' first target');closeFrequency(ipIncluded.get(card.id)!,draws*4/46,.065,card.id+' race inclusion');for(const slot of ipSlots)closeFrequency(slot.get(card.id)!,draws/46,.12,card.id+' target position');}
 for(const game of ENCOUNTER_GAMES){closeFrequency(incidentFirst.get(game)!,draws/9,.05,game+' first incident');closeFrequency(incidentIncluded.get(game)!,draws/3,.035,game+' race inclusion');for(const slot of slots)closeFrequency(slot.get(game)!,draws/9,.05,game+' incident position');}
 // NPCs and mini-games are paired after separate flat draws, with no helper,
 // category, material or scene-specific game filter. Check every joint cell.
 let chiSquared=0;for(const scene of RUNNER_ENCOUNTERS)for(const game of ENCOUNTER_GAMES){const actual=pairs.get(scene.id+'|'+game)||0,expected=sceneCounts.get(scene.id)!*incidentIncluded.get(game)!/(draws*3);assert.ok(actual>0);closeFrequency(actual,expected,.12,scene.id+' / '+game);chiSquared+=(actual-expected)**2/expected;}
 assert.ok(chiSquared<190,'NPC/game independence statistic '+chiSquared);assert.equal(stairOrders.size,6,'all permutations of the unchanged three-stair pool remain reachable');
});

test('each dalgona shape occupies exactly one third of the RNG interval on fresh and retry attempts',()=>{
 const shapes:DalgonaShape[]=['circle','square','triangle'];
 for(const attempt of [1,2,3,99])for(let index=0;index<3;index++){
  let calls=0;const q=makeDalgona(()=>{calls++;return(index+.5)/3;},attempt);assert.equal(q.shape,shapes[index]);assert.equal(q.attempt,attempt);assert.equal(calls,1);assert.equal(q.points.length,DALGONA_CELL_COUNT);
 }
 assert.equal(makeDalgona(()=>.1,1).shape,makeDalgona(()=>.1,2).shape,'retry redraws fairly rather than forcing a different shape');
 const fresh=countMap(shapes),retry=countMap(shapes),transitions=new Map<string,number>(),draws=30_000;
 for(let seed=0;seed<draws;seed++){const random=randomSeed(seed),a=makeDalgona(random,1).shape,b=makeDalgona(random,2).shape;bump(fresh,a);bump(retry,b);const key=a+'|'+b;transitions.set(key,(transitions.get(key)||0)+1);}
 for(const shape of shapes){closeFrequency(fresh.get(shape)!,draws/3,.05,shape+' fresh');closeFrequency(retry.get(shape)!,draws/3,.05,shape+' retry');for(const next of shapes)closeFrequency(transitions.get(shape+'|'+next)!,draws/9,.09,shape+' to '+next);}
});

test('ordinary dalgona retries use new fair draws, keep the attempt count and can legitimately repeat any prior shape',()=>{
 const shapes:DalgonaShape[]=['circle','square','triangle'],fresh=countMap(shapes),retry=countMap(shapes),transitions=new Set<string>();let repeats=0;
 for(let seed=1;seed<=1200;seed++){
  const r=new RunnerV2(seed);r.distance=2449;r.tick(.01);assert.ok(r.encounter);r.encounter.game='dalgona';r.encounter.stage='instructions';r.encounter.remaining=.001;r.tick(.002);
  assert.equal(r.encounter.stage,'input');bump(fresh,r.encounter.dalgona!.shape);
  for(let attempt=2;attempt<=4;attempt++){
   const previous=r.encounter.dalgona!.shape;assert.equal(r.startDalgonaTrace(0,0),true);r.tick(.31);assert.equal(r.encounter.dalgona!.broken,true);assert.equal(r.retryDalgona(),true);
   const q=r.encounter.dalgona!;assert.equal(q.attempt,attempt);assert.equal(q.broken,false);assert.equal(q.progress,0);assert.equal(q.covered.some(Boolean),false);bump(retry,q.shape);transitions.add(previous+'|'+q.shape);if(previous===q.shape)repeats++;
  }
 }
 for(const shape of shapes){closeFrequency(fresh.get(shape)!,400,.17,shape+' actual initial event');closeFrequency(retry.get(shape)!,1200,.11,shape+' actual retry');}
 assert.equal(transitions.size,9);assert.ok(repeats>800&&repeats<1600,'same-shape retries remain possible without being favored');
});


test('demo schedules give all nine games equal exposure while preserving three distinct choices and replay-stable fair bags',()=>{
 const count=countMap(ENCOUNTER_GAMES),slots=Array.from({length:3},()=>countMap(ENCOUNTER_GAMES)),draws=30_000;
 for(let seed=0;seed<draws;seed++){
  const schedule=new RunnerDemoSchedule(seed),first=schedule.plan(0),snapshot=JSON.stringify(first);
  first.games.forEach((game,index)=>{bump(count,game);bump(slots[index],game)});
  for(let cycle=0;cycle<6;cycle++){
   const plan=schedule.plan(cycle);assert.equal(plan.games.length,3);assert.equal(new Set(plan.games).size,3);
   if(cycle)assert.ok(plan.games.every(game=>!schedule.plan(cycle-1).games.includes(game)));
  }
  for(const start of [0,3])assert.deepEqual([0,1,2].flatMap(offset=>schedule.plan(start+offset).games).sort(),[...DEMO_EVENT_ORDER].sort());
  assert.equal(schedule.plan(0),first);assert.equal(JSON.stringify(schedule.plan(0)),snapshot);
 }
 for(const game of ENCOUNTER_GAMES){closeFrequency(count.get(game)!,draws/3,.055,game+' demo first-cycle inclusion');for(const slot of slots)closeFrequency(slot.get(game)!,draws/9,.09,game+' demo first-cycle slot');}
});
