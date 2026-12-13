import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_CONFIG,ENCOUNTER_GAMES,RUNNER_ENCOUNTERS,encounterStorySeconds,type EncounterGame,type ParcelBin} from '../src/game/runner-v2.ts';
import {PAIR_MISMATCH_SECONDS,CHANGE_COINS,PARCEL_BINS} from '../src/game/encounter-extra-v76.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function game(kind:EncounterGame,seed=7025){const r=new RunnerV2(seed);r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game=kind;r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);assert.equal(r.encounter?.stage,kind==='memory'?'preview':'input');return r}
function mismatch(){for(let seed=0;seed<50;seed++){const r=game('pairs',seed);r.selectPair(0);r.selectPair(1);if(r.encounter!.pairs!.mismatchRemaining>0)return r}throw Error('No mismatch fixture')}
function solveChange(r:RunnerV2){const q=r.encounter!.change!;while(q.total<q.target){let index=q.coins.length-1;while(q.coins[index]>q.target-q.total)index--;assert.ok(r.selectChangeCoin(index))}assert.ok(r.checkChange())}

test('the nine-game/eleven-NPC pools stay independent and draw exactly three distinct encounters per real race',()=>{
 assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);assert.equal(RUNNER_ENCOUNTERS.length,11);assert.equal(RUNNER_ENCOUNTERS.find(e=>e.id==='sausage-vendor')?.helper,false);
 const seen=new Set<string>(),stories=new Set<string>(),byGame=new Map<string,Set<string>>();
 for(let seed=0;seed<40;seed++){
  const r=new RunnerV2(seed),p=new QAPilot();for(let n=0;n<24000&&r.mode!=='won'&&r.mode!=='lost';n++){p.runner(r);r.tick(1/120)}
  assert.equal(r.mode,'won',`seed ${seed}: ${r.mode}, ${r.remaining}s`);assert.equal(r.encounterHistory.length,3);assert.equal(new Set(r.encounterHistory).size,3);assert.equal(new Set(r.encounterGameHistory).size,3);
  r.encounterGameHistory.forEach((g,i)=>{seen.add(g);stories.add(r.encounterHistory[i]);if(!byGame.has(g))byGame.set(g,new Set());byGame.get(g)!.add(r.encounterHistory[i])});
 }
 assert.equal(seen.size,9);assert.equal(stories.size,11);for(const npcs of byGame.values())assert.ok(npcs.size>=3,'games must not be tied to one NPC scenario');
});

test('pairs initially expose no hidden identities, allow at most two unmatched faces, and lock an incorrect pair for0.8 active seconds',()=>{
 const r=mismatch(),e=r.encounter!,q=e.pairs!;assert.equal(q.faces.length,10);assert.equal(q.open.length,2);assert.notEqual(q.faces[0],q.faces[1]);assert.equal(q.faces.filter(v=>v!==null).length,2);
 assert.equal('deck' in q,false);assert.equal(JSON.stringify(e).includes('pairsDeck'),false);assert.equal(e.failures,1);assert.equal(r.wrongAnswers,1);assert.equal(r.doorWait,1);
 const visible=JSON.stringify(q),time=r.elapsed;assert.equal(r.selectPair(2),false);assert.equal(r.selectPair(0),false);assert.equal(e.failures,1);r.tick(0);r.tick(NaN);assert.equal(JSON.stringify(q),visible);assert.equal(r.elapsed,time);
 r.tick(PAIR_MISMATCH_SECONDS-.001);assert.equal(q.open.length,2);assert.equal(q.faces.filter(v=>v!==null).length,2);r.tick(.001);
 assert.deepEqual(q.open,[]);assert.ok(q.faces.every(v=>v===null));assert.equal(q.matchedPairs,0);assert.equal(q.mismatchRemaining,0);assert.equal(r.wrongAnswers,1);
});

test('honest public-face memory solves all five pairs, preserves matched faces through mistakes and only then unlocks the outcome',()=>{
 for(const seed of [0,1,7,42,7025]){
  const r=game('pairs',seed),q=r.encounter!.pairs!,pilot=new QAPilot();assert.ok(q.faces.every(v=>v===null));const preserved=new Map<number,number>();
  for(let n=0;n<30*120&&r.encounter?.stage==='input';n++){
   pilot.runner(r);r.tick(1/120);assert.ok(q.open.length<=2);assert.ok(q.faces.filter((face,i)=>face!==null&&!q.matched[i]).length<=2);
   for(const [index,face]of preserved){assert.equal(q.matched[index],true);assert.equal(q.faces[index],face)}
   q.matched.forEach((matched,i)=>{if(matched)preserved.set(i,q.faces[i]!)});
   if(q.matchedPairs<5)assert.equal(r.encounter?.stage,'input');
  }
  assert.equal(r.encounter?.stage,'outcome');assert.equal(q.matchedPairs,5);assert.ok(q.matched.every(Boolean));assert.equal(preserved.size,10);assert.equal(r.selectPair(0),false);
 }
});

test('archived change targets are exactly solvable from the visible reusable coins and require three successful rounds',()=>{
 for(let seed=0;seed<64;seed++){
  const r=game('change',seed),q=r.encounter!.change!;assert.deepEqual(q.coins,[...CHANGE_COINS]);
  for(let round=0;round<3;round++){
   const possible=Array(q.target+1).fill(false);possible[0]=true;for(let value=1;value<=q.target;value++)possible[value]=q.coins.some(coin=>coin<=value&&possible[value-coin]);assert.ok(possible[q.target]);
   const previous=q.target;solveChange(r);assert.equal(q.rounds,round+1);
   if(round<2){assert.equal(r.encounter?.stage,'input');r.tick(.35);assert.notEqual(q.target,previous);assert.equal(q.total,0);assert.deepEqual(q.selected,[])}
  }
  assert.equal(r.encounter?.stage,'outcome');assert.equal(q.rounds,3);assert.equal(r.wrongAnswers,0);
 }
});

test('archived change overshoot and incorrect checks reset only the current round, queue one penalty each, and guard spam while feedback is visible',()=>{
 const r=game('change'),e=r.encounter!,q=e.change!;const target=q.target;
 while(q.total<=q.target&&q.feedback===0)r.selectChangeCoin(3);
 assert.equal(q.lastResult,'wrong');assert.equal(e.failures,1);assert.equal(r.doorWait,1);assert.equal(r.checkChange(),false);assert.equal(r.selectChangeCoin(0),false);assert.equal(r.clearChangeCoins(),false);assert.equal(e.failures,1);
 const frozen=JSON.stringify(q);r.tick(0);assert.equal(JSON.stringify(q),frozen);r.tick(.55);assert.equal(q.target,target);assert.equal(q.total,0);assert.equal(q.rounds,0);
 assert.equal(r.checkChange(),false);assert.equal(e.failures,2);assert.equal(r.doorWait,2);r.tick(.55);assert.ok(r.selectChangeCoin(0));assert.ok(r.clearChangeCoins());assert.equal(q.total,0);assert.equal(r.doorWait,2);
 solveChange(r);r.tick(.35);assert.equal(q.rounds,1);assert.equal(r.checkChange(),false);r.tick(.55);assert.equal(q.rounds,1,'earlier correct rounds remain complete');
});

test('archived parcels have six clearly labeled items across all bins; wrong choices retry the same item and only six correct choices clear',()=>{
 const r=game('parcels'),e=r.encounter!,q=e.parcels!;assert.equal(q.items.length,6);assert.equal(new Set(q.items.map(p=>p.id)).size,6);assert.deepEqual([...new Set(q.items.map(p=>p.bin))].sort(),[...PARCEL_BINS].sort());for(const item of q.items){assert.ok(item.label.en&&item.label.zh)}
 const first=q.items[0],wrong=PARCEL_BINS.find(bin=>bin!==first.bin)!;assert.equal(r.chooseParcel(wrong),false);assert.equal(q.index,0);assert.equal(q.items[0],first);assert.equal(e.failures,1);assert.equal(r.doorWait,1);assert.equal(r.chooseParcel(first.bin),false);assert.equal(r.chooseParcel('unknown' as ParcelBin),false);assert.equal(e.failures,1);
 const paused=JSON.stringify(q);r.tick(0);assert.equal(JSON.stringify(q),paused);r.tick(.45);
 for(let i=0;i<6;i++){assert.ok(r.chooseParcel(q.items[q.index].bin));assert.equal(q.index,i+1);if(i<5){assert.equal(e.stage,'input');r.tick(.25)}}assert.equal(e.stage,'outcome');assert.equal(r.chooseParcel('book'),false);
});

test('new-game input guards and the shared race deadline stay real, without hidden auto-completion',()=>{
 for(const type of ['pairs','dalgona','needle'] as const){const r=game(type),state=JSON.stringify(r.encounter);assert.equal(r.selectPair(-1),false);assert.equal(r.selectChangeCoin(99),false);assert.equal(r.chooseParcel('invalid' as ParcelBin),false);assert.equal(JSON.stringify(r.encounter),state);r.elapsed=r.duration-.01;r.remaining=.01;r.tick(.02);assert.equal(r.mode,'lost');assert.equal(r.remaining,0);assert.equal(r.encounter?.stage,'input')}
});

test('sorting feedback is explicit, temporary and cleared by a swap; positions never lock automatically',()=>{
 const r=new RunnerV2(7025);r.beginStair('sort');const q=r.itemOrder!;assert.equal(q.lastCheck,'none');assert.equal(q.checkFeedback,0);assert.ok(q.order.every((id,i)=>id!==q.answer[i]));r.tick(.5);assert.ok(q.locked.every(v=>!v));
 assert.equal(r.checkItemOrder(),false);assert.equal(q.lastCheck,'none');assert.equal(q.checkFeedback,2.5);const wrong=r.wrongAnswers;r.tick(0);assert.equal(q.checkFeedback,2.5);r.tick(2.499);assert.ok(q.checkFeedback>0);r.tick(.001);assert.equal(q.checkFeedback,0);
 r.checkItemOrder();const afterCheck=r.wrongAnswers;assert.equal(afterCheck,wrong+1);r.selectItem(0);r.selectItem(1);assert.equal(q.checkFeedback,0);assert.ok(q.locked.every(v=>!v));assert.equal(r.wrongAnswers,afterCheck);
 // Deliberately place exactly one correct item; checking is the only reveal.
 q.order=[...q.answer.slice(1),q.answer[0]];[q.order[0],q.order[4]]=[q.order[4],q.order[0]];assert.ok(q.locked.every(v=>!v));assert.equal(r.checkItemOrder(),true);assert.equal(q.lastCheck,'some');assert.equal(q.locked.filter(Boolean).length,1);assert.equal(r.checkItemOrder(),false);assert.equal(q.lastCheck,'no-new');assert.equal(q.checkFeedback,2.5);
 q.order=[...q.answer];r.tick(.1);assert.equal(q.locked.filter(Boolean).length,1);assert.equal(r.checkItemOrder(),true);assert.equal(q.lastCheck,'all');assert.equal(q.locked.filter(Boolean).length,5);
});

test('only sausage-vendor extends the frozen opening story to two readable3.2-second turns',()=>{
 assert.equal(encounterStorySeconds('sausage-vendor'),6.4);for(const npc of RUNNER_ENCOUNTERS.filter(n=>n.id!=='sausage-vendor'))assert.equal(encounterStorySeconds(npc.id),4);
 let r:RunnerV2|null=null;for(let seed=0;seed<100;seed++){const candidate=new RunnerV2(seed);candidate.obstacles=[];candidate.distance=2449;candidate.tick(1/680);if(candidate.encounter?.kind==='sausage-vendor'){r=candidate;break}}assert.ok(r);const before=r.elapsed;r.tick(.65);assert.equal(r.encounter?.stage,'story');close(r.encounter!.remaining,6.4);r.tick(6.399);assert.equal(r.encounter?.stage,'story');r.tick(.001);assert.equal(r.encounter?.stage,'instructions');close(r.elapsed,before);
});
