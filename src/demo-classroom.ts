import {ACTIONS_V2,ClassroomV2,type ChoiceActionId,type ClassroomEvent} from './game/classroom-v2.ts';

/** A short, ordered lesson. Every example uses an isolated production model. */
export const CLASSROOM_DEMO_CLIPS=[
 {id:'opening',start:0,duration:7.5},
 {id:'eat',start:7.5,duration:7.5},
 {id:'caught-sleep',start:15,duration:5},
 {id:'caught-eat',start:20,duration:5},
 {id:'match',start:25,duration:6},
 {id:'wrong-small',start:31,duration:5},
 {id:'full',start:36,duration:7},
 {id:'wrong-answer',start:43,duration:5},
 {id:'rescue-limit',start:48,duration:6},
 {id:'dismissal',start:54,duration:6},
] as const;
export type ClassroomDemoClip=typeof CLASSROOM_DEMO_CLIPS[number]['id'];
export const CLASSROOM_DEMO_SECONDS=60;
export function classroomDemoAt(seconds:number){
 const safe=Number.isFinite(seconds)?Math.max(0,Math.min(CLASSROOM_DEMO_SECONDS-1e-7,seconds)):0;
 const clip=[...CLASSROOM_DEMO_CLIPS].reverse().find(c=>safe>=c.start)!;
 return{...clip,local:safe-clip.start};
}
export interface DemoClassroomResult{en:string;zh:string;correct:boolean;delta:number}

/** Pre-roll performs only public actions and active ticks; no vitals, scores,
 * suspicion, rescue counts or win states are written by the presentation. */
function prepareQuestion(c:ClassroomV2,at=8){c.tick(at-c.elapsed);c.consumeEvents();return c}
function prepareLecture(){
 const c=prepareQuestion(new ClassroomV2(7025));c.selectAction(c.decision!.npcActions[0]);c.tick(2.5);c.consumeEvents();return c;
}
function prepareSavedThree(){
 const c=new ClassroomV2(7025);
 for(const at of [8,18,29]){prepareQuestion(c,at);c.tick(c.decision!.remaining);if(c.mode!=='quiz')throw Error('Tutorial rescue did not open');c.answer(c.quiz!.correctId)}
 return prepareQuestion(c,40);
}
function prepareDismissal(){
 const c=new ClassroomV2(7025);
 while(c.elapsed<57-1e-7){
  if(c.decision){const safe=c.decision.npcActions.find(a=>!c.blockedActions.includes(a));if(safe)c.selectAction(safe)}
  else if(c.professor==='looking'&&(c.activeAction==='sleep'||c.activeAction==='eat'))c.selectAction(c.activeAction);
  else if(c.professor==='teaching'){
   if(c.activeAction==='sleep'&&c.energy>=96)c.selectAction('sleep');
   else if(c.energy<78&&c.activeAction!=='sleep')c.selectAction('sleep');
   else if(c.stamina<84&&c.activeAction!=='sleep'&&c.activeAction!=='eat')c.selectAction('eat');
  }
  if(c.mode!=='playing')throw Error('Tutorial dismissal pre-roll failed');
  c.tick(Math.min(1/120,57-c.elapsed));
 }
 if(c.activeAction==='sleep'||c.activeAction==='eat')c.selectAction(c.activeAction);
 c.consumeEvents();return c;
}
function prepare(kind:ClassroomDemoClip){
 if(kind==='opening'||kind==='eat')return prepareLecture();
 if(kind==='caught-sleep'||kind==='caught-eat'){const c=new ClassroomV2(7025);c.tick(5);c.consumeEvents();return c}
 if(kind==='rescue-limit')return prepareSavedThree();
 if(kind==='dismissal')return prepareDismissal();
 const c=prepareQuestion(new ClassroomV2(7025));
 if(kind==='wrong-answer'){c.selectAction(c.decision!.options.find(o=>o.increase==='max')!.action);c.consumeEvents()}
 return c;
}

export class ClassroomDemoPlayback{
 model=prepare('opening');elapsed=0;localElapsed=0;scenario:ClassroomDemoClip='opening';
 lastPressAt=-Infinity;pressed:string[]=[];lastPeers:ChoiceActionId[]=[];
 lastResult:DemoClassroomResult|null=null;lastResultAt=-Infinity;
 private done=new Set<string>();private sounds:string[]=[];
 get pressedKeys(){return this.elapsed-this.lastPressAt<.45?this.pressed:[]}
 get resultVisible(){return !!this.lastResult&&this.elapsed-this.lastResultAt<3}
 drainSounds(){const out=this.sounds;this.sounds=[];return out}
 private press(key:string){this.pressed=[key];this.lastPressAt=this.elapsed}
 private remember(events:ClassroomEvent[]){for(const event of events){
  if(event.type==='choice'){
   this.lastResult={en:event.en!,zh:event.zh!,correct:!!event.correct,delta:event.delta||0};this.lastResultAt=this.elapsed;
   this.sounds.push(event.correct?'sfx_correct':'sfx_wrong');
  }else if(event.type==='called')this.sounds.push('sfx_v49_callout');
  else if(event.type==='quiz-correct')this.sounds.push('sfx_correct');
  else if(event.type==='lost')this.sounds.push('sfx_wrong');
 }}
 private startScenario(kind:ClassroomDemoClip){
  this.scenario=kind;this.model=prepare(kind);this.localElapsed=0;this.lastPressAt=-Infinity;this.pressed=[];
  this.lastPeers=this.model.decision?[...this.model.decision.npcActions]:[];this.lastResult=null;this.lastResultAt=-Infinity;this.done.clear();
 }
 private chooseWrong(increase:number|'max'){
  const c=this.model,choice=c.decision?.options.find(o=>o.increase===increase);if(!choice)return;
  this.lastPeers=[...c.decision!.npcActions];this.press('Digit'+ACTIONS_V2[choice.action].key);c.selectAction(choice.action);
 }
 private answer(correct:boolean){const c=this.model;if(!c.quiz||c.mode!=='quiz')return;const choice=c.quiz.choices.find(q=>correct?q.id===c.quiz!.correctId:q.id!==c.quiz!.correctId)!;this.press('Digit'+(c.quiz.choices.indexOf(choice)+1));c.answer(choice.id)}
 private step(dt:number){
  this.elapsed+=dt;this.localElapsed+=dt;const c=this.model,t=this.localElapsed;
  if(c.decision)this.lastPeers=[...c.decision.npcActions];
  if(this.scenario==='opening'){
   if(t>=2&&!this.done.has('sleep')){this.done.add('sleep');this.press('KeyZ');c.selectAction('sleep')}
   if(c.professor==='looking'&&c.activeAction==='sleep'&&c.warningRemaining<.65){this.press('KeyZ');c.selectAction('sleep')}
  }else if(this.scenario==='eat'){
   if(t>=2&&!this.done.has('first-bite')){this.done.add('first-bite');this.press('KeyE');c.selectAction('eat')}
   // A completed bite visibly restores stamina. A later bite deliberately
   // overlaps the real turn warning so the same E key must put it down.
   if(t>=5.8&&!this.done.has('second-bite')&&c.professor==='teaching'){this.done.add('second-bite');this.press('KeyE');c.selectAction('eat')}
   if(c.professor==='looking'&&c.activeAction==='eat'&&c.warningRemaining<.65){this.press('KeyE');c.selectAction('eat')}
  }else if(this.scenario==='caught-sleep'||this.scenario==='caught-eat'){
   if(t>=(this.scenario==='caught-sleep'?.8:1.3)&&!this.done.has('mistake')){this.done.add('mistake');const sleep=this.scenario==='caught-sleep';this.press(sleep?'KeyZ':'KeyE');c.selectAction(sleep?'sleep':'eat')}
  }else if(this.scenario==='match'){
   if(t>=1.7&&!this.done.has('match')&&c.decision){this.done.add('match');const safe=c.decision.npcActions[0];this.press('Digit'+ACTIONS_V2[safe].key);c.selectAction(safe)}
  }else if(this.scenario==='wrong-small'||this.scenario==='full'){
   if(t>=1.4&&!this.done.has('wrong')){this.done.add('wrong');this.chooseWrong(this.scenario==='wrong-small'?100/3:'max')}
   if(this.scenario==='full'&&t>=4.7&&!this.done.has('answer')){this.done.add('answer');this.answer(true)}
  }else if(this.scenario==='wrong-answer'&&t>=2&&!this.done.has('answer')){this.done.add('answer');this.answer(false)}
  this.remember(c.consumeEvents());c.tick(dt);this.remember(c.consumeEvents());
 }
 advanceTo(seconds:number){
  const target=Number.isFinite(seconds)?Math.max(0,Math.min(CLASSROOM_DEMO_SECONDS-1e-7,seconds)):0;
  if(target+1e-6<this.elapsed){this.model=prepare('opening');this.elapsed=0;this.localElapsed=0;this.scenario='opening';this.lastPressAt=-Infinity;this.pressed=[];this.lastPeers=[];this.lastResult=null;this.lastResultAt=-Infinity;this.done.clear();this.sounds=[]}
  const clip=classroomDemoAt(target);
  if(clip.id!==this.scenario){this.elapsed=clip.start;this.startScenario(clip.id)}
  while(this.elapsed+1e-7<target)this.step(Math.min(1/120,target-this.elapsed));
  return this.model;
 }
}

const REACTIONS=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'];
const QUIZ_KEYS=['Digit1','Digit2','Digit3','Digit4'];
/** Captions stay short; key mapping lives beside the actual visible action. */
export function classroomDemoCue(room:ClassroomDemoPlayback){
 const c=room.model,t=room.localElapsed,scenario=room.scenario;
 const cue=(en:string,zh:string,keys:string[],complete=false)=>({en,zh,keys,complete});
 if(scenario==='opening'){
  if(c.professor==='looking')return c.activeAction==='sleep'?cue('Turning! Press Z again to wake in time.','教授回头了！限时再按 Z 醒来。',['KeyZ']):cue('Z woke you up in time.','已按 Z 醒来，避开检查。',['KeyZ'],true);
  return t<2?cue('Energy and stamina fall while class continues.','上课时，精力和体力会持续下降。',['KeyZ','KeyE']):cue('Press Z to nap and restore energy.','按 Z 小睡，补充精力。',['KeyZ']);
 }
 if(scenario==='eat'){
  if(c.professor==='looking')return c.activeAction==='eat'?cue('Turning! Press E again to put food away.','教授回头了！限时再按 E 放下食物。',['KeyE']):cue('E put the food away in time.','已按 E 放下食物，避开检查。',['KeyE'],true);
  return c.foodsEaten>0&&c.activeAction!=='eat'?cue('Food restored stamina. Keep watching.','体力已补充，继续留意教授。',['KeyE'],true):cue('Press E to eat and restore stamina.','按 E 吃东西，补充体力。',['KeyE']);
 }
 if(scenario==='caught-sleep')return c.mode==='lost'?cue('Still asleep when checked: attempt failed.','没按 Z 醒来，本次失败。',['KeyZ']):cue('Wrong example: staying asleep as the professor turns.','错误示范：教授回头，还在睡。',['KeyZ']);
 if(scenario==='caught-eat')return c.mode==='lost'?cue('Still eating when checked: attempt failed.','没按 E 放下食物，本次失败。',['KeyE']):cue('Wrong example: eating as the professor turns.','错误示范：教授回头，还在吃。',['KeyE']);
 if(scenario==='match')return c.stats.correctChoices?cue('Match any neighbour to lower suspicion.','模仿任意一人，降低怀疑值。',REACTIONS,true):cue('3s: watch three neighbours; match one with 1–6 or a click.','3秒内观察三位同学，按1–6或鼠标模仿其一。',REACTIONS);
 if(scenario==='wrong-small')return c.stats.wrongChoices?cue('An unmatched action raises suspicion.','动作不合群，怀疑值上升。',REACTIONS):cue('Wrong example: choose an action none of them use.','错误示范：选择三人都没做的动作。',REACTIONS);
 if(scenario==='full')return c.rescuesSucceeded?cue('Correct answer. Back to class.','答对了，继续上课。',QUIZ_KEYS,true):cue('Full suspicion: answer correctly to continue.','怀疑值满了：答对可继续。',c.mode==='quiz'?QUIZ_KEYS:REACTIONS);
 if(scenario==='wrong-answer')return cue(c.mode==='lost'?'Wrong answer: attempt failed.':'A wrong quiz answer ends the attempt.',c.mode==='lost'?'答错了，本次挑战失败。':'答错即失败。',QUIZ_KEYS);
 if(scenario==='rescue-limit')return cue(c.mode==='lost'?'Three saves used; another call ends the attempt.':'You have at most three quiz chances.',c.mode==='lost'?'三次机会用完，再被点名就失败。':'最多三次答题机会。',QUIZ_KEYS);
 return cue(c.mode==='won'?'60 seconds. Class dismissed!':'Survive 60 seconds until dismissal.',c.mode==='won'?'60秒！下课啦。':'坚持60秒，就能下课！',[],c.mode==='won');
}
