import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_CONFIG,ENCOUNTER_GAMES,STAIR_GAMES,isRunnerArcadeSelection,ARCADE_RUN_INITIAL_SPEED,ARCADE_RUN_MAX_SPEED_MULTIPLIER,ARCADE_RUN_TIER_SECONDS,ARCADE_RUN_MAX_TIER,ARCADE_RUN_TIER_CAP_SECONDS,ARCADE_RUN_OBSTACLE_GUARD,arcadeRunTierAt,ARCADE_RUN_MIN_OBSTACLE_GAP,ARCADE_RUN_INITIAL_OBSTACLE_GAP,arcadeObstacleGapAt,arcadeRunSpeedAt,type RunnerArcadeSelection} from '../src/game/runner-v2.ts';
import {PAIR_COUNT,makePairs} from '../src/game/encounter-extra-v76.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {randomSeed} from '../src/game/config.ts';

const terminal=(r:RunnerV2)=>r.mode==='won'||r.mode==='lost';
const arcadeJump=(r:RunnerV2)=>{const obstacle=r.obstacles.find(o=>!o.hit&&o.x>=r.distance);if(obstacle&&obstacle.x-r.distance<r.runSpeed*.49)r.jump();};

test('standalone selections accept only the active game bank and only a fresh attempt',()=>{
 const valid:RunnerArcadeSelection[]=[{kind:'run'},{kind:'face'},...ENCOUNTER_GAMES.map(game=>({kind:'incident' as const,game})),...STAIR_GAMES.map(stair=>({kind:'stair' as const,stair}))];
 for(const selection of valid){assert.equal(isRunnerArcadeSelection(selection),true);const r=new RunnerV2(7025);assert.equal(r.startArcade(selection),true);assert.deepEqual(r.arcadeSelection,selection);const snapshot=JSON.stringify(r);assert.equal(r.startArcade(selection),false);assert.equal(JSON.stringify(r),snapshot);}
 for(const selection of [null,{},'run',{kind:'incident',game:'change'},{kind:'incident',game:'parcels'},{kind:'stair',stair:'math'},{kind:'stair',stair:'palette'}]){assert.equal(isRunnerArcadeSelection(selection),false);const r=new RunnerV2(7025),snapshot=JSON.stringify(r);assert.equal(r.startArcade(selection as RunnerArcadeSelection),false);assert.equal(JSON.stringify(r),snapshot);}
 const started=new RunnerV2(7025);started.tick(.01);assert.equal(started.startArcade({kind:'run'}),false);assert.equal(started.arcadeSelection,null);
 const r=new RunnerV2(7025);const selection:RunnerArcadeSelection={kind:'incident',game:'pairs'};r.startArcade(selection);selection.game='keys';const copy=r.arcadeSelection!;if(copy.kind==='incident')copy.game='needle';assert.deepEqual(r.arcadeSelection,{kind:'incident',game:'pairs'});
});

test('all nine direct incidents start with instructions and finish exactly the selected game',()=>{
 for(const game of ENCOUNTER_GAMES){const r=new RunnerV2(7025),pilot=new QAPilot();assert.equal(r.startArcade({kind:'incident',game}),true);assert.equal(r.mode,'encounter');assert.equal(r.encounter!.stage,'instructions');assert.equal(r.encounter!.game,game);const events=r.consumeEvents();assert.equal(events.filter(e=>e.startsWith('encounter:start:')).length,1);
  for(let n=0;n<120*120&&!terminal(r);n++){pilot.runner(r);r.tick(1/120);assert.equal(r.floor,0);assert.ok(['encounter','won'].includes(r.mode));}
  assert.equal(r.mode,'won',game);assert.deepEqual(r.encounterGameHistory,[game]);assert.equal(r.encounterHistory.length,1);assert.equal(r.signedIn,false);assert.equal(r.helpGiven,0);assert.equal(r.hits,0);const ended=JSON.stringify(r);r.tick(100);assert.equal(JSON.stringify(r),ended);
 }
});

test('each direct stair completes its own puzzle without adding a floor, race, gate or second stair',()=>{
 for(const stair of STAIR_GAMES){const r=new RunnerV2(7025),pilot=new QAPilot();assert.equal(r.startArcade({kind:'stair',stair}),true);assert.equal(r.mode,'escalator');assert.equal(r.stairType,stair);
  for(let n=0;n<120*120&&!terminal(r);n++){pilot.runner(r);r.tick(1/120);assert.ok(['escalator','won'].includes(r.mode));assert.equal(r.floor,0);assert.equal(r.distance,0);}
  assert.equal(r.mode,'won',stair);assert.equal(r.climbProgress,100);assert.equal(r.signedIn,false);assert.equal(r.encounterHistory.length,0);assert.equal(r.encounterGameHistory.length,0);
 }
});

test('run-only continues through safe course loops for150 active seconds with no NPCs, stairs or check-in',()=>{
 for(let seed=0;seed<32;seed++){const r=new RunnerV2(seed);r.startArcade({kind:'run'});let laps=0,previous=0;
  while(!terminal(r)){arcadeJump(r);r.tick(1/120);assert.ok(['run','won'].includes(r.mode));assert.ok(r.floor>=0&&r.floor<3);assert.ok(r.progress>=previous);previous=r.progress;assert.equal(r.encounter,null);laps+=r.consumeEvents().filter(e=>e==='arcade:lap').length;}
  assert.equal(r.mode,'won',String(seed));assert.equal(r.elapsed,150);assert.equal(r.remaining,0);assert.equal(r.progress,1);assert.ok(laps>=10);assert.equal(r.hits,0);assert.equal(r.signedIn,false);assert.equal(r.encounterHistory.length,0);assert.equal(r.itemOrder,null);assert.equal(r.ip,null);assert.equal(r.football,null);
 }
});

test('only standalone running steps up every10 seconds and holds its top tier from90 seconds onward',()=>{
 assert.equal(ARCADE_RUN_INITIAL_SPEED,760);assert.equal(ARCADE_RUN_MAX_SPEED_MULTIPLIER,1.8);assert.equal(ARCADE_RUN_TIER_SECONDS,10);assert.equal(ARCADE_RUN_MAX_TIER,9);assert.equal(ARCADE_RUN_TIER_CAP_SECONDS,90);
 for(let tier=0;tier<=9;tier++){
  const elapsed=tier*10,speed=760+(1224-760)*tier/9,gap=1150+(1041-1150)*tier/9;
  assert.equal(arcadeRunTierAt(elapsed),tier);assert.equal(arcadeRunTierAt(elapsed+9.999),tier);assert.ok(Math.abs(arcadeRunSpeedAt(elapsed)-speed)<1e-8);assert.ok(Math.abs(arcadeObstacleGapAt(elapsed)-gap)<1e-8);
  if(tier){assert.equal(arcadeRunTierAt(elapsed-.001),tier-1);assert.ok(arcadeRunSpeedAt(elapsed)>arcadeRunSpeedAt(elapsed-.001));assert.ok(arcadeObstacleGapAt(elapsed)<arcadeObstacleGapAt(elapsed-.001));}
 }
 for(const elapsed of [90,100,149.999,150,180,1000]){assert.equal(arcadeRunTierAt(elapsed),9);assert.equal(arcadeRunSpeedAt(elapsed),1224);assert.equal(arcadeObstacleGapAt(elapsed),1041);}
 for(const elapsed of [-10,NaN,Infinity]){assert.equal(arcadeRunTierAt(elapsed),0);assert.equal(arcadeRunSpeedAt(elapsed),760);assert.equal(arcadeObstacleGapAt(elapsed),1150);}
 for(const assisted of [false,true]){const solo=new RunnerV2(1);solo.assisted=assisted;solo.startArcade({kind:'run'});while(solo.elapsed<90-1e-8){arcadeJump(solo);solo.tick(Math.min(1/120,90-solo.elapsed));}assert.equal(solo.mode,'run');assert.equal(solo.runSpeed,1224);assert.equal(solo.duration,assisted?180:150);const paused=JSON.stringify(solo);solo.tick(0);assert.equal(JSON.stringify(solo),paused);}
 const regular=new RunnerV2(1);for(const elapsed of [0,10,30,60,90,149]){regular.elapsed=elapsed;assert.equal(regular.runSpeed,680);}regular.floor=3;assert.equal(regular.runSpeed,RUNNER_CONFIG.corridorSpeed);
 for(const selection of [{kind:'incident',game:'needle'},{kind:'stair',stair:'sort'},{kind:'face'}] as const){const other=new RunnerV2(1);other.startArcade(selection);other.elapsed=100;assert.equal(other.runSpeed,selection.kind==='face'?RUNNER_CONFIG.corridorSpeed:680);}
});

test('only standalone courses start denser and alternate low/high hurdles with safe landing room at every tier',()=>{
 assert.equal(ARCADE_RUN_INITIAL_OBSTACLE_GAP,1150);assert.equal(ARCADE_RUN_MIN_OBSTACLE_GAP,1041);
 const r=new RunnerV2(1);r.startArcade({kind:'run'});const regular=new RunnerV2(1),baseline=Array.from({length:4},(_,floor)=>{regular.floor=floor;regular.resetObstacles();return structuredClone(regular.obstacles)});
 for(let tier=0;tier<=9;tier++){const elapsed=tier*10;r.elapsed=elapsed;regular.elapsed=elapsed;for(let floor=0;floor<4;floor++){regular.floor=floor;regular.resetObstacles();assert.deepEqual(regular.obstacles,baseline[floor]);}
  for(const floor of [0,1,2]){r.floor=floor;r.resetObstacles();assert.equal(r.obstacles.length,6);assert.ok(r.obstacles[0].x>=1000);assert.ok(r.obstacles.some(o=>o.h>=118));assert.ok(r.obstacles.some(o=>o.h<=65));
   for(let index=0;index<r.obstacles.length;index++){assert.equal(r.obstacles[index].h<=65,index%2===0,'low and high hurdles alternate');if(index){const gap=r.obstacles[index].x-r.obstacles[index-1].x;assert.ok(Math.abs(gap-arcadeObstacleGapAt(elapsed))<1e-7);assert.ok(gap>=ARCADE_RUN_MIN_OBSTACLE_GAP);assert.ok(gap/r.runSpeed>=.85);}}
  }
 }
 for(const dt of [1/60,1/120])for(let seed=0;seed<32;seed++){const q=new RunnerV2(seed);q.startArcade({kind:'run'});while(!terminal(q)){arcadeJump(q);q.tick(dt);}assert.equal(q.mode,'won',`seed${seed} dt${dt}`);assert.equal(q.hits,0);assert.equal(q.elapsed,150);}
});

test('each tier compresses only offscreen future hurdles and never pulls them into the protected approach',()=>{
 assert.equal(ARCADE_RUN_OBSTACLE_GUARD,1400);
 for(let tier=1;tier<=9;tier++){
  const r=new RunnerV2(tier);r.startArcade({kind:'run'});r.elapsed=tier*10-.01;r.resetObstacles();const before=structuredClone(r.obstacles);r.tick(.01);
  assert.equal(r.runSpeed,arcadeRunSpeedAt(tier*10));assert.equal(r.obstacles[0].x,before[0].x,'the visible first hurdle stays in place');
  for(let index=1;index<r.obstacles.length;index++){assert.ok(r.obstacles[index].x<before[index].x);assert.ok(r.obstacles[index].x>r.distance+ARCADE_RUN_OBSTACLE_GUARD);assert.ok(Math.abs(r.obstacles[index].x-r.obstacles[index-1].x-arcadeObstacleGapAt(tier*10))<1e-7);}
 }
 const r=new RunnerV2(1);r.startArcade({kind:'run'});r.elapsed=9.99;r.obstacles=[{id:'hit',x:300,kind:'phone',w:60,h:132,hit:true},{id:'visible',x:1000,kind:'phone',w:60,h:132,hit:false},{id:'future',x:3000,kind:'cart',w:86,h:94,hit:false}];r.tick(.01);assert.ok(Math.abs(r.obstacles[0].x-312)<1e-7,'hit object receives only its ordinary drift');assert.equal(r.obstacles[1].x,1000);assert.ok(r.obstacles[2].x<3000);
 const isolated=new RunnerV2(1);isolated.startArcade({kind:'run'});isolated.elapsed=9.99;isolated.obstacles=[{id:'first-offscreen',x:1450,kind:'box',w:60,h:70,hit:false}];isolated.tick(.01);assert.ok(isolated.obstacles[0].x>isolated.distance+1400);assert.ok(isolated.obstacles[0].x<1450);
 const regular=new RunnerV2(1);regular.elapsed=9.99;regular.obstacles=structuredClone(r.obstacles);const unchanged=structuredClone(regular.obstacles.filter(o=>!o.hit));regular.tick(.01);assert.deepEqual(regular.obstacles.filter(o=>!o.hit),unchanged,'formal hazards never receive arcade compression');
});

test('the first three actual collisions are safe and the fourth fails in ordinary and run-only modes',()=>{
 assert.equal(RUNNER_CONFIG.duration,150);assert.equal(RUNNER_CONFIG.maxHits,4);
 for(const arcade of [false,true])for(const assisted of [false,true]){const r=new RunnerV2(1);r.assisted=assisted;if(arcade)r.startArcade({kind:'run'});assert.equal(r.duration,assisted?180:150);
  for(let hit=1;hit<=4;hit++){r.stumble=0;r.y=0;r.vy=0;r.obstacles=[{id:'actual-hit-'+hit,x:r.distance+100,kind:'box',w:60,h:70,hit:false}];r.tick(.2);assert.equal(r.hits,hit);assert.equal(r.mode,hit===4?'lost':'run');}
 }
});

test('ten hidden cards contain five independently shuffled pairs and reject the former eleventh card',()=>{
 assert.equal(PAIR_COUNT,5);const layouts=new Set<string>();
 for(let seed=0;seed<64;seed++){const q=makePairs(randomSeed(seed));layouts.add(q.deck.join());assert.equal(q.deck.length,10);assert.equal(q.state.faces.length,10);assert.equal(q.state.target,5);assert.ok(q.state.faces.every(face=>face===null));assert.ok(q.state.matched.every(v=>!v));for(let face=0;face<5;face++)assert.equal(q.deck.filter(v=>v===face).length,2);}
 assert.ok(layouts.size>50);const r=new RunnerV2(1);r.startArcade({kind:'incident',game:'pairs'});r.tick(RUNNER_CONFIG.eventInstructionTime);const q=r.encounter!.pairs!,snapshot=JSON.stringify(q);assert.equal(r.selectPair(10),false);assert.equal(r.selectPair(11),false);assert.equal(JSON.stringify(q),snapshot);
});

test('zero and invalid ticks freeze each standalone game without completing or consuming its timer',()=>{
 for(const selection of [{kind:'run'},{kind:'face'},{kind:'incident',game:'pairs'},{kind:'stair',stair:'sort'}] as const){const r=new RunnerV2(1);r.startArcade(selection);r.tick(.3);const snapshot=JSON.stringify(r);for(const dt of [0,-1,NaN,Infinity])r.tick(dt);assert.equal(JSON.stringify(r),snapshot);assert.notEqual(r.mode,'won');}
});

test('the direct face puzzle starts at check-in and uses real placement and scan transitions only',()=>{
 const r=new RunnerV2(1),pilot=new QAPilot();assert.equal(r.startArcade({kind:'face'}),true);assert.equal(r.mode,'puzzle');assert.equal(r.floor,3);assert.equal(r.puzzle.pieces.length,5);assert.equal(r.signedIn,false);assert.equal(r.selectPiece(99),false);assert.equal(r.placePiece(99),false);
 const modes=new Set<string>();for(let i=0;i<120*120&&!terminal(r);i++){pilot.runner(r);r.tick(1/120);modes.add(r.mode);assert.ok(['puzzle','scanning','seated','won'].includes(r.mode));}
 assert.equal(r.mode,'won');assert.equal(r.puzzle.placed.length,5);assert.equal(r.signedIn,true);assert.equal(r.encounterHistory.length,0);assert.equal(r.hits,0);assert.ok(modes.has('scanning')&&modes.has('seated'));
});
