import test from 'node:test';
import assert from 'node:assert/strict';
import {CampusShopState,campusShopHTML,ALL_STUDENTS} from '../src/campus-shop.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {FIXED_CAST,FixedRoster,getSkill} from '../src/game/fixed-cast.ts';
import {SKILL_PRICES,type SkillId} from '../src/game/skills.ts';
import {COSMETICS,CampusStyles} from '../src/game/cosmetics.ts';
import {homeScene,homeSceneKey,homeAtmosphereHTML} from '../src/home-scenes-v55.ts';
import {Localizer,type Language} from '../src/i18n.ts';

class Storage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
function setup(lang:Language='en',coins=10000,extraOwned:string[]=[]){
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins,owned:[...FIXED_CAST.map(s=>'cast-'+s.id),...extraOwned],avatars:[],claims:['existing-record'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),loc=new Localizer(lang),state=new CampusShopState();
 const url=(key:string)=>'/actual/'+key+'.webp',art=(key:string,cls='',alt='')=>`<img class="${cls}" src="${url(key)}" alt="${alt}">`;
 return{storage,wallet,roster,styles,loc,state,url,render:()=>campusShopHTML(state,wallet,roster,styles,loc,art,url,state.student)};
}
const escape=(text:string)=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function product(html:string,id:string){const match=html.match(new RegExp(`<article\\b[^>]*data-product="${escape(id)}"[^>]*>([\\s\\S]*?)<\\/article>`));assert.ok(match,'Missing product '+id);return match[1]}
function action(html:string,id:string){const match=html.match(new RegExp(`<button\\b[^>]*data-act="${escape(id)}"[^>]*>[\\s\\S]*?<\\/button>`));assert.ok(match,'Missing action '+id);return match[0]}
const visiblePrice=(button:string)=>Number(button.match(/<\/i>\s*(\d+)\s/)?.[1]);

test('equipping a purchased skill never relabels Luna’s immutable signature or makes it a paid skill',()=>{
 for(const lang of ['en','zh'] as const){const q=setup(lang);q.state.student='U10';q.state.tab='skills';assert.equal(q.roster.nativeSkill('U10'),'pulse');assert.equal(q.wallet.purchaseFixed('skill-laser'),'bought');assert.equal(q.roster.equip('U10','laser'),true);const coins=q.wallet.coins,html=q.render(),note=html.match(/<small class="shop-native-note55">([\s\S]*?)<\/small>/)?.[1];
  assert.equal(note,`${q.loc.t('cast.signature')}: ${q.loc.pick(getSkill('pulse'))}<br>${q.loc.t('shop.equippedSkill')}: ${q.loc.pick(getSkill('laser'))}`);
  const signature=product(html,'skill-pulse'),equipped=product(html,'skill-laser');assert.match(signature,/skill-signature55/);assert.doesNotMatch(signature,/shop-buy-skill:pulse/);assert.doesNotMatch(action(signature,'shop-equip-skill:pulse'),/ disabled/);assert.doesNotMatch(equipped,/skill-signature55/);assert.match(action(equipped,'shop-equip-skill:laser'),/ disabled/);assert.equal(q.wallet.coins,coins);assert.equal(q.wallet.owns('skill-pulse'),false);
 }
});

test('the visible skill purchase buttons charge the same canonical price for all14 students and never offer nonnative skills free',()=>{
 for(const lang of ['en','zh'] as const){const q=setup(lang);q.state.tab='skills';for(const id of ALL_STUDENTS){q.state.select(id);const html=q.render(),signature=q.roster.nativeSkill(id);for(const skill of Object.keys(SKILL_PRICES) as SkillId[]){const card=product(html,'skill-'+skill);if(skill===signature){assert.match(card,/skill-signature55/);assert.doesNotMatch(card,/shop-buy-skill:/);assert.match(action(card,'shop-equip-skill:'+skill),/ disabled/)}else{assert.doesNotMatch(card,/skill-signature55/);const button=action(card,'shop-buy-skill:'+skill);assert.equal(visiblePrice(button),SKILL_PRICES[skill],id+':'+skill);assert.doesNotMatch(button,/ disabled/);assert.doesNotMatch(card,/shop-equip-skill:/)}}}
  assert.equal(q.wallet.coins,10000);for(const skill of Object.keys(SKILL_PRICES))assert.equal(q.wallet.owns('skill-'+skill),false);
 }
 const old=setup('zh',199,['skill-slow']);old.state.student='U10';old.state.tab='skills';assert.match(action(product(old.render(),'skill-slow'),'shop-buy-skill:slow'),/ disabled/);assert.equal(old.wallet.owns('skill-slow'),false);assert.equal(old.wallet.coins,199);
});

test('visible cosmetic prices do not change when the store switches students',()=>{
 const q=setup();for(const tab of ['victory','report','home','loading'] as const){q.state.tab=tab;for(const id of ALL_STUDENTS){q.state.select(id);const html=q.render();for(const item of COSMETICS.filter(c=>c.category===tab)){const card=product(html,item.id);if(item.price){const button=action(card,'shop-buy-style:'+item.id);assert.equal(visiblePrice(button),item.price,id+':'+item.id);assert.doesNotMatch(button,/ disabled/)}else{assert.doesNotMatch(card,/shop-buy-style:/);assert.ok(action(card,'shop-equip-style:'+item.id))}}}}
 assert.equal(q.wallet.coins,10000);
});

test('home previews use the actual homepage scene and same weather without buying, equipping or changing game records',()=>{
 const q=setup('zh');q.state.student='U10';q.state.tab='home';const coins=q.wallet.coins,raw=q.storage.getItem(WORKSHOP_KEY);const html=q.render();assert.ok(html.indexOf('data-act="shop-tab:home"')<html.indexOf('data-act="shop-tab:loading"'));assert.equal(q.styles.home,'home-day');
 for(const item of COSMETICS.filter(c=>c.category==='home')){q.state.previewStyle=item.id;const rendered=q.render(),scene=homeScene(item.id),display=rendered.match(/<div class="shop-stage[\s\S]*?<\/aside>/)?.[0];assert.ok(display);assert.ok(display.includes(`data-preview="${item.id}"`));assert.ok(display.includes(`src="${q.url(homeSceneKey(item.id))}"`));assert.ok(display.includes(homeAtmosphereHTML(scene,true)));assert.doesNotMatch(display,/id="shopAvatar"|shop-scene-book|book3d/);const card=product(rendered,item.id);assert.ok(card.includes(`src="${q.url(homeSceneKey(item.id))}"`));assert.equal(q.styles.home,'home-day');assert.equal(q.wallet.coins,coins);assert.equal(q.storage.getItem(WORKSHOP_KEY),raw);if(item.price)assert.equal(q.wallet.owns(item.id),false)}
 assert.equal(q.styles.report,'report-journal');assert.equal(q.styles.loading,'loading-day');assert.equal(q.styles.victory('U10'),'victory-classic');
});

test('loading preview details follow the chosen scene instead of leaking a selected student’s quote or skill',()=>{
 for(const lang of ['en','zh'] as const){
  const q=setup(lang),before=q.storage.getItem(WORKSHOP_KEY);q.state.tab='loading';
  for(const student of ALL_STUDENTS)for(const scene of COSMETICS.filter(c=>c.category==='loading')){
   q.state.select(student);q.state.previewStyle=scene.id;
   const aside=q.render().match(/<aside class="shop-left">([\s\S]*?)<\/aside>/)?.[1]||'';
   assert.ok(aside.includes(`<h3>${q.loc.pick(scene)}</h3>`));assert.ok(aside.includes(q.loc.pick(scene.description)));
   assert.doesNotMatch(aside,/shop-native-note55|shop-avatar|shop-use-student/);
  }
  assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.styles.loading,'loading-day');
 }
});
