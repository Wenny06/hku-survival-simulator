import type {Localizer} from './i18n.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

export interface VitalsCoachModel{
 energy:number;
 stamina:number;
 blockedActions:readonly string[];
 mode:string;
 professor:string;
 activeAction:string|null;
}
type CoachLocalizer=Pick<Localizer,'pick'>;
export type VitalCoachKind='energy'|'stamina';
export interface VitalCoachRow{
 kind:VitalCoachKind;
 key:'Z'|'E'|'M'|'I';
 visible:boolean;
 title:string;
 instruction:string;
 waiting:boolean;
 recovering:boolean;
 urgent:boolean;
}
export interface VitalsCoachView{
 visible:boolean;
 title:string;
 rows:VitalCoachRow[];
}

/** A presentation-only view of the real model; never starts recovery actions. */
export function vitalsCoachView(c:VitalsCoachModel,loc:CoachLocalizer,handMode:HandMode='right'):VitalsCoachView{
 const pick=(en:string,zh:string)=>loc.pick({en,zh});
 const keys=controlKeys97(handMode);
 const rows=(['energy','stamina'] as const).map(kind=>{
  const energy=kind==='energy',key=energy?keys.sleep:keys.eat;
  const recovering=c.activeAction===(energy?'sleep':'eat');
  const turning=c.professor==='looking'&&recovering;
  const teaching=c.professor==='teaching'&&c.mode==='playing';
  const visible=Number.isFinite(c[kind])&&c[kind]<=50;
  const title=turning?pick('Professor turning!','教授转身了！'):recovering&&teaching
   ?pick(energy?'Energy recovering':'Stamina recovering',energy?'精力恢复中':'体力恢复中')
   :pick(energy?'Low energy':'Low stamina',energy?'精力偏低':'体力偏低');
  const instruction=turning?pick(energy?`Press ${key} to wake now`:`Press ${key} to put it down`,energy?`立即按 ${key} 醒来`:`立即按 ${key} 放下食物`)
   :recovering&&teaching?pick(energy?`Press ${key} when ready to wake`:'Let this bite finish',energy?`准备好时按 ${key} 醒来`:'等待这口食物吃完')
   :teaching?pick(energy?`Press ${key} for a nap`:`Press ${key} for food`,energy?`按 ${key} 小睡补精力`:`按 ${key} 吃喝补体力`)
   :pick(`Wait for the lecture, then ${key}`,`等讲课时再按 ${key}`);
  return{kind,key,visible,title,instruction,waiting:!teaching&&!turning,recovering:recovering&&teaching,urgent:turning} as VitalCoachRow;
 });
 const locked=Math.max(0,Math.min(6,c.blockedActions.length));
 return{
  visible:c.mode==='playing'&&rows.some(row=>row.visible),
  title:locked?pick(`Locked options: ${locked} / 6`,`冻结选项：${locked}／6`):pick('Recharge during the lecture','讲课时及时补充状态'),
  rows,
 };
}

/** Keep the animated key elements mounted while meters update every frame. */
export function renderVitalsCoach(handMode:HandMode='right'):string{
 const keys=controlKeys97(handMode);
 return `<aside id="vitalsCoach70" class="vitals-coach70 hidden" hidden role="status" aria-live="polite" aria-atomic="true"><p class="vitals-coach70__title" data-vital-heading></p><div class="vitals-coach70__rows">${(['energy','stamina'] as const).map(kind=>`<div class="vitals-coach70__row hidden" data-vital-row="${kind}" hidden><div class="vitals-coach70__motion" aria-hidden="true"><kbd>${kind==='energy'?keys.sleep:keys.eat}</kbd><svg class="vitals-coach70__pointer" viewBox="0 0 24 28" focusable="false"><path d="M6 2v17l5-5 4 9 4-2-4-8h7Z"/></svg><i class="vitals-coach70__tap"></i></div><div class="vitals-coach70__copy"><strong data-vital-title></strong><span data-vital-instruction></span></div></div>`).join('')}</div></aside>`;
}

function text(node:HTMLElement|null,value:string){if(node&&node.textContent!==value)node.textContent=value}
function hidden(node:HTMLElement,value:boolean){node.hidden=value;node.classList.toggle('hidden',value)}

export function updateVitalsCoach(root:ParentNode,c:VitalsCoachModel,loc:CoachLocalizer,paused=false,gentle=false,handMode:HandMode='right'):void{
 const view=vitalsCoachView(c,loc,handMode),coach=root.querySelector<HTMLElement>('#vitalsCoach70');
 if(coach){
  hidden(coach,!view.visible);
  coach.classList.toggle('is-paused',paused);
  coach.classList.toggle('is-gentle',gentle);
  text(coach.querySelector<HTMLElement>('[data-vital-heading]'),view.title);
  for(const row of view.rows){
   const node=coach.querySelector<HTMLElement>(`[data-vital-row="${row.kind}"]`);if(!node)continue;
   hidden(node,!row.visible);
   node.classList.toggle('is-waiting',row.waiting);
   node.classList.toggle('is-recovering',row.recovering);
   node.classList.toggle('is-urgent',row.urgent);
   text(node.querySelector<HTMLElement>('[data-vital-title]'),row.title);
   text(node.querySelector<HTMLElement>('[data-vital-instruction]'),row.instruction);
   text(node.querySelector<HTMLElement>('kbd'),row.key);
  }
 }
 const warning=root.querySelector<HTMLElement>('#vitalsWarning');
 if(warning){
  warning.classList.add('vitals-warning70');
  warning.classList.toggle('vitals-warning70-still',gentle);
  hidden(warning,!view.visible);
  warning.style.animationPlayState=paused||!view.visible?'paused':'running';
 }
}
