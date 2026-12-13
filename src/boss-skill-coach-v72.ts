import type {Localizer} from './i18n.ts';

export interface BossSkillCoachModel{
 elapsed:number;
 mode:string;
 skillUses:number;
 skillReady:boolean;
}
type BossCoachLocalizer=Pick<Localizer,'pick'>;

/** Mounted once inside the existing skill HUD; never overlays the playfield. */
export function renderBossSkillCoach():string{
 return '<aside id="bossSkillCoach72" class="boss-skill-coach72 hidden" hidden role="status" aria-live="polite" aria-atomic="true"><span class="boss-skill-coach72__motion" aria-hidden="true"><kbd>Q</kbd><svg class="boss-skill-coach72__pointer" viewBox="0 0 24 28" focusable="false"><path d="M6 2v17l5-5 4 9 4-2-4-8h7Z"/></svg><i class="boss-skill-coach72__tap"></i></span><span class="boss-skill-coach72__copy" data-boss-skill-coach-copy></span></aside>';
}

export function updateBossSkillCoach(root:ParentNode,model:BossSkillCoachModel,loc:BossCoachLocalizer,paused=false,gentle=false):void{
 const coach=root.querySelector<HTMLElement>('#bossSkillCoach72');if(!coach)return;
 const visible=Number.isFinite(model.elapsed)&&model.elapsed>=15&&model.mode==='playing'&&model.skillUses===0&&model.skillReady;
 if(coach.hidden===visible)coach.hidden=!visible;
 coach.classList.toggle('hidden',!visible);
 coach.classList.toggle('is-paused',paused);
 coach.classList.toggle('is-gentle',gentle);
 const copy=coach.querySelector<HTMLElement>('[data-boss-skill-coach-copy]');
 const instruction=loc.pick({en:'Press Q to use your skill',zh:'按Q释放技能'});
 if(copy&&copy.textContent!==instruction)copy.textContent=instruction;
}
