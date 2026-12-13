import {QAPilot} from './qa-pilot.ts';
import type {RunnerV2} from './runner-v2.ts';
/** Development-only normal-input audit. Never assigns game timers, scores or outcomes. */
export class TimingAuditPilot extends QAPilot{
 trace:Array<Record<string,unknown>>=[];
 private memoryStarted:number|null=null;private seen='';private ipWrong=false;private mathWrong=false;private badKeyDone=false;private badMemoryDone=false;
 private record(r:RunnerV2,action:string){const e=r.encounter;this.trace.push({wallMs:Math.round(performance.now()),action,mode:r.mode,floor:r.floor,elapsed:r.elapsed,modeTime:r.modeTime,remaining:r.remaining,wrongAnswers:r.wrongAnswers,doorWait:r.doorWait,game:e?.game,stage:e?.stage,roundFailures:e?.failures,challengeRemaining:e?.remaining,index:e?.index})}
 override runner(r:RunnerV2){
  const e=r.encounter,key=[r.mode,r.floor,e?.id,e?.stage,e?.failures,r.wrongAnswers].join('|');
  if(key!==this.seen){this.seen=key;this.record(r,'state')}
  if(r.mode==='encounter'&&e?.stage==='input'&&(e.game==='keys'||e.game==='memory')){
   // Let the timed-key round genuinely time out. Hold memory recall beyond the old deadline, then deliberately enter a wrong key.
   if(e.game==='keys'&&e.failures===0)return;
   if(e.game==='memory'&&!this.badMemoryDone){if(this.memoryStarted===null)this.memoryStarted=r.modeTime;if(r.modeTime-this.memoryStarted<4.5)return;}
   if(e.game==='keys'&&!this.badKeyDone){this.badKeyDone=true;r.pressEncounter('InvalidAuditKey');this.record(r,'deliberate-wrong-key');return}
   if(e.game==='memory'&&!this.badMemoryDone){this.badMemoryDone=true;r.pressEncounter('InvalidAuditKey');this.record(r,'deliberate-wrong-memory');return}
  }
  if(r.mode==='escalator'&&!r.challengeFeedback){
   if(r.ip&&!this.ipWrong){this.ipWrong=true;r.answerIP(r.ip.choices.find(c=>c.id!==r.ip!.answerId)!.id);this.record(r,'deliberate-wrong-ip');return}
   if(r.math&&!this.mathWrong){this.mathWrong=true;r.answerMath(r.math.choices.findIndex(c=>c!==r.math!.answer));this.record(r,'deliberate-wrong-maths');return}
  }
  super.runner(r);
 }
}
