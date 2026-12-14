import {CHARACTERS,type StudentId} from './game/config.ts';
import {FIXED_CAST,fixedStudent,getSkill,type FixedRoster} from './game/fixed-cast.ts';
import {SKILLS,PREMIUM_SKILLS,SKILL_DURATION,SKILL_PRICES,isPassiveSkill,antScaleAt,ANT_START_SECONDS,ANT_SHRINK_SECONDS,type SkillId} from './game/skills.ts';
import {COSMETICS,type CampusStyles,type CosmeticCategory} from './game/cosmetics.ts';
import type {Workshop} from './game/workshop.ts';
import type {Localizer} from './i18n.ts';
import {bookVisualHTML} from './loading-journal.ts';
import {homeScene,homeSceneKey,homeAtmosphereHTML} from './home-scenes-v55.ts';
import {FIRST_LOOK_COPY,TRIAL_COPY75,formatTrialCountdown75} from './free-look-copy-v64.ts';
import type {ProgressStorage} from './game/device-progress.ts';
import {ShopNotices95} from './game/shop-notices-v95.ts';
type Art=(key:string,cls?:string,alt?:string)=>string;
export type ShopTab='students'|'skills'|CosmeticCategory;
export const ALL_STUDENTS:StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
const PASSIVE_PREVIEW_SECONDS=18,ANT_PREVIEW_SHRINK_SECONDS=6;
export class CampusShopState{
 readonly notices:ShopNotices95;
 constructor(storage:ProgressStorage|null=null){this.notices=new ShopNotices95(storage)}
 tab:ShopTab='students';student:StudentId='M01';pose:'idle'|'run'|'victory'='idle';previewSkill:SkillId|null=null;previewRemaining=0;previewElapsed=0;previewStyle:string|null=null;
 select(id:StudentId){this.student=id;this.pose='idle';this.previewSkill=null;this.previewStyle=null;this.previewRemaining=0;this.previewElapsed=0}
 trySkill(id:SkillId){this.previewSkill=id;this.previewRemaining=id==='cannon'?5:isPassiveSkill(id)?PASSIVE_PREVIEW_SECONDS:SKILL_DURATION[id];this.previewElapsed=0}
 /** The preview compresses only the wait/ramp; the actual passive has no expiry. */
 get previewBossElapsed(){return this.previewSkill&&isPassiveSkill(this.previewSkill)?ANT_START_SECONDS+this.previewElapsed*ANT_SHRINK_SECONDS/ANT_PREVIEW_SHRINK_SECONDS:this.previewElapsed}
 get previewScale(){return this.previewSkill&&isPassiveSkill(this.previewSkill)?antScaleAt(this.previewBossElapsed):1}
 tick(dt:number){if(!this.previewSkill||!Number.isFinite(dt)||dt<=0)return;this.previewElapsed+=Math.min(dt,this.previewRemaining);this.previewRemaining=Math.max(0,this.previewRemaining-dt);if(!this.previewRemaining)this.previewSkill=null}
}
export function shopSkillPreviewLabel(state:Pick<CampusShopState,'previewSkill'|'previewRemaining'>,loc:Localizer){
 return !state.previewSkill?'':state.previewSkill==='cannon'?loc.pick({en:'3 shells · demo',zh:'3发炮轰 · 演示'}):isPassiveSkill(state.previewSkill)?loc.pick({en:'Passive · persistent (demo)',zh:'被动 · 持续生效（演示）'}):state.previewRemaining.toFixed(1)+'s';
}
const safe=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** The miniature uses the same physical skin as the actual report, not a separate icon. */
function cardPreview(id:string,name:string,portrait:string,loc:Localizer,url:(key:string)=>string){
 return `<div class="shop-card-display"><div class="shop-card-object ${id}" style="--card-art:url('${url('v50-'+id)}')"><img class="shop-card-portrait" src="${portrait}" alt="" draggable="false"><div class="shop-card-copy"><small>HKU</small><b>${safe(name)}</b><span>★★★★☆</span><small>${loc.t('shop.previewDismissed')}</small></div></div></div>`;
}
export function trialShopBanner75(wallet:Pick<Workshop,'trialActive'|'trialRemainingMs'>,loc:Pick<Localizer,'pick'>){
 if(!wallet.trialActive)return '';
 return `<aside class="trial-shop-banner75" aria-label="${loc.pick(TRIAL_COPY75.title)}"><div><strong>${loc.pick(TRIAL_COPY75.title)}</strong><time data-shop-trial-clock75 aria-live="off">${formatTrialCountdown75(wallet.trialRemainingMs)}</time></div><small>${loc.pick(TRIAL_COPY75.expiry)}</small></aside>`;
}
const temporaryAccess=(wallet:Workshop,id:string)=>wallet.trialActive&&!wallet.ownsPermanent(id);
export function campusShopHTML(state:CampusShopState,wallet:Workshop,roster:FixedRoster,styles:CampusStyles,loc:Localizer,art:Art,url:(key:string)=>string,selected:StudentId){
 const t=(key:string,vars?:Record<string,string|number>)=>loc.t(key,vars),name=(id:StudentId)=>fixedStudent(id)?.en||t(id),student=fixedStudent(state.student),owned=roster.unlocked(state.student),native=getSkill(roster.nativeSkill(state.student)),equippedSkill=roster.skill(state.student);
 const price=SKILL_PRICES,freeLook=wallet.trialActive,trialStudent=!!student&&temporaryAccess(wallet,'cast-'+state.student);
 const button=(act:string,text:string,disabled=false,cls='primary')=>`<button class="button ${cls}" data-act="${act}" ${disabled?'disabled':''}>${text}</button>`;
 const coins=(n:number)=>`<i class="coin-disk" aria-hidden="true"></i> ${n} ${t('shop.coinUnit')}`;
 const loadingArt=(id:string)=>url('v51-'+id)||url('v50-'+id);
 const home=state.previewStyle?.startsWith('home-')?state.previewStyle:styles.home;
 const homeProduct=COSMETICS.find(c=>c.id===home)!;
 const homePreview=(id:string)=>`<div class="shop-home-display55"><img src="${url(homeSceneKey(id))}" alt="${safe(loc.pick(COSMETICS.find(c=>c.id===id)!))}" draggable="false">${homeAtmosphereHTML(homeScene(id),true)}<div class="home-preview-label55"><strong>HKU Survival Simulator</strong><span>${t('shop.homePreview')}</span></div></div>`;
 const report=state.previewStyle?.startsWith('report-')?state.previewStyle:styles.report;
 const loading=state.previewStyle?.startsWith('loading-')?state.previewStyle:styles.loading;
 const loadingProduct=COSMETICS.find(c=>c.id===loading)!;
 const scene=loading.replace('loading-','');
 const victory=state.previewStyle?.startsWith('victory-')?state.previewStyle:styles.victory(state.student);
 const displayVictory=state.tab==='victory'&&state.previewStyle?.startsWith('victory-');
 const pose=displayVictory?victory==='victory-hug'?'hug':victory==='victory-peace'?'peace':'victory':'front';
 const avatar=url((pose==='hug'||pose==='peace'?'v49-':'char-')+state.student+'-'+pose);
 const portrait=url('char-'+state.student+'-front');
 let products='';
 if(state.tab==='students')products=ALL_STUDENTS.map(id=>{const c=fixedStudent(id),isOwned=roster.unlocked(id);return `<button class="shop-student ${id===state.student?'selected':''} ${isOwned?'owned':'locked'}" data-act="shop-view:${id}" aria-pressed="${id===state.student}">${art('char-'+id+'-front','',name(id))}<b>${safe(name(id))}</b><small>${c&&temporaryAccess(wallet,'cast-'+id)?loc.pick(FIRST_LOOK_COPY.badge):isOwned?t(c?'shop.owned':'shop.free'):coins(c!.price)}</small>${id===selected?'<span class="shop-equipped">✓</span>':''}</button>`}).join('');
 if(state.tab==='skills')products=[...Object.values(SKILLS),...PREMIUM_SKILLS].sort((a,b)=>SKILL_PRICES[a.id]-SKILL_PRICES[b.id]).map(s=>{const canEquip=roster.canEquip(state.student,s.id),isOwned=wallet.owns('skill-'+s.id)||roster.nativeSkill(state.student)===s.id,equipped=equippedSkill.id===s.id,signature=roster.nativeSkill(state.student)===s.id,temporary=!signature&&temporaryAccess(wallet,'skill-'+s.id);return `<article class="shop-product ${equipped?'equipped':''}" data-product="skill-${s.id}" data-price="${price[s.id]}" data-signature="${signature}" data-trial="${temporary}" data-passive="${isPassiveSkill(s.id)}">${art('v50-icon-'+s.id,'shop-product-art')}<h3>${loc.pick(s)}</h3>${signature?`<span class="skill-signature55">${t('shop.native')}</span>`:isPassiveSkill(s.id)?`<span class="skill-passive74">${loc.pick({en:'Passive · persistent',zh:'被动 · 持续生效'})}</span>`:''}<p>${loc.pick(s.description)}</p><div class="shop-product-actions">${button('shop-preview-skill:'+s.id,t('shop.trySkill'),false,'secondary')}${button(isOwned?'shop-equip-skill:'+s.id:'shop-buy-skill:'+s.id,isOwned?temporary?loc.pick(equipped?TRIAL_COPY75.equipped:TRIAL_COPY75.equip):t(equipped?'shop.equipped':'shop.equip'):coins(price[s.id]),isOwned?equipped||!canEquip:wallet.coins<price[s.id])}</div></article>`}).join('');
 if(['victory','report','home','loading'].includes(state.tab))products=COSMETICS.filter(c=>c.category===state.tab).map(c=>{
  const isOwned=styles.owns(c.id),equipped=c.category==='victory'?styles.victory(state.student)===c.id:c.category==='report'?styles.report===c.id:c.category==='home'?styles.home===c.id:styles.loading===c.id,temporary=c.price>0&&temporaryAccess(wallet,c.id);
  const preview=c.category==='home'?`<div class="shop-home-thumbnail55">${homePreview(c.id)}</div>`:c.category==='loading'?`<div class="shop-scene-thumbnail" style="--book-scene:url('${loadingArt(c.id)}')"><img src="${loadingArt(c.id)}" alt="${safe(loc.pick(c))}" draggable="false"><div>${bookVisualHTML(c.id.replace('loading-',''))}</div></div>`:c.category==='report'?`<div class="shop-report-thumbnail">${cardPreview(c.id,name(state.student),portrait,loc,url)}</div>`:art('v50-icon-'+c.id,'shop-product-art');
  return `<article class="shop-product style-${c.id} product-${c.category}" data-product="${c.id}" data-price="${c.price}" data-trial="${temporary}">${preview}<h3>${loc.pick(c)}</h3>${c.category==='home'&&c.price===0?`<span class="skill-signature55">${t('shop.freeScene')}</span>`:''}<p>${loc.pick(c.description)}</p><div class="shop-product-actions">${button('shop-preview-style:'+c.id,t('shop.preview'),false,'secondary')}${button(isOwned?'shop-equip-style:'+c.id:'shop-buy-style:'+c.id,isOwned?temporary?loc.pick(equipped?TRIAL_COPY75.equipped:TRIAL_COPY75.equip):t(equipped?'shop.equipped':'shop.equip'):coins(c.price),isOwned?equipped:wallet.coins<c.price)}</div></article>`;
 }).join('');
 const isLoading=state.tab==='loading',isReport=state.tab==='report',isHome=state.tab==='home';
 const display=isHome?homePreview(home):isLoading?`<div class="shop-scene-background" style="background-image:url('${loadingArt(loading)}')"></div>${scene==='rain'?'<div class="shop-rainlayer" aria-hidden="true"></div>':''}<div class="shop-scene-book">${bookVisualHTML(scene)}</div>`:isReport?cardPreview(report,name(state.student),portrait,loc,url):`<div class="shop-avatar-shadow"></div><canvas id="shopFXCanvas" width="648" height="684" aria-hidden="true"></canvas><img id="shopAvatar" class="shop-avatar" src="${avatar}" alt="${safe(name(state.student))}" draggable="false"><span id="shopSkillCountdown" class="shop-skill-countdown">${shopSkillPreviewLabel(state,loc)}</span>`;
 return `<div class="modal-scrim campus-shop-scrim"><section class="campus-shop shop-v51" role="dialog" aria-modal="true" aria-labelledby="shopTitle"><header><div><span class="eyebrow">${t('shop.kicker')}</span><h2 id="shopTitle">${t('shop.title')}</h2></div><div class="shop-wallet"><i class="coin-disk" aria-hidden="true"></i><div><small>${t('shop.coins')}</small><b id="shopCoins">${wallet.coinsText}</b></div><details><summary aria-label="${t('shop.earn')}">?</summary><p>${t('shop.earnBody')}</p></details></div>${button('shop-close','×',false,'secondary shop-close')}</header><div class="shop-layout"><aside class="shop-left"><div class="shop-stage shop-preview-${state.tab} ${displayVictory?'is-victory':'is-idle'}" data-preview="${isHome?home:isLoading?loading:isReport?report:state.student}" style="--book-scene:url('${loadingArt(loading)}');background-image:url('${url('bg-B07')}')">${display}</div>${isHome?`<h3>${loc.pick(homeProduct)}</h3><p class="shop-quote">${loc.pick(homeProduct.description)}</p><small class="shop-native-note55">${t('shop.homeHint')}</small><p class="shop-safe-note">${t('shop.sharedPrice')}</p>`:isLoading?`<h3>${loc.pick(loadingProduct)}</h3><p class="shop-quote">${loc.pick(loadingProduct.description)}</p><p class="shop-safe-note">${t('shop.sharedPrice')}</p>`:`<h3>${safe(name(state.student))}</h3><p class="shop-quote">“${(student?loc.pick(student.quote):t(state.student+'.detail')).replace(/^[“\"]|[”\"]$/g,'')}”</p><small class="shop-native-note55">${t('cast.signature')}: ${loc.pick(native)}${equippedSkill.id!==native.id?`<br>${t('shop.equippedSkill')}: ${loc.pick(equippedSkill)}`:''}</small>${state.tab==='students'?button(owned?'shop-use-student:'+state.student:'shop-buy-student:'+state.student,owned?trialStudent?loc.pick(state.student===selected?TRIAL_COPY75.selected:TRIAL_COPY75.select):t(state.student===selected?'shop.selected':'shop.useStudent'):freeLook?loc.pick(FIRST_LOOK_COPY.button):t('shop.unlock')+' · '+coins(student!.price),owned?state.student===selected:!freeLook&&wallet.coins<student!.price):`<p class="shop-safe-note">${t('shop.previewSafe')}</p>`}`}</aside><div class="shop-right"><nav class="shop-tabs">${(['students','skills','victory','report','home','loading'] as ShopTab[]).map(tab=>button('shop-tab:'+tab,t('shop.tab.'+tab)+(freeLook&&state.notices.tabUnread(tab)?'<span class="first-look-dot64" aria-hidden="true"></span>':''),false,'secondary '+(state.tab===tab?'chosen':'')+(freeLook?' first-look-tab64':''))).join('')}</nav>${trialShopBanner75(wallet,loc)}<p class="shop-section-note">${freeLook?loc.pick(FIRST_LOOK_COPY.badge):t('shop.note.'+state.tab)}</p><div class="shop-products ${state.tab==='students'?'student-products':''}" data-preserve-scroll="shop-${state.tab}">${products}</div><footer><span id="shopNotice" role="status"></span><small>${t('cast.local')}</small></footer></div></div></section></div>`;
}
