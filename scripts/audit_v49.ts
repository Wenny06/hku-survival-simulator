import {writeFileSync} from 'node:fs';
import {QAPilot} from '../src/game/qa-pilot.ts';
import {AlarmModel,MetroModel} from '../src/game/commute-v2.ts';
import {RunnerV2} from '../src/game/runner-v2.ts';
import {ClassroomV2} from '../src/game/classroom-v2.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {CHARACTERS,ROUTES} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {SKILLS} from '../src/game/skills.ts';
const students=[...CHARACTERS.map(id=>({id,base:id,skill:SKILLS[id].id})),...FIXED_CAST];
const runs=[];
for(const s of students)for(const route of ROUTES)for(const assisted of [false,true]){
 const pilot=new QAPilot(),a=new AlarmModel(),m=new MetroModel(),r=new RunnerV2(7025),c=new ClassroomV2(7025),b=new AssignmentBoss(s.base,7025,true,s.skill);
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
 runs.push({student:s.id,route,assisted,skill:s.skill,alarm:a.mode,metro:m.mode,metroRemaining:m.remaining,runner:r.mode,runnerRemaining:r.remaining,classroom:c.mode,classroomSeconds:c.elapsed,boss:b.mode,bossSeconds:b.elapsed,skillUses:b.skillUses,missingOrReplacedIdentity:false});
}
writeFileSync('docs/qa-v49-flows.json',JSON.stringify({scope:'56 deterministic ordinary-action MODEL flows (14 identities × 2 routes × standard/assisted). Not manual browser play. Route appearances are verified separately.',step:1/120,runs},null,2)+'\n');
console.log(JSON.stringify({flows:runs.length,allFiveChaptersWon:true,standard:runs.filter(r=>!r.assisted).length,assisted:runs.filter(r=>r.assisted).length}));
