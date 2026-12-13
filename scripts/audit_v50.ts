import {writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {AlarmModel,MetroModel} from '../src/game/commute-v2.ts';
import {RunnerV2,ENCOUNTER_GAMES} from '../src/game/runner-v2.ts';
import {ClassroomV2} from '../src/game/classroom-v2.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {CHARACTERS,ROUTES} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {SKILLS} from '../src/game/skills.ts';
import {configureIPCharacters,configureIPDistractors} from '../src/game/ip-bank.ts';

const read=(f:string)=>JSON.parse(readFileSync('public/assets/'+f,'utf8'));
const cards=['v3/ip/manifest.json','v4/ip-expansion/manifest.json','v48/ip-heroes/manifest.json','v48/ip-toons/manifest.json'].flatMap(read);
configureIPCharacters(cards);configureIPDistractors(read('v3/ip/distractors.json'));
const manifests=['manifest.json','v2/root-manifest.json','v2/scenes-manifest.json','v2/sleep-manifest.json','v3/scenes/manifest.json','v3/props/manifest.json','v3/bend/manifest.json','v4/interaction/manifest.json','v42/boss/manifest.json','v43/vitals/manifest.json','v44/eating/manifest.json','v45/loading/manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v49/motion-a/manifest.json','v49/motion-b/manifest.json','v49/journal/manifest.json','v50/scenes-cards/manifest.json','v50/icons-fx/manifest.json','v50/motion-a/manifest.json','v50/motion-b/manifest.json'];
const registry=manifests.flatMap(read);
for(const ip of cards)for(const kind of ['silhouette','reveal'])registry.push({key:'v3-ip-'+ip.id+'-'+kind,url:ip[kind+'Url'],width:320,height:400});
const keys=new Set(registry.map(a=>a.key));
if(keys.size!==registry.length)throw Error('Duplicate runtime image key');
if(registry.length!==1282)throw Error(`V5.0 expected1282 image entries, got${registry.length}`);
execFileSync('python',['-c',`import json,sys
from PIL import Image
for a in json.load(sys.stdin):
 with Image.open('public'+a['url']) as im:
  assert im.size==(a['width'],a['height']),a['key']
print('1282 runtime image paths and dimensions verified')`],{input:JSON.stringify(registry)});

const students=[...CHARACTERS.map(id=>({id,base:id,skill:SKILLS[id].id})),...FIXED_CAST];
const identityResources=students.map(s=>{
 const required=[...Array.from({length:12},(_,i)=>`v50-${s.id}-run${i}`),`char-${s.id}-front`,`char-${s.id}-portrait`,`v49-${s.id}-called`,...['down','up','left','right'].map(d=>`char-${s.id}-top_${d}0`),...['idle','notes','water','thinking','laptop','book'].map(p=>`char-${s.id}-class_${p}`)];
 for(const key of required)if(!keys.has(key))throw Error('Missing identity resource '+key);
 return{student:s.id,requiredKeys:required,runFrames:12,missing:[]};
});
const runs=[],sampledGames=new Set<string>();
for(const [studentIndex,s]of students.entries())for(const [routeIndex,route]of ROUTES.entries())for(const assisted of [false,true]){
 const seed=7025+studentIndex*97+routeIndex*31;
 const pilot=new QAPilot(),a=new AlarmModel(),m=new MetroModel(),r=new RunnerV2(seed),c=new ClassroomV2(7025),b=new AssignmentBoss(s.base,7025,true,s.skill);
 for(const model of [a,m,r,c,b])model.assisted=assisted;
 m.remaining=m.duration;r.remaining=r.duration;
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
 if(r.encounterGameHistory.length!==3||new Set(r.encounterGameHistory).size!==3)throw Error('Encounter sampling is not3 distinct: '+s.id);
 r.encounterGameHistory.forEach(game=>sampledGames.add(game));
 runs.push({student:s.id,route,assisted,runnerSeed:seed,skill:s.skill,alarm:a.mode,metro:m.mode,metroDuration:m.duration,metroRemaining:m.remaining,runner:r.mode,runnerDuration:r.duration,runnerRemaining:r.remaining,runnerHits:r.hits,wrongAnswers:r.wrongAnswers,stairPenalty:r.doorWait,incidentStories:r.encounterHistory,incidentGames:r.encounterGameHistory,facePiecesPlaced:r.puzzle.placed.length,classroom:c.mode,classroomSeconds:c.elapsed,boss:b.mode,bossSeconds:b.elapsed,skillUses:b.skillUses});
}
if(sampledGames.size!==ENCOUNTER_GAMES.length)throw Error('Regression seeds did not exercise all6 incident types');
writeFileSync('docs/qa-v50-flows.json',JSON.stringify({scope:'56 deterministic ordinary-action MODEL flows:14 identities ×2 routes × standard/assisted. Runner uses28 varying seeds with the actual36-card IP bank. Not manual browser play; image geometry is validated separately from visual quality.',step:1/120,imageRegistry:{entries:registry.length,uniqueKeys:keys.size,pathsAndDimensionsVerified:true,manifests},identityResources,incidentGamePool:[...ENCOUNTER_GAMES],sampledIncidentGames:[...sampledGames].sort(),runs},null,2)+'\n');
console.log(JSON.stringify({flows:runs.length,allFiveChaptersWon:true,identities:identityResources.length,standard:runs.filter(r=>!r.assisted).length,assisted:runs.filter(r=>r.assisted).length,images:registry.length,incidentGames:[...sampledGames].sort()}));
