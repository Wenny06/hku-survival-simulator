import type {Localizer} from './i18n.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

export const SKILL_READY_NOTICE_SECONDS=2.4;
export interface SkillReadyModel95{elapsed:number;mode:string;skillReady:boolean;skillReadyAt:number|null}

/** Uses the Boss's active clock, so a pause cannot consume the notice. */
export function skillReadyNoticeVisible95(model:SkillReadyModel95):boolean{
 const at=model.skillReadyAt;
 return model.mode==='playing'&&model.skillReady&&at!==null&&Number.isFinite(at)&&Number.isFinite(model.elapsed)&&model.elapsed>=at&&model.elapsed-at<SKILL_READY_NOTICE_SECONDS;
}

/** This small acknowledgement is a row of the existing skill HUD. */
export function renderBossSkillReady95(handMode:HandMode='right'):string{
 return `<aside id="bossSkillReady95" class="boss-skill-ready95 hidden" hidden role="status" aria-live="polite" aria-atomic="true"><span class="boss-skill-ready95__spark" aria-hidden="true">✦</span><span data-skill-ready-copy95></span> <kbd>${controlKeys97(handMode).boss}</kbd></aside>`;
}

export function updateBossSkillReady95(root:ParentNode,model:SkillReadyModel95,loc:Pick<Localizer,'pick'>,paused=false,gentle=false,handMode:HandMode='right'):void{
 const node=root.querySelector<HTMLElement>('#bossSkillReady95');if(!node)return;
 const visible=skillReadyNoticeVisible95(model);
 node.hidden=!visible;node.classList.toggle('hidden',!visible);
 node.classList.toggle('is-paused',paused);node.classList.toggle('is-gentle',gentle);
 root.querySelector<HTMLElement>('.boss-skill')?.classList.toggle('has-ready-cue95',visible);
 const copy=node.querySelector<HTMLElement>('[data-skill-ready-copy95]'),label=loc.pick({en:'Skill ready · Press',zh:'技能冷却好了 · 按'});
 if(copy&&copy.textContent!==label)copy.textContent=label;
 const key=node.querySelector<HTMLElement>('kbd'),letter=controlKeys97(handMode).boss;
 if(key&&key.textContent!==letter)key.textContent=letter;
}
