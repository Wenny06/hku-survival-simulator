import {RunnerV2,type ItemOrder} from './game/runner-v2.ts';
export type StairDemoKind='sort';
export const STAIR_DEMO_SECONDS={sort:14} as const;
export interface SortDemoAction{at:number;action:string;locksBefore:number;locksAfter:number;penaltyBefore:number;penaltyAfter:number}
function makeSort(seed:number){const model=new RunnerV2(seed,['sort','sort','sort']);model.beginStair('sort');model.consumeEvents();return model}
/** Ordinary selections, swaps and explicit checks in the production sorting model. */
export class StairDemoPlayback{
 readonly kind:StairDemoKind='sort';readonly seed:number;model:RunnerV2;readonly actions:SortDemoAction[]=[];elapsed=0;lastPressAt=-Infinity;
 private order:ItemOrder;private actionAt=.7;private phase:'initial-check'|'first'|'second'|'check'='initial-check';private pair:[number,number]|null=null;private lastAction='';
 constructor(seed=702578){this.seed=seed;this.model=makeSort(seed);this.order=this.model.itemOrder!;this.planPair()}
 get complete(){return this.order.locked.every(Boolean)}
 get itemOrder(){return this.order}
 get progress(){return this.model.itemOrder?this.model.climbProgress:this.complete?100:0}
 get pressed(){return this.elapsed-this.lastPressAt<.28}
 get zeroCorrectFeedback(){return this.order.checks>0&&this.order.lastCheck==='none'&&this.order.checkFeedback>0&&!this.order.locked.some(Boolean)}
 get pointerAction(){return this.pressed?this.lastAction:this.complete?'sort-check':this.phase==='check'||this.phase==='initial-check'?'sort-check':'sort:'+(this.pair?.[this.phase==='first'?0:1]??0)}
 get renderKey(){return JSON.stringify([this.order.order,this.order.locked,this.order.selected,this.order.lastCheck,this.order.checkFeedback>0])}
 private planPair(){const first=this.order.order.findIndex((id,index)=>!this.order.locked[index]&&id!==this.order.answer[index]);this.pair=first<0?null:[first,this.order.order.indexOf(this.order.answer[first])]}
 private step(dt:number){
  this.elapsed+=dt;
  // Let the real walk animation finish, then retain its completed order for review.
  if(this.model.mode==='escalator')this.model.tick(dt);
  if(this.complete||this.elapsed<this.actionAt||!this.pair)return;
  const before=this.order.locked.filter(Boolean).length,penalty=this.model.doorWait;
  if(this.phase==='initial-check'){this.lastAction='sort-check';this.model.checkItemOrder();this.phase='first';this.actionAt=this.elapsed+1.15}
  else if(this.phase==='first'){this.lastAction='sort:'+this.pair[0];this.model.selectItem(this.pair[0]);this.phase='second';this.actionAt=this.elapsed+.5}
  else if(this.phase==='second'){this.lastAction='sort:'+this.pair[1];this.model.selectItem(this.pair[1]);this.phase='check';this.actionAt=this.elapsed+.8}
  else{this.lastAction='sort-check';this.model.checkItemOrder();this.phase='first';this.actionAt=this.elapsed+.9;this.planPair()}
  this.lastPressAt=this.elapsed;this.actions.push({at:this.elapsed,action:this.lastAction,locksBefore:before,locksAfter:this.order.locked.filter(Boolean).length,penaltyBefore:penalty,penaltyAfter:this.model.doorWait});this.model.consumeEvents();
 }
 advanceTo(seconds:number){
  const target=Math.max(0,seconds);if(target+1e-6<this.elapsed){this.model=makeSort(this.seed);this.order=this.model.itemOrder!;this.actions.length=0;this.elapsed=0;this.actionAt=.7;this.phase='initial-check';this.lastPressAt=-Infinity;this.lastAction='';this.planPair()}
  while(this.elapsed+1e-7<target)this.step(Math.min(1/120,target-this.elapsed));return this;
 }
}
