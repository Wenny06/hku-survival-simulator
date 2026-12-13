import {RunnerV2,RUNNER_CONFIG,type EncounterGame,type RunnerV2Encounter} from './game/runner-v2.ts';
import {newIncidentRenderKey} from './incident-games-v76.ts';
import {dalgonaPoint,needleCanFire} from './game/precision-incidents-v77.ts';
import {STAIR_DEMO_SECONDS,type StairDemoKind} from './demo-stairs-v77.ts';
import {randomSeed} from './game/config.ts';
export const DEMO_EVENT_DURATIONS:Record<EncounterGame,number>={keys:8,memory:11,rps:8,match:13,balance:11,timing:10,pairs:15,dalgona:15,needle:16};
export const RUNNER_DEMO_JUMP_SECONDS=7;
export const RUNNER_DEMO_INTRO_SECONDS=RUNNER_DEMO_JUMP_SECONDS;
/** A grip asset already contains its clock. The released shot replaces it. */
export function alarmDemoClock(time:number){const released=time>=15.9,p=Math.max(0,Math.min(1,(time-15.9)/1.1));return{key:released?'prop-P01-1':'v4-alarm-grip',x:released?650+p*130:650+Math.sin(time*21)*7,y:released?661-Math.sin(p*Math.PI)*115:664,alpha:released?1:1-Math.max(0,Math.min(1,(time-15.7)/.2)),released}}
export const DEMO_EVENT_ORDER:readonly EncounterGame[]=['keys','memory','rps','match','balance','timing','pairs','dalgona','needle'];
export const RUNNER_DEMO_EVENT_SECONDS=DEMO_EVENT_ORDER.reduce((n,key)=>n+DEMO_EVENT_DURATIONS[key],0);
export type RunnerDemoKind='jump'|StairDemoKind|EncounterGame;
export interface RunnerDemoSegment{kind:RunnerDemoKind;start:number;end:number;duration:number}
export interface RunnerDemoPlan{cycle:number;start:number;end:number;duration:number;games:readonly EncounterGame[];segments:readonly RunnerDemoSegment[]}
/** Every cycle runs, draws three games from a shuffled nine-game bag, then sorts.
 * Plans are cached; reading a frame or replaying never rerolls the three games. */
export class RunnerDemoSchedule{
 readonly seed:number;private random:()=>number;private bag:EncounterGame[]=[];private plans:RunnerDemoPlan[]=[];
 constructor(seed=7025){this.seed=seed>>>0;this.random=randomSeed(this.seed)}
 private shuffle<T>(source:readonly T[]){const result=[...source];for(let i=result.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
 private draw(previous:readonly EncounterGame[]){
  if(this.bag.length<3){const shuffled=this.shuffle(DEMO_EVENT_ORDER),first=shuffled.filter(game=>!previous.includes(game)).slice(0,3);this.bag=[...first,...shuffled.filter(game=>!first.includes(game))]}
  return this.bag.splice(0,3);
 }
 plan(cycle:number):RunnerDemoPlan{
  if(!Number.isInteger(cycle)||cycle<0)throw Error('Invalid demonstration cycle');
  while(this.plans.length<=cycle){
   const index=this.plans.length,previous=this.plans.at(-1),games=this.draw(previous?.games??[]),start=previous?.end??0,segments:RunnerDemoSegment[]=[];let time=start;
   for(const kind of ['jump',...games,'sort'] as RunnerDemoKind[]){const duration=kind==='jump'?RUNNER_DEMO_JUMP_SECONDS:kind==='sort'?STAIR_DEMO_SECONDS.sort:DEMO_EVENT_DURATIONS[kind];segments.push(Object.freeze({kind,start:time,end:time+duration,duration}));time+=duration}
   this.plans.push(Object.freeze({cycle:index,start,end:time,duration:time-start,games:Object.freeze(games),segments:Object.freeze(segments)}));
  }
  return this.plans[cycle];
 }
 at(elapsed:number){
  const time=Number.isFinite(elapsed)?Math.max(0,elapsed):0;let cycle=0;while(time>=this.plan(cycle).end)cycle++;const plan=this.plan(cycle),segment=plan.segments.find(item=>time<item.end)!;
  return{kind:segment.kind,local:time-segment.start,cycle,cycleStart:plan.start,cycleDuration:plan.duration};
 }
}
const defaultSchedule=new RunnerDemoSchedule();
export const runnerDemoAt=(elapsed:number)=>defaultSchedule.at(elapsed);
export interface DemoDialogueRenderState{index:number;side:string;name:string;line:string;progress?:number}
/** Only structural changes replace the overlay. Per-frame meters and motion are
 * updated in place, preserving portrait, box, tile and banner animations. */
export function demoEncounterRenderKey(e:RunnerV2Encounter,language:string,cursor=0,dialogue?:DemoDialogueRenderState){
 return JSON.stringify([e.id,e.kind,e.game,language,e.stage,e.index,e.failures,e.sequence,e.player,e.opponent,e.roundResult,e.match?.tiles,e.match?.selected,e.match?.cleared,e.match?.rounds,e.match?.lastCleared,!!e.match?.feedback,newIncidentRenderKey(e,cursor),e.game==='match'?null:cursor,dialogue?[dialogue.index,dialogue.side,dialogue.name,dialogue.line]:null]);
}
const seeds=new Map<EncounterGame,number>();
function ready(seed:number){const r=new RunnerV2(seed);r.distance=2449;r.tick(.01);if(!r.encounter)return null;const e=r.encounter;e.stage='instructions';e.remaining=.001;r.tick(.002);r.consumeEvents();return r}
/** Isolated presentation state. It uses the production rules and ordinary inputs,
 * but cannot access a GameSession, persistence, rewards, or real scene timers. */
export function createDemoEncounter(game:EncounterGame){
 let seed=seeds.get(game);
 if(seed===undefined){for(let n=1;n<600;n++){const r=ready(n);if(r?.encounter?.game!==game)continue;if(game==='rps'){r.chooseRPS('paper');if(r.encounter.roundResult!=='win')continue}seed=n;seeds.set(game,n);break}}
 if(seed===undefined)throw Error('No ordinary demonstration seed for '+game);
 return ready(seed)!;
}
export class EncounterDemoPlayback{
 readonly game:EncounterGame;model:RunnerV2;elapsed=0;cursor=0;lastPressAt=-Infinity;pressed:string[]=[];private actionAt=.65;private target:number|null=null;private lastControl=0;private sounds:string[]=[];private pairMemory=new Map<number,number>();private mouseAct:string|null=null;private traceStarted=false;private tracePosition=0;
 constructor(game:EncounterGame){this.game=game;this.model=createDemoEncounter(game)}
 get encounter(){return this.model.encounter!}
 get complete(){return this.encounter.stage==='outcome'}
 get pressedKeys(){return this.game==='dalgona'&&this.encounter.dalgona?.tracking?['Mouse']:this.elapsed-this.lastPressAt<.34?this.pressed:[]}
 /** Cell centre for the visible mouse pointer; a click is separate from travel. */
 get mousePointer(){return this.game==='match'?{cell:this.cursor,clicked:this.elapsed-this.lastPressAt<.28&&this.pressed.includes('Mouse')}:null}
 get pointerAction(){return this.mouseAct}
 get pointerClicked(){return this.elapsed-this.lastPressAt<.28&&this.pressed.includes('Mouse')}
 drainSounds(){const out=this.sounds;this.sounds=[];return out}
 private press(code:string){this.pressed=[code];this.lastPressAt=this.elapsed}
 private advanceStep(dt:number){
  this.elapsed+=dt;const r=this.model,e=r.encounter;if(!e)return;if(e.stage==='outcome'){if(e.remaining>.04)r.tick(Math.min(dt,e.remaining-.04));return;}
  e.pairs?.faces.forEach((face,index)=>{if(face!==null)this.pairMemory.set(index,face)});
  if(e.stage==='input'){
   if(e.game==='balance'&&e.balance){const q=e.balance,error=-q.position*2-q.velocity,control=error>.045?1:error<-.045?-1:0;r.setBalanceDirection(control);if(control!==this.lastControl&&control!==0){this.press(control<0?'ArrowLeft':'ArrowRight')}this.lastControl=control}
   else if(e.game==='timing'&&e.timing){const q=e.timing;if(q.armed&&q.flash<=0&&Math.abs(q.position-(q.windowStart+q.windowEnd)/2)<.022){this.press('Space');r.tapTiming()}}
   else if(e.game==='dalgona'&&e.dalgona&&this.elapsed>=.65){const q=e.dalgona;if(!q.broken){if(!this.traceStarted){const point=dalgonaPoint(q.shape,0);r.startDalgonaTrace(point.x,point.y);this.traceStarted=true;this.press('Mouse')}this.tracePosition+=dt/6;const point=dalgonaPoint(q.shape,this.tracePosition);r.moveDalgonaTrace(point.x,point.y)}}
   else if(e.game==='needle'&&e.needle&&this.elapsed>=3.2){const q=e.needle;if(!q.failed&&!q.inserted&&needleCanFire(q)&&r.fireNeedle())this.press('Space')}
   else if(this.elapsed>=this.actionAt){
    if(e.game==='keys'||e.game==='memory'){this.press(e.sequence[e.index]);r.pressEncounter(e.sequence[e.index]);this.actionAt=this.elapsed+(e.game==='memory'?.77:.72)}
    else if(e.game==='rps'){if(this.elapsed>=1.4){this.press('Digit2');r.chooseRPS('paper');this.actionAt=this.elapsed+1.4}}
    else if(e.game==='match'&&e.match){
     const q=e.match;if(q.feedback<=0){
      if(this.target===null){const move=r.availableMatchMoves[0];if(move){this.target=q.selected===null?move[0]:move[1];this.cursor=this.target;this.actionAt=this.elapsed+.48}}
      else{this.press('Mouse');r.selectMatch(this.target);this.target=null;this.actionAt=this.elapsed+.48}
     }
    }
    else if(e.game==='pairs'&&e.pairs){
     const q=e.pairs;if(q.mismatchRemaining<=0&&q.open.length<2){
      let next:number|undefined;
      if(q.open.length===1){const first=q.open[0],face=q.faces[first];next=[...this.pairMemory].find(([index,known])=>index!==first&&!q.matched[index]&&known===face)?.[0]}
      else{const known=[...this.pairMemory].filter(([index])=>!q.matched[index]);next=known.find(([index,face])=>known.some(([other,value])=>other!==index&&value===face))?.[0]}
      next??=q.faces.findIndex((_,index)=>!q.matched[index]&&!q.open.includes(index)&&!this.pairMemory.has(index));
      if(next<0)next=q.faces.findIndex((_,index)=>!q.matched[index]&&!q.open.includes(index));
      if(next>=0){this.cursor=next;this.mouseAct='pairs:'+next;this.press('Mouse');r.selectPair(next);this.actionAt=this.elapsed+.38}
     }
    }
   }
  }
  r.tick(dt);
  for(const event of r.consumeEvents()){if(event==='encounter:correct')this.sounds.push('sfx_correct');else if(event==='encounter:match:clear')this.sounds.push('sfx_v50_match');else if(event==='encounter:balance:steady')this.sounds.push('sfx_v50_balance');else if(event==='encounter:timing:hit')this.sounds.push('sfx_v50_timing');else if(event.startsWith('encounter:outcome:'))this.sounds.push('sfx_v52_resolved');else if(event==='encounter:wrong')this.sounds.push('sfx_wrong')}
 }
 advanceTo(seconds:number){const target=Math.max(0,seconds);if(target+1e-6<this.elapsed){this.model=createDemoEncounter(this.game);this.elapsed=0;this.cursor=0;this.actionAt=.65;this.target=null;this.lastPressAt=-Infinity;this.pressed=[];this.sounds=[];this.lastControl=0;this.pairMemory.clear();this.mouseAct=null;this.traceStarted=false;this.tracePosition=0}
  while(this.elapsed+1e-7<target)this.advanceStep(Math.min(1/120,target-this.elapsed));return this.encounter;
 }
 snapshot(){return structuredClone(this.encounter) as RunnerV2Encounter}
 get timeLimit(){return this.encounter.stage==='preview'?RUNNER_CONFIG.memoryPreview:this.game==='rps'?RUNNER_CONFIG.rpsChoiceTime:RUNNER_CONFIG.encounterSymbolTime}
}
