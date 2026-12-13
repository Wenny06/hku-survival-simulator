import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,RUNNER_ENCOUNTERS,ENCOUNTER_GAMES,RUNNER_CONFIG,encounterStorySeconds} from '../src/game/runner-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {ENCOUNTER_ARRIVALS,arrivalBeat,ARRIVAL_DIALOGUE_SECONDS,renderArrivalBubble,encounterNPCKey} from '../src/event-arrival-v53.ts';
import {ENCOUNTER_CONVERSATIONS,encounterDialogueBeat} from '../src/dialogue-v52.ts';

const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('eleven event stories still sample exactly three distinct incidents and three of the nine minigames per race',()=>{
 const ids=RUNNER_ENCOUNTERS.map(e=>e.id);assert.equal(ids.length,11);assert.equal(new Set(ids).size,11);assert.ok(ids.includes('janitor'));assert.ok(ids.includes('lost-kitten'));
 assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);
 const seen=new Set<string>(),games=new Set<string>();
 for(let seed=1;seed<=32;seed++){
  const r=new RunnerV2(seed),pilot=new QAPilot();for(let i=0;i<24000&&r.mode!=='won'&&r.mode!=='lost';i++){pilot.runner(r);r.tick(1/120)}
  assert.equal(r.mode,'won',`seed ${seed}`);assert.equal(r.encounterHistory.length,3);assert.equal(new Set(r.encounterHistory).size,3);assert.equal(new Set(r.encounterGameHistory).size,3);
  for(const id of r.encounterHistory){assert.ok(ids.includes(id));seen.add(id)}for(const game of r.encounterGameHistory)games.add(game);
 }
 assert.deepEqual([...seen].sort(),[...ids].sort());assert.deepEqual([...games].sort(),[...ENCOUNTER_GAMES].sort());
 for(const id of ['janitor','lost-kitten'])assert.equal(RUNNER_ENCOUNTERS.find(e=>e.id===id)?.helper,true);
});
test('all eleven opening conversations are NPC first and player second, localized and short enough for two readable turns',()=>{
 assert.equal(ARRIVAL_DIALOGUE_SECONDS,4);assert.equal(RUNNER_CONFIG.eventStoryTime,ARRIVAL_DIALOGUE_SECONDS);
 assert.deepEqual(Object.keys(ENCOUNTER_ARRIVALS).sort(),RUNNER_ENCOUNTERS.map(e=>e.id).sort());
 for(const definition of RUNNER_ENCOUNTERS){
  const duration=encounterStorySeconds(definition.id),half=duration/2;
  const first=arrivalBeat(definition.id,0,'Luna'),before=arrivalBeat(definition.id,half-.001,'Luna'),second=arrivalBeat(definition.id,half,'Luna'),end=arrivalBeat(definition.id,duration,'Luna');
  assert.equal(first.side,'right');assert.equal(before.index,0);assert.equal(second.side,'left');assert.equal(second.index,1);assert.equal(second.name.en,'Luna');assert.equal(second.name.zh,'Luna');assert.equal(end.progress,1);
  for(const line of [first.line,second.line]){assert.ok(line.en&&line.zh);assert.ok(line.en.length<=(definition.id==='sausage-vendor'?80:65),definition.id);assert.ok(line.zh.length<=(definition.id==='sausage-vendor'?35:30),definition.id)}
  assert.notDeepEqual(first.line,second.line);assert.ok(ENCOUNTER_CONVERSATIONS[definition.id]);
 }
 assert.equal(arrivalBeat('unknown',NaN,'Matthew').index,0);
 assert.equal(encounterNPCKey('janitor'),'v53-event-janitor');assert.equal(encounterNPCKey('lost-kitten'),'v53-event-lost-kitten');assert.equal(encounterNPCKey('travel-card'),'v2-event-books');assert.equal(encounterNPCKey('grandmother',true),'v3-grandmother-helped');assert.equal(encounterNPCKey('grandmother'),'v2-event-grandmother');
 assert.equal(encounterDialogueBeat('janitor',0,'U10','Luna').portraitKey,'v53-event-janitor');assert.equal(encounterDialogueBeat('lost-kitten',0,'M01','Matthew').portraitKey,'v53-event-lost-kitten');
});
test('four-second opening exchange freezes the race, rejects game input, then preserves the existing instruction period',()=>{
 const r=new RunnerV2(7);r.obstacles=[];r.distance=2449;r.tick(1/680);const time=r.elapsed,race=r.remaining,x=r.distance;r.encounter!.kind='assignment';
 r.tick(.65);assert.equal(r.encounter?.stage,'story');close(r.encounter!.remaining,4);assert.equal(r.pressEncounter('KeyX'),false);
 r.tick(1.999);assert.equal(arrivalBeat(r.encounter!.kind,4-r.encounter!.remaining,'Matthew').index,0);close(r.elapsed,time);close(r.remaining,race);
 r.tick(.001);assert.equal(arrivalBeat(r.encounter!.kind,4-r.encounter!.remaining,'Matthew').index,1);
 r.tick(1.999);assert.equal(r.encounter?.stage,'story');r.tick(.001);assert.equal(r.encounter?.stage,'instructions');close(r.encounter!.remaining,3.75);close(r.elapsed,time);close(r.remaining,race);close(r.distance,x);
});
test('arrival UI is a clamped non-modal speech bubble with safe copy and no VN or reading panel',()=>{
 const markup=renderArrivalBubble({side:'right',name:'<Guard>',line:'"Help" & please',hero:{x:-50,y:160},npc:{x:2000,y:-5},turn:0});
 assert.match(markup,/class="arrival-bubble-v53 arrival-bubble-right"/);assert.match(markup,/data-arrival-turn="0"/);assert.match(markup,/aria-label="&lt;Guard&gt;"/);assert.match(markup,/&quot;Help&quot; &amp; please/);assert.match(markup,/--arrival-x:916;/);assert.match(markup,/--arrival-y:184;/);assert.doesNotMatch(markup,/vn52|event-reading|aria-modal|<button|<script/);
 const left=renderArrivalBubble({side:'left',name:'Matthew',line:'Ready.',hero:{x:0,y:2000},npc:{x:500,y:400},turn:1});assert.match(left,/--arrival-x:24;/);assert.match(left,/--arrival-y:384;/);
});
