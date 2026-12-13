import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {AlarmModel,MetroModel} from '../src/game/commute-v2.ts';
import {RunnerV2,ENCOUNTER_GAMES,RUNNER_ENCOUNTERS,RUNNER_CONFIG,TIMING_WINDOW,TIMING_SPEEDS,timingPointerSpeed,balanceParameters} from '../src/game/runner-v2.ts';
import {ClassroomV2} from '../src/game/classroom-v2.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {CHARACTERS,ROUTES} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {SKILLS} from '../src/game/skills.ts';
import {configureIPCharacters,configureIPDistractors} from '../src/game/ip-bank.ts';
import {EncounterDemoPlayback,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';

const step=1/120;
const previousText=readFileSync('docs/qa-v57-rules.json','utf8'),previous=JSON.parse(previousText);
const baseline=previous.parameters.balance as Record<keyof ReturnType<typeof balanceParameters>,number>;
function balance(seed:number,assisted=false){const r=new RunnerV2(seed);r.assisted=assisted;r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='balance';r.tick(.65+RUNNER_CONFIG.eventStoryTime+RUNNER_CONFIG.eventInstructionTime);return r}
const direction=(position:number,velocity:number)=>{const error=-position*2-velocity;return error>.035?1:error<-.035?-1:0};
function feedback(seed:number,interval:number,assisted=false){
 const r=balance(seed,assisted);let at=0,next=0;
 for(;at<12&&r.encounter!.stage!=='outcome';at+=step){if(at>=next){const q=r.encounter!.balance!;r.setBalanceDirection(direction(q.position,q.velocity));next=at+interval}r.tick(step)}
 return{won:r.encounter!.stage==='outcome',seconds:at,failures:r.encounter!.failures};
}
/** Independent numerical replay of V58's recorded force equation (the V57 balance parameters were retained through V58). It starts
 * from the same seeded rail state, never changes production constants, and is
 * cross-checked against the live current model below before comparing V58. */
function replay(seed:number,interval:number,p:Record<keyof ReturnType<typeof balanceParameters>,number>){
 const q={...balance(seed).encounter!.balance!};let at=0,next=0,control=0,acted=false;
 for(;at<12;at+=step){
  if(at>=next){control=direction(q.position,q.velocity);acted ||= control!==0;next=at+interval}
  q.age+=step;const breeze=Math.sin(q.age*2.25+q.wind)*p.wind+Math.sin(q.age*5.1+q.wind*1.7)*p.gust+Math.sin(q.age*.9+q.wind*.65)*p.bias;
  q.velocity=(q.velocity+(control*p.steering+breeze)*step)*Math.exp(-p.damping*step);q.position+=q.velocity*step;
  if(Math.abs(q.position)>1)return{won:false,seconds:at+step,failures:1};
  q.progress=Math.max(0,Math.min(p.target,q.progress+(acted&&Math.abs(q.position)<=p.steadyLimit?step:-step*p.decay)));
  if(q.progress>=p.target-1e-9)return{won:true,seconds:at+step,failures:0};
 }
 return{won:false,seconds:at,failures:0};
}
function summarize(results:Array<ReturnType<typeof feedback>>){const won=results.filter(r=>r.won);return{seeds:results.length,wins:won.length,failures:results.reduce((sum,r)=>sum+r.failures,0),averageWinSeconds:won.reduce((sum,r)=>sum+r.seconds,0)/won.length,slowestWinSeconds:Math.max(...won.map(r=>r.seconds))}}
const correctionIntervals=[.15,.25,.3,.4,.5],correctionSamples=correctionIntervals.map(interval=>{
 const live=[],old=[];
 for(let seed=1;seed<=100;seed++){
  const current=feedback(seed,interval),replicated=replay(seed,interval,balanceParameters());
  assert.equal(current.won,replicated.won);assert.equal(current.failures,replicated.failures);assert.ok(Math.abs(current.seconds-replicated.seconds)<step/2,'independent replay matches live completion');
  live.push(current);old.push(replay(seed,interval,baseline));
 }
 const current=summarize(live),v58=summarize(old);assert.ok(current.wins>=v58.wins);assert.ok(current.averageWinSeconds<v58.averageWinSeconds);
 return{correctionSeconds:interval,current,v58};
});
const assisted=summarize(Array.from({length:100},(_,i)=>feedback(i+1,.15,true)));
assert.equal(assisted.wins,100);assert.equal(assisted.failures,0);
const gestures=['idle','tap','left','right'].map(gesture=>{
 let wins=0;
 for(let seed=1;seed<=100;seed++){
  const r=balance(seed);if(gesture!=='idle')r.setBalanceDirection(gesture==='left'?-1:gesture==='right'?1:r.encounter!.balance!.position>0?-1:1);
  if(gesture==='tap'){r.tick(.12);r.setBalanceDirection(0)}
  for(let at=0;at<12&&r.encounter!.stage!=='outcome';at+=step)r.tick(step);
  if(r.encounter!.stage==='outcome')wins++;
 }
 if(gesture!=='tap')assert.equal(wins,0,gesture+' must not win');return{gesture,seeds:100,wins,observationSeconds:12};
});
for(let seed=1;seed<=32;seed++){
 const r=new RunnerV2(seed);r.beginStair();r.consumeEvents();const q=r.itemOrder!;
 for(let i=0;i<q.order.length;i++)if(q.order[i]!==q.answer[i]){assert.ok(r.selectItem(i));assert.ok(r.selectItem(q.order.indexOf(q.answer[i])))}
 assert.deepEqual(q.order,q.answer);assert.equal(q.checks,0);assert.equal(q.targetProgress,0);assert.deepEqual(q.locked,[false,false,false,false,false]);assert.equal(r.consumeEvents().some(e=>e.startsWith('sort:')),false);
 r.tick(1);assert.equal(r.climbProgress,0);assert.ok(r.checkItemOrder());assert.equal(q.checks,1);assert.equal(q.targetProgress,100);assert.deepEqual(q.locked,[true,true,true,true,true]);
}
for(const [current,old]of [[balanceParameters(),previous.parameters.balance],[balanceParameters(true),previous.parameters.assistedBalance]]){const {steadyLimit:now,...forces}=current,{steadyLimit:before,...oldForces}=old;assert.ok(now>before);assert.deepEqual(forces,oldForces)}assert.deepEqual(TIMING_WINDOW,previous.parameters.timingWindow);assert.deepEqual(TIMING_SPEEDS,previous.parameters.timingSpeeds);
const calibration={baselineFile:'docs/qa-v57-rules.json',baselineSHA256:createHash('sha256').update(previousText).digest('hex'),baselineMethod:'V58 retained V57 balance rules exactly. Those recorded parameters are replayed independently from identical seeded initial states; replay matched the current live model for every correction sample.',correctionSamples,assisted,gestures,change:{standardSteadyLimit:[previous.parameters.balance.steadyLimit,balanceParameters().steadyLimit],assistedSteadyLimit:[previous.parameters.assistedBalance.steadyLimit,balanceParameters(true).steadyLimit],allOtherBalanceParametersUnchanged:true,drawnRailWidthPercent:[previous.parameters.balance.steadyLimit*88,balanceParameters().steadyLimit*88],singleTapNote:'The wider requested green region deliberately permits a small number of correctly directed single corrections to coast through. Idle still never earns stability; force and timer settings were not raised to prevent lucky corrections.'},sorting:{seeds:32,fullySolvedSwapsDoNotRevealOrLock:true,explicitCheckLocksCorrectSlots:true,noAdditionalPenalty:true}};
const read=(f:string)=>JSON.parse(readFileSync('public/assets/'+f,'utf8'));
const cards=['v3/ip/manifest.json','v4/ip-expansion/manifest.json','v48/ip-heroes/manifest.json','v48/ip-toons/manifest.json'].flatMap(read);
configureIPCharacters(cards);configureIPDistractors(read('v3/ip/distractors.json'));
const students=[...CHARACTERS.map(id=>({id,base:id,skill:SKILLS[id].id})),...FIXED_CAST];
const runs=[],games=new Set<string>(),stories=new Set<string>();
for(const [studentIndex,s]of students.entries())for(const [routeIndex,route]of ROUTES.entries())for(const assisted of [false,true]){
 const seed=7025+studentIndex*97+routeIndex*31,pilot=new QAPilot(),a=new AlarmModel(),m=new MetroModel(),r=new RunnerV2(seed),c=new ClassroomV2(7025),b=new AssignmentBoss(s.base,7025,true,s.skill);
 for(const model of [a,m,r,c,b])model.assisted=assisted;m.remaining=m.duration;r.remaining=r.duration;
 for(const [id,model]of [['alarm',a],['metro',m],['runner',r],['classroom',c],['boss',b]] as const){
  for(let n=0;n<40000&&!['won','lost'].includes(model.mode);n++){
   if(id==='alarm'){pilot.alarm(a,1/120);a.tick(1/120)}
   if(id==='metro')pilot.metro(m,1/120);
   if(id==='runner'){pilot.runner(r);r.tick(1/120)}
   if(id==='classroom'){pilot.classroom(c);c.tick(1/120)}
   if(id==='boss'){pilot.boss(b);b.tick(1/120)}
  }
  if(model.mode!=='won')throw Error(`${s.id}/${route}/${assisted?'assisted':'standard'}/${id}: ${model.mode}`);
 }
 if(r.encounterHistory.length!==3||new Set(r.encounterHistory).size!==3||new Set(r.encounterGameHistory).size!==3)throw Error('Expected three distinct incidents');
 r.encounterHistory.forEach(x=>stories.add(x));r.encounterGameHistory.forEach(x=>games.add(x));
 runs.push({student:s.id,route,assisted,seed,skill:s.skill,alarm:a.mode,metro:m.mode,runner:r.mode,classroom:c.mode,boss:b.mode,runnerRemaining:r.remaining,runnerHits:r.hits,stories:r.encounterHistory,games:r.encounterGameHistory});
}
if(games.size!==ENCOUNTER_GAMES.length||stories.size!==RUNNER_ENCOUNTERS.length)throw Error('Missing sampled incident coverage');
const demoTiming=[];
for(const kind of ['balance','timing'] as const){const demo=new EncounterDemoPlayback(kind);let seconds=0;while(!demo.complete&&seconds<20){seconds+=1/120;demo.advanceTo(seconds)}if(!demo.complete||demo.encounter.failures||seconds+4.8>=DEMO_EVENT_DURATIONS[kind])throw Error('Demonstration cannot show both resolution turns');demoTiming.push({kind,completeAt:seconds,failures:demo.encounter.failures,clipSeconds:DEMO_EVENT_DURATIONS[kind],resolutionSeconds:4.8})}
const result={version:'5.9',scope:'Ordinary-input MODEL regression only. No browser, manual play, pixel-layout or audible-output verification claimed. No prior audit file rewritten.',step,flowCount:runs.length,allFiveChaptersWon:true,standard:runs.filter(r=>!r.assisted).length,assisted:runs.filter(r=>r.assisted).length,parameters:{timingWindow:TIMING_WINDOW,timingWindowWidth:TIMING_WINDOW.end-TIMING_WINDOW.start,timingSpeeds:TIMING_SPEEDS,assistedTimingSpeeds:TIMING_SPEEDS.map((_,i)=>timingPointerSpeed(i,true)),balance:balanceParameters(),assistedBalance:balanceParameters(true),raceSeconds:RUNNER_CONFIG.duration,openingSeconds:RUNNER_CONFIG.eventStoryTime,instructionSeconds:RUNNER_CONFIG.eventInstructionTime},calibration,sampledGames:[...games].sort(),sampledStories:[...stories].sort(),demonstrations:demoTiming,runs};
writeFileSync('docs/qa-v59-rules.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({flows:runs.length,allFiveChaptersWon:true,standard:result.standard,assisted:result.assisted,games:games.size,stories:stories.size,calibration,demonstrations:demoTiming}));
