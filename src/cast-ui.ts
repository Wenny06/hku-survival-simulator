import {FIXED_CAST,fixedStudent,getSkill,type FixedRoster,type FixedStudentId} from './game/fixed-cast.ts';
import {SKILLS,PREMIUM_SKILLS,SKILL_PRICES,type SkillId} from './game/skills.ts';
import type {StudentId} from './game/config';
import type {Workshop} from './game/workshop';
import type {Localizer} from './i18n';
import {renderStudentCard} from './student-cards-v56.ts';
import {FIRST_LOOK_COPY} from './free-look-copy-v64.ts';
import {SKILL_SHOP_HELP} from './ant-display-copy-v74.ts';
const escape=(x:string)=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
type Art=(key:string,cls?:string,alt?:string)=>string;
export function castLibraryHTML(store:Workshop,roster:FixedRoster,selected:StudentId|null,loc:Localizer,art:Art,cleared:(id:StudentId)=>boolean=()=>false){
 if(!FIXED_CAST.some(s=>roster.unlocked(s.id)))return `<div class="collection-empty"><span>✧</span><p>${loc.t('shop.empty')}</p><button class="button primary" data-act="shop">${loc.t('shop.open')}</button></div>`;
 return `<div class="fixed-cast-grid" aria-label="${loc.t('cast.library')}">${FIXED_CAST.filter(s=>roster.unlocked(s.id)).map((s,index)=>renderStudentCard({id:s.id,index,selected:selected===s.id,cleared:cleared(s.id),loc,art,roster})).join('')}</div>`;
}
export function castDetailHTML(id:FixedStudentId,store:Workshop,roster:FixedRoster,loc:Localizer,art:Art){
 const s=fixedStudent(id)!,owned=roster.unlocked(id),freeLook=store.freeLookAvailable;
 return `<div class="modal-scrim cast-detail-scrim"><section class="panel cast-detail" role="dialog" aria-modal="true" aria-labelledby="castDetailTitle"><button class="button secondary cast-close" data-act="cast-close" aria-label="${loc.t('close')}">×</button><div class="cast-display">${art('char-'+id+'-front','',s.en)}<i></i></div><div><span class="eyebrow">${loc.pick(s.theme)}</span><h2 id="castDetailTitle">${s.en}</h2><p class="cast-quote">“${loc.pick(s.quote)}”</p><h3>${loc.t('cast.signature')}</h3><b>${loc.pick(getSkill(s.skill))}</b><p>${loc.pick(getSkill(s.skill).description)}</p><p class="cast-device-note">${loc.t('cast.local')}</p><button class="button primary large" data-act="${owned?'cast-select:':'cast-buy:'}${id}" ${!owned&&!freeLook&&store.coins<s.price?'disabled':''}>${owned?loc.t('cast.select'):freeLook?loc.pick(FIRST_LOOK_COPY.button):'◉ '+s.price+' · '+loc.t('cast.unlock')}</button>${owned?`<button class="button secondary" data-act="cast-skills:${id}">${loc.t('cast.skills')}</button>`:freeLook?`<small>${loc.pick(FIRST_LOOK_COPY.notice)}</small>`:store.coins<s.price?`<small>${loc.t('cast.need',{n:s.price-store.coins})}</small>`:''}</div></section></div>`;
}
export function skillShopHTML(id:StudentId,store:Workshop,roster:FixedRoster,loc:Localizer){
 const skills=[...Object.values(SKILLS),...PREMIUM_SKILLS].sort((a,b)=>SKILL_PRICES[a.id]-SKILL_PRICES[b.id]),price=SKILL_PRICES;
 return `<div class="modal-scrim skill-shop-scrim"><section class="panel fixed-skill-shop" role="dialog" aria-modal="true" aria-labelledby="fixedSkillsTitle"><header><div><span class="eyebrow">${loc.t('cast.skillShop')}</span><h2 id="fixedSkillsTitle">${loc.t('cast.skills')}</h2><p>${loc.pick(SKILL_SHOP_HELP)}</p></div><span class="coin-chip">◉ ${store.coins}</span><button class="button secondary" data-act="cast-close" aria-label="${loc.t('close')}">×</button></header><div class="fixed-skill-grid">${skills.map(s=>{const owned=roster.canEquip(id,s.id),equipped=roster.skill(id).id===s.id,premium=PREMIUM_SKILLS.some(item=>item.id===s.id);return `<article class="fixed-skill-card ${premium?'legendary':''} ${equipped?'selected':''}"><span class="skill-emblem" style="--skill-color:#${s.color.toString(16).padStart(6,'0')}">${({shield:'◇',laser:'✦',slow:'◷',pulse:'◎',aegis:'♜',supernova:'✺',ant:'🐜',cannon:'✹'})[s.id]}</span><span class="eyebrow">${loc.t(premium?'cast.legendary':'cast.standard')}</span><h3>${loc.pick(s)}</h3><p>${loc.pick(s.description)}</p><button class="button ${owned?'secondary':'primary'}" data-act="${owned?'cast-equip:':'cast-skill-buy:'}${s.id}" ${equipped||!owned&&store.coins<price[s.id]?'disabled':''}>${owned?loc.t(equipped?'cast.equipped':'cast.equip'):'◉ '+price[s.id]+' · '+loc.t('cast.unlock')}</button></article>`}).join('')}</div><footer>${loc.t('cast.local')}</footer></section></div>`;
}
