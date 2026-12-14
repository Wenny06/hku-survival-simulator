import test from 'node:test';
import assert from 'node:assert/strict';
import {Workshop} from '../src/game/workshop.ts';
import {FixedRoster,FIXED_CAST} from '../src/game/fixed-cast.ts';
import {CampusStyles,COSMETICS} from '../src/game/cosmetics.ts';
import {Localizer} from '../src/i18n.ts';
import {CampusShopState,campusShopHTML,shopSkillPreviewLabel,trialShopBanner75} from '../src/campus-shop.ts';
import {formatTrialCountdown75,FIRST_LOOK_COPY,TRIAL_COPY75} from '../src/free-look-copy-v64.ts';
import {HomeGuideState,homeGuideHTML,homeGuideLayout,HOME_GUIDE_STEPS} from '../src/home-guide-v54.ts';
import {SKILL_PRICES} from '../src/game/skills.ts';
class Storage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
function setup(){
 const storage=new Storage();let now=1_800_000_000_000;
 const wallet=new Workshop(storage,{now:()=>now}),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),state=new CampusShopState();
 const url=(key:string)=>'/art/'+key+'.png',art=(key:string)=>`<img src="${url(key)}">`;
 return{storage,wallet,roster,styles,state,advance:(ms:number)=>{now+=ms},render:(lang:'en'|'zh'='en')=>campusShopHTML(state,wallet,roster,styles,new Localizer(lang),art,url,'M01')};
}
test('trial timer rounds up and never displays invalid or negative time',()=>{
 assert.equal(formatTrialCountdown75(120*3600_000),'120:00:00');assert.equal(formatTrialCountdown75(24*3600_000),'24:00:00');assert.equal(formatTrialCountdown75(3600_001),'01:00:01');assert.equal(formatTrialCountdown75(1),'00:00:01');assert.equal(formatTrialCountdown75(0),'00:00:00');
 for(const value of [-5,NaN,Infinity])assert.equal(formatTrialCountdown75(value),'00:00:00');
});
test('all six store categories keep their red reminder and use a time-bound countdown throughout the pass',()=>{
 const q=setup();
 for(const lang of ['en','zh'] as const)for(const tab of ['students','skills','victory','report','home','loading'] as const){q.state.tab=tab;const html=q.render(lang);assert.equal((html.match(/class="first-look-dot64"/g)||[]).length,6);assert.match(html,/data-shop-trial-clock75/);assert.ok(html.includes('120:00:00'));assert.ok(html.includes(new Localizer(lang).pick(TRIAL_COPY75.title)));assert.doesNotMatch(html,/forever|永久解锁|任选一个形象|仅限一次/)}
 q.wallet.purchaseFixed('cast-U10');q.advance(119*3600_000+59*60_000+59_000);assert.equal(q.wallet.trialActive,true);assert.match(q.render(),/00:00:01/);assert.equal((q.render().match(/class="first-look-dot64"/g)||[]).length,6);
 q.advance(1000);assert.equal(q.wallet.trialActive,false);assert.doesNotMatch(q.render(),/first-look-dot64|data-shop-trial-clock75|trial-shop-banner75/);
});
test('trial students, every non-native skill and paid styles expose usable temporary equip controls without ownership promotion',()=>{
 const q=setup();
 for(const lang of ['en','zh'] as const){const loc=new Localizer(lang);q.state.tab='students';const html=q.render(lang);assert.equal((html.match(new RegExp(loc.pick(FIRST_LOOK_COPY.badge),'g'))||[]).length,11);for(const c of FIXED_CAST){q.state.select(c.id);assert.match(q.render(lang),new RegExp(`data-act="shop-use-student:${c.id}"`));assert.equal(q.wallet.ownsPermanent('cast-'+c.id),false)}
 q.state.select('M01');q.state.tab='skills';for(const [id]of Object.entries(SKILL_PRICES)){const product=q.render(lang).match(new RegExp(`<article[^>]*data-product="skill-${id}"[^>]*>[\\s\\S]*?<\\/article>`))?.[0];assert.ok(product,id);if(id==='shield'){assert.match(product,/data-trial="false"/)}else{assert.match(product,/data-trial="true"/);assert.match(product,new RegExp(`data-act="shop-equip-skill:${id}"`));assert.ok(product.includes(loc.pick(TRIAL_COPY75.equip)));assert.equal(q.wallet.ownsPermanent('skill-'+id),false)}}
 for(const c of COSMETICS.filter(c=>c.price>0)){q.state.tab=c.category;const product=q.render(lang).match(new RegExp(`<article[^>]*data-product="${c.id}"[^>]*>[\\s\\S]*?<\\/article>`))?.[0];assert.ok(product,c.id);assert.match(product,/data-trial="true"/);assert.match(product,new RegExp(`data-act="shop-equip-style:${c.id}"`));assert.ok(product.includes(loc.pick(TRIAL_COPY75.equip)));assert.equal(q.wallet.ownsPermanent(c.id),false)}}
 assert.equal(q.wallet.coins,0);
});
test('first-visit guide emphasizes the full-store window in red and explains its start and expiry',()=>{
 const q=setup(),state=new HomeGuideState(q.storage,{seenBefore:false,freeLook:true});assert.equal(state.count,HOME_GUIDE_STEPS.length+1);
 for(const lang of ['en','zh'] as const){const html=homeGuideHTML(state,lang,homeGuideLayout({x:1000,y:160,width:120,height:42},224));assert.match(html,/height:calc\(224\*var\(--u\)\)/);assert.match(html,/<strong class="home-guide64-gift-emphasis">/);assert.ok(html.includes(lang==='zh'?'5天全商店免费':'5 days of free store access'));assert.ok(html.includes(lang==='zh'?'首次进入起':'From your first visit'));assert.ok(html.includes(lang==='zh'?'已购买内容永久保留':'paid items stay'));assert.doesNotMatch(html,/one collectible|One gift|0金币永久/)}
});
test('cannon store preview has three shells and never presents a timed effect or zero-second duration',()=>{
 const state=new CampusShopState();state.trySkill('cannon');assert.equal(state.previewRemaining,5);assert.equal(state.previewScale,1);state.tick(3);assert.equal(state.previewSkill,'cannon');assert.equal(state.previewElapsed,3);
 for(const lang of ['en','zh'] as const){const label=shopSkillPreviewLabel(state,new Localizer(lang));assert.ok(label.includes(lang==='zh'?'3发炮轰':'3 shells'));assert.doesNotMatch(label,/0\.0s|cooldown|冷却|remaining/)}
 state.tick(2);assert.equal(state.previewSkill,null);assert.equal(shopSkillPreviewLabel(state,new Localizer('en')),'');assert.equal(trialShopBanner75({trialActive:false,trialRemainingMs:0},new Localizer('en')),'');
});
