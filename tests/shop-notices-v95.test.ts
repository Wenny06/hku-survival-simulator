import test from 'node:test';
import assert from 'node:assert/strict';
import {ShopNotices95,SHOP_NOTICES_KEY95,SHOP_NOTICE_TABS95} from '../src/game/shop-notices-v95.ts';
import {homeShopReminderHTML95} from '../src/shop-reminders-v95.ts';
import {CampusShopState,campusShopHTML} from '../src/campus-shop.ts';
import {Workshop} from '../src/game/workshop.ts';
import {FixedRoster} from '../src/game/fixed-cast.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {Localizer} from '../src/i18n.ts';

class Storage{
 data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,value)}
}
const countDots=(html:string)=>(html.match(/class="first-look-dot64"/g)||[]).length;

test('opening the shop clears its own badge and the visible category, retaining every unread category',()=>{
 const storage=new Storage(),notices=new ShopNotices95(storage);
 assert.equal(notices.homeUnread,true);
 assert.ok(SHOP_NOTICE_TABS95.every(id=>notices.tabUnread(id)));
 notices.open('students');
 assert.equal(notices.homeUnread,false);assert.equal(notices.tabUnread('students'),false);
 for(const id of SHOP_NOTICE_TABS95.filter(id=>id!=='students'))assert.equal(notices.tabUnread(id),true,id);
 assert.equal(notices.visitTab('skills'),true);
 assert.equal(notices.tabUnread('skills'),false);assert.equal(notices.tabUnread('home'),true);
 assert.equal(notices.visitTab('skills'),false);
 const restored=new ShopNotices95(storage);
 assert.equal(restored.homeUnread,false);
 assert.equal(restored.tabUnread('students'),false);assert.equal(restored.tabUnread('skills'),false);
 assert.equal(restored.tabUnread('home'),true);
});

test('direct entry to home or loading settings acknowledges only the category actually shown',()=>{
 for(const id of ['home','loading'] as const){
  const notices=new ShopNotices95(new Storage());notices.open(id);
  assert.equal(notices.homeUnread,false);assert.equal(notices.tabUnread(id),false);
  for(const other of SHOP_NOTICE_TABS95.filter(tab=>tab!==id))assert.equal(notices.tabUnread(other),true);
 }
});

test('trial arrow remains after all badges are read, and disappears only when the trial is inactive',()=>{
 const notices=new ShopNotices95(new Storage());
 assert.match(homeShopReminderHTML95(true,notices),/first-look-badge64/);
 assert.match(homeShopReminderHTML95(true,notices),/first-look-arrow64/);
 notices.open();for(const id of SHOP_NOTICE_TABS95)notices.visitTab(id);
 const html=homeShopReminderHTML95(true,notices);
 assert.doesNotMatch(html,/first-look-badge64/);assert.match(html,/first-look-arrow64/);
 assert.equal(homeShopReminderHTML95(false,notices),'');
});

test('unread categories clear individually in the rendered shop without affecting the trial or ownership',()=>{
 const storage=new Storage();let now=1_800_000_000_000;
 const wallet=new Workshop(storage,{now:()=>now}),deadline=wallet.trialEndsAt;
 const roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),state=new CampusShopState(storage);
 const before=new Map(storage.data),url=(key:string)=>'/art/'+key+'.png',art=(key:string)=>`<img src="${url(key)}">`;
 const render=()=>campusShopHTML(state,wallet,roster,styles,new Localizer('zh'),art,url,'M01');
 assert.equal(countDots(render()),6);
 state.notices.open('students');assert.equal(countDots(render()),5);
 let remaining=5;
 for(const id of SHOP_NOTICE_TABS95.filter(id=>id!=='students')){
  state.tab=id;state.notices.visitTab(id);assert.equal(countDots(render()),--remaining,id);
  assert.match(render(),/data-shop-trial-clock75/);
 }
 assert.equal(wallet.trialEndsAt,deadline);assert.equal(wallet.coins,0);assert.equal(wallet.ownsPermanent('cast-U10'),false);
 for(const[key,value]of before)assert.equal(storage.getItem(key),value,key+' unchanged');
 assert.equal([...storage.data.keys()].filter(key=>!before.has(key)).join(),SHOP_NOTICES_KEY95);
 now=deadline!;assert.equal(wallet.trialActive,false);assert.equal(countDots(render()),0);
});

test('two stale tabs merge read categories instead of restoring each other’s dots',()=>{
 const storage=new Storage(),one=new ShopNotices95(storage),two=new ShopNotices95(storage);
 one.open('students');two.visitTab('skills');one.visitTab('home');two.visitTab('loading');
 const restored=new ShopNotices95(storage);
 assert.equal(restored.homeUnread,false);
 for(const id of ['students','skills','home','loading'] as const)assert.equal(restored.tabUnread(id),false,id);
 assert.equal(restored.tabUnread('report'),true);assert.equal(restored.tabUnread('victory'),true);
});

test('unavailable or damaged preference storage never prevents current-page badge dismissal',()=>{
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 const notices=new ShopNotices95(blocked);notices.open('students');notices.visitTab('home');
 assert.equal(notices.homeUnread,false);assert.equal(notices.tabUnread('home'),false);
 const storage=new Storage();storage.setItem(SHOP_NOTICES_KEY95,'bad JSON');
 const repaired=new ShopNotices95(storage);assert.equal(repaired.homeUnread,true);repaired.open('loading');
 assert.equal(new ShopNotices95(storage).tabUnread('loading'),false);
});
