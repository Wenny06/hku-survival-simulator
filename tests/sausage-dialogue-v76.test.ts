import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS,ROUTES,type StudentId} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {RunnerV2,RUNNER_ENCOUNTERS,RUNNER_CONFIG,encounterStorySeconds} from '../src/game/runner-v2.ts';
import {arrivalBeat,encounterNPCKey,ENCOUNTER_ARRIVALS,renderArrivalBubble} from '../src/event-arrival-v53.ts';
import {SAUSAGE_VENDOR_QUOTES_V76,ENCOUNTER_CONVERSATIONS,encounterDialogueBeat,ENCOUNTER_DIALOGUE_SECONDS} from '../src/dialogue-v52.ts';
const KIND='sausage-vendor';
const students:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];

test('the sausage vendor delivers all three exact requested lines through actual opening and outcome turns',()=>{
 assert.deepEqual(SAUSAGE_VENDOR_QUOTES_V76,['规矩不能坏，吃了不烧心','先把规矩立住，路才能越走越宽','不怕亏钱么？怕。更怕账本理不清']);
 const opening=arrivalBeat(KIND,0,'Matthew'),outcome=encounterDialogueBeat(KIND,0,'M01','Matthew');
 assert.equal(opening.name.zh,'烤肠大爷');assert.equal(outcome.name.zh,'烤肠大爷');assert.equal(opening.side,'right');assert.equal(outcome.side,'right');
 for(const line of SAUSAGE_VENDOR_QUOTES_V76.slice(0,2))assert.ok(opening.line.zh.includes(line));
 assert.equal(outcome.line.zh,SAUSAGE_VENDOR_QUOTES_V76[2]);assert.match(outcome.line.en,/ledger/);
 assert.equal(encounterNPCKey(KIND),'v76-event-sausage-vendor');assert.equal(encounterNPCKey(KIND,true),'v76-event-sausage-vendor');assert.equal(outcome.portraitKey,'v76-event-sausage-vendor');
 assert.equal(ENCOUNTER_ARRIVALS[KIND].npcLine,opening.line);assert.equal(ENCOUNTER_CONVERSATIONS[KIND].npcLine,outcome.line);
});

test('the longer vendor opening is readable, pauses on simulation time and leaves every prior event duration unchanged',()=>{
 assert.equal(encounterStorySeconds(KIND),6.4);assert.equal(RUNNER_CONFIG.eventStoryTime,4);assert.equal(ENCOUNTER_DIALOGUE_SECONDS,4.8);
 for(const e of RUNNER_ENCOUNTERS)if(e.id!==KIND)assert.equal(encounterStorySeconds(e.id),4,e.id);
 assert.equal(arrivalBeat(KIND,3.199,'Matthew').index,0);assert.equal(arrivalBeat(KIND,3.2,'Matthew').index,1);assert.equal(arrivalBeat(KIND,6.4,'Matthew').progress,1);
 let model:RunnerV2|undefined;
 for(let seed=1;seed<=500;seed++){const candidate=new RunnerV2(seed);candidate.obstacles=[];candidate.distance=2449;candidate.tick(1/680);if(candidate.encounter?.kind===KIND){model=candidate;break}}
 assert.ok(model,'vendor remains reachable through ordinary random incident sampling');
 model.tick(.65);assert.equal(model.encounter?.stage,'story');assert.equal(model.encounter!.remaining,6.4);
 const time=model.elapsed,race=model.remaining,snapshot=JSON.stringify(model.encounter);
 model.tick(0);assert.equal(JSON.stringify(model.encounter),snapshot);
 model.tick(3.2);assert.equal(model.encounter?.stage,'story');assert.equal(arrivalBeat(KIND,6.4-model.encounter!.remaining,'Matthew').side,'left');assert.equal(model.elapsed,time);assert.equal(model.remaining,race);
 model.tick(3.2);assert.equal(model.encounter?.stage,'instructions');assert.equal(model.encounter!.remaining,RUNNER_CONFIG.eventInstructionTime);assert.equal(model.elapsed,time);assert.equal(model.remaining,race);
});

test('both routes and all fourteen student identities retain the NPC-first selected-player reply and portrait',()=>{
 assert.equal(students.length,14);
 for(const route of ROUTES)for(const student of students){const name=FIXED_CAST.find(s=>s.id===student)?.en||student;
  const arrival=arrivalBeat(KIND,3.2,name),outcome=encounterDialogueBeat(KIND,2.4,student,name);
  for(const beat of [arrival,outcome]){assert.equal(beat.side,'left',route+'/'+student);assert.equal(beat.name.zh,name);assert.equal(beat.name.en,name);assert.ok(beat.line.zh&&beat.line.en)}
  assert.match(outcome.line.zh,/出勤账/);assert.equal(outcome.portraitKey,`v52-portrait-${student}-happy`);
  const html=renderArrivalBubble({side:'right',name:'烤肠大爷',line:arrivalBeat(KIND,0,name).line.zh,hero:{x:300,y:460},npc:{x:485,y:440},turn:0});
  assert.match(html,/aria-label="烤肠大爷"/);assert.match(html,/arrival-bubble-right/);assert.doesNotMatch(html,/aria-modal|vn52|<button/);
 }
});
