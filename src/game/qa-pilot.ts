import type {AlarmModel,MetroModel} from './commute-v2.ts';import {METRO_WALLS,circleRect} from './commute-v2.ts';import type {RunnerV2} from './runner-v2.ts';import {BOSS_AVATAR,type AssignmentBoss} from './boss.ts';import {ANT_START_SECONDS,antScaleAt,isPassiveSkill} from './skills.ts';import type {ClassroomV2} from './classroom-v2.ts';import {dalgonaPoint,needleCanFire} from './precision-incidents-v77.ts';
/** Dev rehearsal drives ordinary game actions; it cannot set scores, time or outcomes. */
export class QAPilot{
 private pairMemory=new Map<number,number>();private pairRunner:RunnerV2|null=null;private traceAt=0;private traceProgress=0;private traceAttempt=0;
 path:Array<{x:number;y:number}>=[];lastMetro:MetroModel|null=null;lastTap=-1;lastEncounter=-1;lastEncounterId='';lastPiece=-1;memory:string[]=[];
 alarm(a:AlarmModel,dt:number){if(a.mode==='escape')a.escapeTap(a.nextEscapeSide);if(a.stage==='warning'&&a.stageTime>=a.timing.tracking||a.stage==='press')a.move(a.target>510?-1:1,dt)}
 metro(m:MetroModel,dt:number){if(this.lastMetro!==m){this.lastMetro=m;this.path=this.findPath(m)}while(this.path.length&&Math.hypot(m.x-this.path[0].x,m.y-this.path[0].y)<9)this.path.shift();const p=this.path[0]||{x:1056,y:120};m.tick(dt,p.x-m.x,p.y-m.y)}
 findPath(m:MetroModel){const step=24,start={x:Math.round(m.x/step),y:Math.round(m.y/step)},queue=[start],seen=new Map<string,string|null>([[start.x+','+start.y,null]]);let found='';while(queue.length){const n=queue.shift()!,k=n.x+','+n.y;if(n.x===44&&n.y===5){found=k;break}for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=n.x+dx,y=n.y+dy,nk=x+','+y,px=x*step,py=y*step,minY=px>1021&&px<1106?86:139;if(x<2||x>51||y<3||y>27||py<minY||seen.has(nk)||METRO_WALLS.some(q=>circleRect(px,py,19,q)))continue;seen.set(nk,k);queue.push({x,y})}}if(!found)throw Error('Metro not reachable');const out=[];while(found){const[x,y]=found.split(',').map(Number);out.unshift({x:x*step,y:y*step});found=seen.get(found)||''}return out}
 runner(r:RunnerV2){if(this.pairRunner!==r){this.pairRunner=r;this.pairMemory.clear();this.lastEncounterId='';this.lastEncounter=-Infinity;this.lastTap=-Infinity;this.lastPiece=-Infinity;this.memory=[];this.traceAt=0;this.traceProgress=0;this.traceAttempt=0}if(r.mode==='run'){const o=r.obstacles.find(o=>!o.hit&&o.x>=r.distance);if(o&&o.x-r.distance<(r.floor===3?80:270))r.jump()}
  if(r.mode==='encounter'&&r.encounter){const e=r.encounter;if(e.stage==='preview')this.memory=[...e.sequence];if(e.id!==this.lastEncounterId){this.lastEncounter=-Infinity;this.lastEncounterId=e.id;this.pairMemory.clear();this.traceProgress=0;this.traceAttempt=0}
   if(e.game==='pairs'&&e.pairs)e.pairs.faces.forEach((face,index)=>{if(face!==null)this.pairMemory.set(index,face)});
   if(e.stage==='input'&&e.game==='dalgona'&&e.dalgona){const q=e.dalgona;if(q.broken)r.retryDalgona();else if(q.attempt!==this.traceAttempt||!q.tracking){this.traceAttempt=q.attempt;this.traceProgress=0;this.traceAt=r.modeTime;const p=dalgonaPoint(q.shape,0);r.startDalgonaTrace(p.x,p.y)}else{this.traceProgress+=Math.max(0,Math.min(.05,r.modeTime-this.traceAt))/6;this.traceAt=r.modeTime;const p=dalgonaPoint(q.shape,this.traceProgress);r.moveDalgonaTrace(p.x,p.y)}}
   if(e.stage==='input'&&e.game==='needle'&&e.needle){if(needleCanFire(e.needle))r.fireNeedle()}
   if(e.stage==='input'&&e.game==='balance'&&e.balance){const error=-e.balance.position*2-e.balance.velocity;r.setBalanceDirection(error>.025?1:error<-.025?-1:0)}
   if(e.stage==='input'&&e.game==='timing'&&e.timing&&e.timing.armed&&e.timing.position>e.timing.windowStart+.01&&e.timing.position<e.timing.windowEnd-.01)r.tapTiming();
   if(e.stage==='input'&&r.modeTime-this.lastEncounter>.18){if(e.game==='rps')r.chooseRPS('rock');else if(e.game==='match'){const move=r.availableMatchMoves[0];if(move){if(e.match?.selected===null)r.selectMatch(move[0]);else r.selectMatch(move[1])}}else if(e.game==='pairs'&&e.pairs){const q=e.pairs;if(q.mismatchRemaining<=0){let target=-1;if(q.open.length===1){const first=q.open[0],face=this.pairMemory.get(first);target=[...this.pairMemory].find(([index,value])=>index!==first&&!q.matched[index]&&value===face)?.[0]??-1}else{for(const [index,face]of this.pairMemory){if(q.matched[index])continue;const mate=[...this.pairMemory].find(([other,value])=>other!==index&&!q.matched[other]&&value===face);if(mate){target=index;break}}}if(target<0)target=q.matched.findIndex((matched,index)=>!matched&&!q.open.includes(index)&&!this.pairMemory.has(index));if(target<0)target=q.matched.findIndex((matched,index)=>!matched&&!q.open.includes(index));if(target>=0)r.selectPair(target)}}else if(String(e.game)==='change'&&e.change){const q=e.change;if(q.feedback<=0){if(q.total===q.target)r.checkChange();else{let index=q.coins.length-1;while(index>0&&q.coins[index]>q.target-q.total)index--;r.selectChangeCoin(index)}}}else if(String(e.game)==='parcels'&&e.parcels&&e.parcels.feedback<=0){const item=e.parcels.items[e.parcels.index];if(item)r.chooseParcel(item.bin)}else if(e.game==='keys'||e.game==='memory')r.pressEncounter(e.game==='memory'?this.memory[e.index]:e.sequence[e.index]);this.lastEncounter=r.modeTime}}
  if(r.mode==='escalator'&&r.elapsed-this.lastTap>.18){if(r.football){if(!r.football.pending&&!r.challengeFeedback)r.submitShot((['left','center','right'] as const)[r.football.attempts%3])}else if(r.stairType==='palette'&&r.palette){if(!r.palette.pending)r.answerPalette(r.palette.question.answerId)}else if(r.math)r.answerMath(r.math.choices.indexOf(r.math.answer));else if(r.ip)r.answerIP(r.ip.answerId);else if(r.itemOrder){const q=r.itemOrder,i=q.order.findIndex((id,n)=>!q.locked[n]&&id!==q.answer[n]);if(i>=0){if(q.selected===null)r.selectItem(i);else r.selectItem(q.order.indexOf(q.answer[q.selected]))}else r.checkItemOrder()}this.lastTap=r.elapsed}
  if(r.mode==='puzzle'&&r.elapsed-this.lastPiece>.3){const next=r.puzzle.pieces.find(p=>!r.puzzle.placed.includes(p));if(next!==undefined){if(r.puzzle.selected===next)r.placePiece(next);else r.selectPiece(next)}this.lastPiece=r.elapsed}
 }
 classroom(c:ClassroomV2){
  if(c.mode==='quiz'&&c.quiz)c.answer(c.quiz.correctId);if(c.mode!=='playing')return;
  if(c.decision){const action=c.decision.npcActions.find(a=>!c.blockedActions.includes(a))||c.decision.options.find(o=>!c.blockedActions.includes(o.action))?.action;if(action)c.selectAction(action)}
  else if(c.professor==='teaching'){
   if(c.activeAction==='eat')return;
   if(c.stamina<80&&c.professorRemaining>1.5&&c.energy>35&&!(c.remaining<6&&c.stamina>25))c.selectAction('eat');
   else if(c.activeAction!=='sleep')c.selectAction('sleep');
  }else if(c.professor==='looking'&&(c.activeAction==='sleep'||c.activeAction==='eat'))c.selectAction(c.activeAction);
 }
 boss(b:AssignmentBoss){
  if(isPassiveSkill(b.skill)&&b.elapsed>=ANT_START_SECONDS){this.antBoss(b);return}
  if(b.elapsed>20&&!b.skillUsed)b.useSkill();
  let best={x:b.x,y:b.y,score:-Infinity};
  for(let y=475;y<=650;y+=35)for(let x=55;x<1240;x+=35){
   let clearance=400;for(const w of b.hazards){const arrival=(y-30-w.y)/w.vy;if(arrival<-.2||arrival>1.2)continue;const dx=Math.abs(x-(w.x+w.vx*Math.max(0,arrival)))-w.w/2;clearance=Math.min(clearance,dx)}
   const score=clearance-Math.hypot(x-b.x,y-b.y)*.025;if(score>best.score)best={x,y,score};
  }b.moveTo(best.x,best.y);
 }
 private antBoss(b:AssignmentBoss){
  const avatar=b.avatar;let best={x:b.x,y:b.y,score:-Infinity};
  for(let y=475;y<=650;y+=35)for(let x=55;x<1240;x+=35){
   let clearance=400;
   for(const w of b.hazards){
    let arrival=(y-avatar.centerOffset-w.y)/w.vy;
    // The foot stays at y while its collision center moves down as it shrinks.
    // Forecast that future center instead of aiming at the normal-sized torso.
    if(arrival>0)arrival=(y-BOSS_AVATAR.centerOffset*antScaleAt(b.elapsed+arrival)-w.y)/w.vy;
    if(arrival<-.2||arrival>1.2)continue;
    const future=Math.max(0,arrival),radius=BOSS_AVATAR.radius*antScaleAt(b.elapsed+future);
    const dx=Math.abs(x-(w.x+w.vx*future))-w.w*.35-radius;
    clearance=Math.min(clearance,dx);
   }
   const score=clearance-Math.hypot(x-b.x,y-b.y)*.025;if(score>best.score)best={x,y,score};
  }
  b.moveTo(best.x,best.y);
 }
}
