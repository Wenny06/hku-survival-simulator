import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_CONFIG,ENCOUNTER_GAMES,STAIR_GAMES,encounterStorySeconds,type EncounterGame,type StairType} from '../src/game/runner-v2.ts';
import {makeDalgona,dalgonaPoint,startDalgona,moveDalgona,endDalgona,tickDalgona,DALGONA_CELL_COUNT,DALGONA_REQUIRED_COVERAGE,DALGONA_CORRIDOR,makeNeedle,needleCanFire,needleAngleDistance,NEEDLE_FIRE_ANGLE,NEEDLE_FLIGHT_SECONDS,NEEDLE_DEFLECT_SECONDS,NEEDLE_RESET_HINT_SECONDS,NEEDLE_SUCCESS_HOLD_SECONDS,type DalgonaShape} from '../src/game/precision-incidents-v77.ts';
import {randomSeed} from '../src/game/config.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function game(kind:EncounterGame,seed=7025){const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game=kind;r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);assert.equal(r.encounter?.stage,'input');return r}

test('the active nine incidents replace coin/parcels and live stairs permute exactly sort, IP and football without retired games',()=>{
 assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);assert.deepEqual([...STAIR_GAMES],['sort','ip','football']);
 const seen=new Set<string>(),atPosition=[new Set<string>(),new Set<string>(),new Set<string>()];
 for(let seed=0;seed<256;seed++){const a=new RunnerV2(seed),b=new RunnerV2(seed);assert.equal(a.stairPlan.length,3);assert.equal(new Set(a.stairPlan).size,3);assert.ok(a.stairPlan.every(g=>STAIR_GAMES.includes(g as typeof STAIR_GAMES[number])));assert.deepEqual(a.stairPlan,b.stairPlan);a.stairPlan.forEach((g,i)=>{seen.add(g);atPosition[i].add(g)})}
 assert.equal(seen.size,3);assert.ok(atPosition.every(set=>set.size===3));
 for(let seed=0;seed<64;seed++){const current=new RunnerV2(seed);assert.deepEqual([...current.stairPlan].sort(),[...STAIR_GAMES].sort());current.beginStair();assert.equal(current.palette,null);assert.equal(current.math,null);assert.equal(current.answerPalette('mario'),false)}
 const archived:StairType[]=['sort','ip','math'],r=new RunnerV2(1,archived);assert.deepEqual(r.stairPlan,archived);r.stairPlan[0]='palette';assert.deepEqual(archived,['sort','ip','math'],'fixture overrides are copied');
});

test('all cookie shapes use distinct contour coverage: clicks, stationary distance and big jumps cannot win',()=>{
 for(const [i,shape] of (['circle','square','triangle'] as DalgonaShape[]).entries()){
  const q=makeDalgona(()=>i/3);assert.equal(q.shape,shape);assert.equal(q.points.length,DALGONA_CELL_COUNT);
  for(const p of q.points){startDalgona(q,p.x,p.y);endDalgona(q)}assert.equal(q.progress,0);
  const first=dalgonaPoint(shape,0);startDalgona(q,first.x,first.y);for(let n=0;n<200;n++)moveDalgona(q,first.x,first.y);assert.equal(q.progress,0);
  const far=dalgonaPoint(shape,.5);assert.equal(moveDalgona(q,far.x,far.y),'off-path');assert.equal(q.progress,0);assert.equal(q.broken,false);
  endDalgona(q);startDalgona(q,first.x,first.y);
  for(let n=1;n<=240&&!q.completed;n++){const p=dalgonaPoint(shape,n/240);moveDalgona(q,p.x,p.y)}
  assert.equal(q.completed,true);assert.ok(q.progress>=DALGONA_REQUIRED_COVERAGE);assert.ok(q.covered.filter(Boolean).length>=111);assert.equal(q.tracking,false);
 }
});

test('the lenient18px corridor accepts its visible boundary, while sustained off-path contact breaks only after0.3 active seconds',()=>{
 const q=makeDalgona(()=>0),p=dalgonaPoint('circle',0);startDalgona(q,p.x,p.y);assert.equal(moveDalgona(q,p.x+DALGONA_CORRIDOR,p.y),'progress');assert.equal(q.offPath,false);
 assert.equal(moveDalgona(q,p.x+DALGONA_CORRIDOR+.01,p.y),'off-path');const paused=JSON.stringify(q);tickDalgona(q,0);tickDalgona(q,NaN);assert.equal(JSON.stringify(q),paused);assert.equal(tickDalgona(q,.299),false);assert.equal(q.broken,false);assert.equal(tickDalgona(q,.001),true);assert.equal(q.broken,true);assert.equal(tickDalgona(q,1),false);
});

test('cookie break costs one queued second, keeps the failed cookie visible, and only explicit retry creates a fresh attempt',()=>{
 const r=game('dalgona'),e=r.encounter!,q=e.dalgona!,p=q.points[0];assert.ok(r.startDalgonaTrace(p.x,p.y));r.moveDalgonaTrace(170,150);r.tick(.299);assert.equal(q.broken,false);r.tick(.001);assert.equal(q.broken,true);assert.equal(r.wrongAnswers,1);assert.equal(e.failures,1);assert.equal(r.doorWait,1);r.tick(.5);assert.equal(e.dalgona,q);assert.equal(r.wrongAnswers,1);assert.equal(r.moveDalgonaTrace(p.x,p.y),false);assert.ok(r.retryDalgona());assert.notEqual(e.dalgona,q);assert.equal(e.dalgona!.attempt,2);assert.equal(e.dalgona!.progress,0);assert.ok(e.dalgona!.covered.every(v=>!v));assert.equal(r.retryDalgona(),false);assert.equal(r.wrongAnswers,1);
});

test('needle layouts have nine visible mixed pins and always offer a usable gap during one moderate-speed rotation',()=>{
 for(let seed=0;seed<128;seed++){
  const q=makeNeedle(randomSeed(seed));assert.equal(q.pins.length,9);assert.equal(new Set(q.pins).size,9);const gaps=q.pins.map((angle,i)=>(q.pins[(i+1)%9]-angle+Math.PI*2)%(Math.PI*2));assert.ok(Math.max(...gaps)-Math.min(...gaps)>.01);assert.ok(Math.min(...gaps)>q.tolerance*2);
  let safe=false;for(let n=0;n<Math.ceil(Math.PI*2/q.speed/.02);n++){q.angle=(q.angle+q.direction*q.speed*.02+Math.PI*2)%(Math.PI*2);if(needleCanFire(q)){safe=true;break}}assert.equal(safe,true);
 }
 const q=makeNeedle(randomSeed(1));q.pins=[0];q.angle=NEEDLE_FIRE_ANGLE-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS-q.tolerance;assert.equal(needleCanFire(q),true);q.angle=NEEDLE_FIRE_ANGLE-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS-q.tolerance+.000001;assert.equal(needleCanFire(q),false);
});

test('colliding pins visibly deflect before an automatic full restart, while three safe pins hold their landings',()=>{
 const r=game('needle'),e=r.encounter!,q=e.needle!;q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;
 assert.equal(r.fireNeedle(),true);assert.equal(q.failed,false);assert.equal(q.phase,'flying');assert.equal(q.pins.length,9);assert.equal(e.failures,0);assert.equal(r.fireNeedle(),false);r.tick(NEEDLE_FLIGHT_SECONDS);
 assert.equal(q.failed,true);assert.equal(q.phase,'deflected');assert.equal(q.pins.length,9);assert.equal(e.failures,1);assert.equal(r.doorWait,1);const angle=q.angle;
 r.tick(NEEDLE_DEFLECT_SECONDS-.001);assert.equal(q.angle,angle);assert.equal(r.fireNeedle(),false);assert.equal(r.wrongAnswers,1);r.tick(.001);assert.equal(q.phase,'deflected');r.tick(NEEDLE_RESET_HINT_SECONDS);const fresh=e.needle!;assert.equal(fresh,q);assert.equal(fresh.attempt,2);assert.equal(fresh.pins.length,9);assert.equal(fresh.failed,false);assert.equal(fresh.insertions,0);assert.equal(fresh.speed,1.5);
 const before=fresh.angle;r.tick(0);assert.equal(fresh.angle,before);for(let pin=1;pin<=3;pin++){for(let n=0;n<1500&&!needleCanFire(fresh);n++)r.tick(1/120);assert.ok(needleCanFire(fresh));assert.ok(r.fireNeedle());assert.equal(fresh.pins.length,8+pin);r.tick(NEEDLE_FLIGHT_SECONDS);assert.equal(fresh.pins.length,9+pin);assert.equal(fresh.insertions,pin);assert.equal(fresh.inserted,true);assert.equal(e.stage,'input');r.tick(NEEDLE_SUCCESS_HOLD_SECONDS-.001);assert.equal(e.stage,'input');r.tick(.001);assert.equal(e.stage,pin===3?'outcome':'input')}assert.equal(r.fireNeedle(),false);assert.equal(r.wrongAnswers,1);
});

test('football shots keep the shooter stationary, settle saves once and hold a readable result before a retry or25% goal advance',()=>{
 const r=new RunnerV2(0);r.beginStair('football');const q=r.football!,distance=r.distance,y=r.y;let saved=0,shots=0;
 while(r.mode==='escalator'&&shots++<40){
  const before=q.goals,wrong=r.wrongAnswers;assert.ok(r.submitShot((['left','center','right'] as const)[shots%3]));const goal=q.shot!==q.keeper;assert.equal(r.submitShot('left'),false);r.tick(.999);assert.equal(q.goals,before);assert.equal(r.challengeFeedback,null);r.tick(.001);assert.equal(q.goals,before+(goal?1:0));assert.equal(r.wrongAnswers,wrong+(goal?0:1));if(!goal)saved++;
  assert.equal(r.challengeFeedback?.kind,'football');assert.equal(r.submitShot('right'),false);r.tick(.999);assert.equal(r.mode,'escalator');r.tick(.001);assert.equal(r.distance,distance);assert.equal(r.y,y);if(r.mode==='escalator')assert.equal(r.climbProgress,q.goals*25);
 }
 assert.equal(q.goals,4);assert.equal(r.floor,1);assert.equal(r.mode,'run');assert.equal(r.wrongAnswers,saved);assert.equal(r.doorWait,saved);assert.ok(saved>0);
});

test('explicitly archived palette wrong answers preserve the round and add one penalty, while four correctly settled answers climb all four quarters',()=>{
 const r=new RunnerV2(7025);r.beginStair('palette');const q=r.palette!,original=q.question.id,wrong=q.question.choices.find(c=>c.id!==q.question.answerId)!.id;assert.ok(r.answerPalette(wrong));assert.equal(r.answerPalette(wrong),false);r.tick(.999);assert.equal(q.rounds,0);assert.equal(r.wrongAnswers,0);r.tick(.001);assert.equal(q.question.id,original);assert.equal(q.rounds,0);assert.equal(r.wrongAnswers,1);r.tick(.5);assert.equal(r.wrongAnswers,1);
 for(let i=1;i<=4;i++){assert.ok(r.answerPalette(q.question.answerId));r.tick(1);assert.equal(q.rounds,i);if(i<4)assert.equal(r.climbProgress,i*25)}assert.equal(r.mode,'run');assert.equal(r.floor,1);assert.equal(r.wrongAnswers,1);
});

test('ordinary autoplay finishes randomized stairs and precision incidents without changing deadlines or forcing outcomes',()=>{
 const games=new Set<string>(),stairs=new Set<string>();
 for(let seed=0;seed<64;seed++){
  const r=new RunnerV2(seed),pilot=new QAPilot(),observed=new Map<number,string>();for(let n=0;n<24000&&r.mode!=='won'&&r.mode!=='lost';n++){if(r.mode==='escalator')observed.set(r.floor,r.stairType);pilot.runner(r);r.tick(1/120)}
  assert.equal(r.mode,'won',`seed${seed}: ${r.encounter?.game}, ${r.stairType}, ${r.elapsed}`);assert.deepEqual([...observed.values()],r.stairPlan);assert.equal(new Set(r.stairPlan).size,3);assert.equal(new Set(r.encounterGameHistory).size,3);assert.ok(!r.encounterGameHistory.some(g=>String(g)==='change'||String(g)==='parcels'));r.encounterGameHistory.forEach(g=>games.add(g));r.stairPlan.forEach(g=>stairs.add(g));
 }
 assert.equal(games.size,9);assert.deepEqual([...stairs].sort(),[...STAIR_GAMES].sort());
});
