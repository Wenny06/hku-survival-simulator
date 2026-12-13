import {readFileSync,writeFileSync} from 'node:fs';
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
const result={version:'5.5',scope:'Ordinary-input MODEL regression only. No browser, manual play, pixel-layout or audible-output verification claimed. No prior audit file rewritten.',step:1/120,flowCount:runs.length,allFiveChaptersWon:true,standard:runs.filter(r=>!r.assisted).length,assisted:runs.filter(r=>r.assisted).length,parameters:{timingWindow:TIMING_WINDOW,timingWindowWidth:TIMING_WINDOW.end-TIMING_WINDOW.start,timingSpeeds:TIMING_SPEEDS,assistedTimingSpeeds:TIMING_SPEEDS.map((_,i)=>timingPointerSpeed(i,true)),balance:balanceParameters(),assistedBalance:balanceParameters(true),raceSeconds:RUNNER_CONFIG.duration,openingSeconds:RUNNER_CONFIG.eventStoryTime,instructionSeconds:RUNNER_CONFIG.eventInstructionTime},sampledGames:[...games].sort(),sampledStories:[...stories].sort(),demonstrations:demoTiming,runs};
writeFileSync('docs/qa-v55-rules.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({flows:runs.length,allFiveChaptersWon:true,standard:result.standard,assisted:result.assisted,games:games.size,stories:stories.size,demonstrations:demoTiming}));
