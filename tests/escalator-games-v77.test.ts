import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomSeed} from '../src/game/config.ts';
import {FOOTBALL_LANES,FOOTBALL_SHOT_SECONDS,FOOTBALL_SHOOTER_POSITION,makeFootball,shootFootball,tickFootball,PALETTE_BANK,makePaletteQuestion,makePalette,choosePalette,tickPalette,type FootballDirection} from '../src/game/escalator-games-v77.ts';

test('keeper starts hidden, samples uniformly on firing and never follows the chosen aim',()=>{
 for(const aim of FOOTBALL_LANES){const counts={left:0,center:0,right:0};
  for(let seed=0;seed<30_000;seed++){const q=makeFootball();assert.equal(q.keeper,null);assert.equal(q.shot,null);assert.equal(q.lastResult,null);assert.equal(shootFootball(q,aim,randomSeed(seed)),true);counts[q.keeper!]++;assert.equal(q.lastResult,null,'no result before the flight completes');}
  for(const value of Object.values(counts))assert.ok(Math.abs(value-10_000)<350);
 }
 const exact=FOOTBALL_LANES.map((_,i)=>{const q=makeFootball();shootFootball(q,'center',()=> (i+.5)/3);return q.keeper;});assert.deepEqual(exact,[...FOOTBALL_LANES]);
});

test('football shooting is one action per flight; invalid or locked input does not consume RNG or alter aim',()=>{
 const q=makeFootball();let calls=0;const random=()=>{calls++;return.1;};const initial=structuredClone(q);
 assert.equal(shootFootball(q,'other' as FootballDirection,random),false);assert.deepEqual(q,initial);assert.equal(calls,0);
 assert.equal(shootFootball(q,'left',random),true);const shot=structuredClone(q);assert.equal(q.remaining,FOOTBALL_SHOT_SECONDS);assert.equal(calls,1);
 for(const direction of FOOTBALL_LANES)assert.equal(shootFootball(q,direction,random),false);assert.deepEqual(q,shot);assert.equal(calls,1);
 for(const invalid of [NaN,Infinity,-.01,0]){assert.equal(tickFootball(q,invalid),null);assert.deepEqual(q,shot);}
 assert.deepEqual(q.shooter,FOOTBALL_SHOOTER_POSITION);assert.ok(Object.isFrozen(q.shooter));
});

test('saved shot settles once for one second of penalty; four goals settle into exactly four advances',()=>{
 const q=makeFootball(),position={...q.shooter};assert.equal(shootFootball(q,'left',()=>.1),true);
 assert.equal(tickFootball(q,.5),null);assert.equal(q.goals,0);assert.equal(q.remaining,.5);
 assert.deepEqual(tickFootball(q,.5),{settled:true,goal:false,completed:false,penaltySeconds:1});assert.equal(q.lastResult,'saved');assert.equal(q.goals,0);
 for(let n=0;n<4;n++){
  assert.equal(shootFootball(q,'right',()=>.1),true);assert.deepEqual(tickFootball(q,1),{settled:true,goal:true,completed:n===3,penaltySeconds:0});
  assert.equal(q.goals,n+1);assert.equal(tickFootball(q,100),null);assert.deepEqual(q.shooter,position);
 }
 assert.equal(q.attempts,5);assert.equal(shootFootball(q,'left',()=>.5),false);assert.equal(tickFootball(q,1),null);
});

test('football completion and timing are independent of frame slicing',()=>{
 for(const dt of [1/120,1/60,.025,.1,1,2]){const q=makeFootball();shootFootball(q,'center',()=>0);let settles=0;for(let n=0;n<Math.ceil(2/dt);n++)if(tickFootball(q,dt))settles++;assert.equal(settles,1);assert.equal(q.goals,1);assert.equal(q.remaining,0);assert.equal(q.pending,false);}
});

test('palette clues contain exactly three distinct valid colour blocks and use real registered material IDs',()=>{
 const manifests=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons','v76/ip'];
 const ids=new Set(manifests.flatMap(part=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8')).map((c:{id:string})=>c.id)));
 assert.equal(new Set(PALETTE_BANK.map(c=>c.id)).size,PALETTE_BANK.length);assert.equal(new Set(PALETTE_BANK.map(c=>c.colors.join())).size,PALETTE_BANK.length);
 for(const card of PALETTE_BANK){assert.ok(ids.has(card.id),card.id);assert.equal(card.colors.length,3);assert.equal(new Set(card.colors).size,3);card.colors.forEach(color=>assert.match(color,/^#[0-9A-F]{6}$/));assert.ok(card.names.en&&card.names.zh);}
 for(const id of ['mario','pikachu','doraemon','spongebob','peppa-pig','hulk','minion','piggy-hero','flash-zootopia'])assert.ok(PALETTE_BANK.some(c=>c.id===id));
});

test('palette questions have four unique options, retain the correct colours and exclude immediate target repeats',()=>{
 const counts=new Map(PALETTE_BANK.map(c=>[c.id,0]));let previous:string|undefined;
 for(let seed=0;seed<20_000;seed++){const q=makePaletteQuestion(randomSeed(seed),previous);assert.notEqual(q.id,previous);assert.equal(q.answerId,q.id);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices.map(c=>c.id)).size,4);assert.ok(q.choices.some(c=>c.id===q.answerId));assert.deepEqual(q.colors,PALETTE_BANK.find(c=>c.id===q.id)!.colors);counts.set(q.id,counts.get(q.id)!+1);previous=q.id;}
 const expected=20_000/PALETTE_BANK.length;for(const count of counts.values())assert.ok(Math.abs(count-expected)<expected*.09);
});

test('wrong palette selection stays on the same question, freezes on pause and emits one penalty after feedback',()=>{
 const random=randomSeed(7025),q=makePalette(random),question=q.question;const snapshot=structuredClone(q);
 assert.equal(choosePalette(q,'not-an-option'),false);assert.deepEqual(q,snapshot);
 const wrong=q.question.choices.find(c=>c.id!==q.question.answerId)!;assert.equal(choosePalette(q,wrong.id),true);assert.equal(q.lastResult,'wrong');assert.equal(q.selectedId,wrong.id);
 const selected=structuredClone(q);assert.equal(choosePalette(q,q.question.answerId),false);for(const dt of [0,-1,NaN,Infinity]){assert.equal(tickPalette(q,dt,random),null);assert.deepEqual(q,selected);}
 assert.equal(tickPalette(q,.4,random),null);assert.equal(q.rounds,0);assert.deepEqual(tickPalette(q,.6,random),{settled:true,correct:false,completed:false,penaltySeconds:1});assert.equal(q.question,question);assert.equal(q.rounds,0);assert.equal(tickPalette(q,10,random),null);
});

test('four correct palette answers complete four rounds without duplicate advancement or extra questions',()=>{
 let calls=0;const seeded=randomSeed(122),random=()=>{calls++;return seeded();};const q=makePalette(random);
 for(let n=0;n<4;n++){const before=q.question.id;assert.equal(choosePalette(q,q.question.answerId),true);const count=calls;assert.equal(tickPalette(q,.5,random),null);assert.equal(q.rounds,n);assert.deepEqual(tickPalette(q,.5,random),{settled:true,correct:true,completed:n===3,penaltySeconds:0});assert.equal(q.rounds,n+1);if(n<3){assert.notEqual(q.question.id,before);assert.equal(q.lastResult,null);assert.equal(q.selectedId,null);}else assert.equal(calls,count,'completion cannot roll an unused fifth question');assert.equal(tickPalette(q,1,random),null);}
 assert.equal(choosePalette(q,q.question.answerId),false);assert.equal(q.pending,false);
});
