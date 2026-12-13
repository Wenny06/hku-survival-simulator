import {WORKSHOP_CATALOG,shopItem,validAppearance,appearanceItemIds} from './workshop-catalog.ts';
import type {DiyAppearance} from '../avatar-renderer.ts';
import {isSkillId,type SkillId} from './skills.ts';
import {CHAPTERS,type ChapterId,type CompletedStudent,type ProgressStorage} from './device-progress.ts';
import type {StudentId} from './config.ts';
import {isStudentId} from './config.ts';
import {cosmeticItem} from './cosmetics.ts';
import {premiumPurchase} from './fixed-cast.ts';
import {ShopTrial} from './shop-trial-v75.ts';
export const WORKSHOP_KEY='hku-avatar-workshop-v1';
export interface CustomAvatar{id:`diy-${string}`;name:string;appearance:DiyAppearance;skill:SkillId;updatedAt:number}
export interface CoinReward{id:string;coins:number;en:string;zh:string}
export interface WorkshopOptions{unlimitedCoins?:boolean;now?:()=>number}
interface WorkshopData{version:1;coins:number;owned:string[];paidSkills:SkillId[];avatars:CustomAvatar[];selectedId:string|null;claims:string[];chapterClaims:string[];clearCredits:Record<string,number>}
const free=()=>WORKSHOP_CATALOG.filter(i=>i.price===0).map(i=>i.id);
const fresh=():WorkshopData=>({version:1,coins:0,owned:free(),paidSkills:[],avatars:[],selectedId:null,claims:[],chapterClaims:[],clearCredits:{}});
export const validCustomId=(id:unknown):id is `diy-${string}`=>typeof id==='string'&&/^diy-[a-z0-9-]{8,64}$/.test(id);
export const cleanAvatarName=(name:unknown)=>typeof name==='string'?[...name.normalize('NFC').replace(/[\p{C}]/gu,'').trim()].slice(0,24).join(''):'';
const finite=(x:unknown,max=1e9):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=max;
const validSkill=(x:unknown):x is SkillId=>['slow','shield','laser','pulse'].includes(String(x));
export function parseWorkshop(raw:string|null):WorkshopData{
 try{const d=JSON.parse(raw||'null');if(!d||d.version!==1||!Array.isArray(d.avatars)||!Array.isArray(d.owned))return fresh();const out=fresh();
  if(finite(d.coins)&&Number.isInteger(d.coins))out.coins=d.coins;
  out.paidSkills=Array.isArray(d.paidSkills)?[...new Set<SkillId>(d.paidSkills.filter(isSkillId))]:[];
  // Before V5.5 slow was a free global starter item, so its presence alone is
  // not evidence of a purchase. Keep real paid unlocks; never deduct on reload.
  out.owned=[...new Set([...free(),...d.owned.filter((id:unknown)=>typeof id==='string'&&(shopItem(id)||premiumPurchase(id)||cosmeticItem(id))&&(id!=='skill-slow'||out.paidSkills.includes('slow')))])];const owns=(id:string)=>out.owned.includes(id);
  // Retired DIY avatars remain archival data even if they used the former free
  // starter slow skill. This does not give live fixed students that entitlement.
  for(const a of d.avatars.slice(0,100)){if(a&&validCustomId(a.id)&&cleanAvatarName(a.name)&&validAppearance(a.appearance)&&validSkill(a.skill)&&(owns('skill-'+a.skill)||a.skill==='slow')&&appearanceItemIds(a.appearance).every(owns)&&!out.avatars.some(x=>x.id===a.id))out.avatars.push({id:a.id,name:cleanAvatarName(a.name),appearance:{...a.appearance},skill:a.skill,updatedAt:finite(a.updatedAt)?a.updatedAt:0})}
  out.selectedId=out.avatars.some(a=>a.id===d.selectedId)?d.selectedId:null;
  const claims:string[]=Array.isArray(d.claims)?d.claims.filter((x:unknown)=>typeof x==='string'&&x.length<200):[];out.claims=[...new Set(claims.filter(x=>!x.startsWith('chapter:')))].slice(0,10000);const recent:string[]=Array.isArray(d.chapterClaims)?d.chapterClaims.filter((x:unknown)=>typeof x==='string'&&x.startsWith('chapter:')&&x.length<200):[];out.chapterClaims=[...new Set([...claims.filter(x=>x.startsWith('chapter:')),...recent])].slice(-4096);
  if(d.clearCredits&&typeof d.clearCredits==='object')for(const [id,n] of Object.entries(d.clearCredits))if(finite(n,1e6)&&Number.isInteger(n)&&isStudentId(id))out.clearCredits[id]=n;
  return out;
 }catch{return fresh()}
}
export const CHAPTER_COINS:Record<ChapterId,number>={alarm:8,metro:12,runner:18,classroom:22,boss:32};
export const chapterCoinReward=(chapter:ChapterId,stars:number,practice=false)=>Math.max(1,Math.floor((CHAPTER_COINS[chapter]+2*Math.min(5,Math.max(1,Math.floor(stars))))*(practice?.5:1)));
const achievementCoins:Record<string,number>={'first-day':20,'five-days':90,'both-campuses':50,'clean-day':35,'all-five':120,'retry-five':10,'retry-ten':18,'boss-three':12,'boss-ten':24,'work-fifty':25,'help-five':25,'water-eight':15,'water-twenty':30,'sleep-thirty':12,'food-ten':20,'burgers-five':25,'rescued-three':30,'caught-eating':6,'caught-sleeping':6};
const titleCoins:Record<string,number>={'hku-legend':65,'campus-pro':40,'morning-survivor':30,'determined-student':20,'against-the-odds':35,'fully-recharged':35,'power-nap':25,'on-the-mend':20,'on-reserves':15,'needs-a-nap':10};
export class Workshop{
 private data=fresh();persistent:boolean;private storage:ProgressStorage|null;
 private trial:ShopTrial;
 readonly unlimitedCoins:boolean;
 constructor(storage:ProgressStorage|null,options:WorkshopOptions={}){this.storage=storage;this.persistent=!!storage;this.unlimitedCoins=options.unlimitedCoins===true;this.trial=new ShopTrial(storage,{now:options.now});this.reload()}
 get trialActive(){return this.trial.active}
 get trialRemainingMs(){return this.trial.remainingMs}
 get trialEndsAt(){return this.trial.endsAt}
 /** Compatibility for earlier presentation; the grant is now temporary. */
 get freeLookAvailable(){return this.trialActive}
 /** A finite allowance drives existing affordability checks without writing a
  * fake balance into the player's ordinary earned-coin ledger. */
 get coins(){return this.unlimitedCoins?1e9:this.data.coins}
 get coinsText(){return this.unlimitedCoins?'∞':String(this.data.coins)}
 get selectedId(){return this.data.selectedId}
 get avatars(){return this.data.avatars.map(a=>structuredClone(a))}
 getAvatar(id:string|null){const a=this.data.avatars.find(a=>a.id===id);return a?structuredClone(a):null}
 ownsPermanent(id:string){const item=cosmeticItem(id);return this.data.owned.includes(id)||!!item&&!item.retired&&item.price===0}
 owns(id:string){return this.ownsPermanent(id)||this.trialActive&&!!(premiumPurchase(id)||cosmeticItem(id)&&!cosmeticItem(id)!.retired)}
 canSave(appearance:DiyAppearance,skill:SkillId){return validAppearance(appearance)&&appearanceItemIds(appearance).every(id=>this.owns(id))&&this.owns('skill-'+skill)}
 reload(){if(this.storage&&this.persistent)try{this.data=parseWorkshop(this.storage.getItem(WORKSHOP_KEY))}catch{this.persistent=false}const gifted=this.trial.legacyPurchase;if(gifted&&!this.ownsPermanent(gifted))this.data.owned.push(gifted)}
 private save(){if(this.storage&&this.persistent)try{this.storage.setItem(WORKSHOP_KEY,JSON.stringify(this.data))}catch{this.persistent=false}}
 purchase(id:string):'bought'|'owned'|'insufficient'|'unknown'{
  this.reload();const item=shopItem(id);if(!item)return'unknown';if(this.owns(id))return'owned';if(this.coins<item.price)return'insufficient';if(!this.unlimitedCoins)this.data.coins-=item.price;this.data.owned.push(id);if(item.category==='skill'&&isSkillId(item.value))this.data.paidSkills.push(item.value);this.save();return'bought';
 }
 purchaseFixed(id:string):'bought'|'owned'|'insufficient'|'unknown'{
  this.reload();const item=premiumPurchase(id)||shopItem(id);if(!item||!premiumPurchase(id)&&!id.startsWith('skill-'))return'unknown';if(this.owns(id))return'owned';if(this.coins<item.price)return'insufficient';if(!this.unlimitedCoins)this.data.coins-=item.price;this.data.owned.push(id);const skill=id.startsWith('skill-')?id.slice(6):null;if(isSkillId(skill))this.data.paidSkills.push(skill);this.save();return'bought';
 }
 purchaseCosmetic(id:string):'bought'|'owned'|'insufficient'|'unknown'{
  this.reload();const item=cosmeticItem(id);if(!item||item.retired)return'unknown';if(item.price===0||this.owns(id))return'owned';if(this.coins<item.price)return'insufficient';if(!this.unlimitedCoins)this.data.coins-=item.price;this.data.owned.push(id);this.save();return'bought';
 }
 refundRetiredCelebration():CoinReward|null{this.reload();if(!this.ownsPermanent('victory-confetti'))return null;const reward=this.credit('migration:confetti-v52',90,'Retired duplicate celebration refund','重复庆祝动作金币退还');this.save();return reward}
 refundRetiredWardrobe():CoinReward|null{
  this.reload();const spent=this.data.owned.reduce((sum,id)=>{const item=shopItem(id);return sum+(item&&item.category!=='skill'?item.price:0)},0);
  const reward=this.credit('migration:fixed-cast-v47',spent,'Retired DIY wardrobe refund','已退还DIY衣橱购买金币');this.save();return reward;
 }
 saveAvatar(name:string,appearance:DiyAppearance,skill:SkillId,id?:string):CustomAvatar|null{
  this.reload();const normalized=cleanAvatarName(name);if(!normalized||!this.canSave(appearance,skill))return null;
  const previous=id?this.data.avatars.find(a=>a.id===id):null;if(id&&!previous)return null;
  if(!previous&&this.data.avatars.length>=100)return null;
  const newId=previous?.id||('diy-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))) as `diy-${string}`;
  const avatar:CustomAvatar={id:newId,name:normalized,appearance:{...appearance},skill,updatedAt:Date.now()};const index=this.data.avatars.findIndex(a=>a.id===newId);if(index<0)this.data.avatars.push(avatar);else this.data.avatars[index]=avatar;this.data.selectedId=newId;this.save();return structuredClone(avatar);
 }
 select(id:string|null){this.reload();if(id!==null&&!this.getAvatar(id))return false;this.data.selectedId=id;this.save();return true}
 private credit(id:string,coins:number,en:string,zh:string):CoinReward|null{
  const ledger=id.startsWith('chapter:')?this.data.chapterClaims:this.data.claims;if(!finite(coins,1e7)||!Number.isInteger(coins)||coins<=0||ledger.includes(id))return null;
  this.data.coins=Math.min(1e9,this.data.coins+coins);ledger.push(id);if(ledger===this.data.chapterClaims&&ledger.length>4096)ledger.shift();return{id,coins,en,zh};
 }
 rewardChapter(runId:string,chapter:ChapterId,stars:number,practice=false,assisted=false):CoinReward|null{
  this.reload();if(!CHAPTERS.includes(chapter)||!runId||runId.length>100)return null;const r=this.credit(`chapter:${runId}:${chapter}`,assisted?Math.max(1,Math.floor(CHAPTER_COINS[chapter]*(practice?.5:1))):chapterCoinReward(chapter,stars,practice),'Chapter cleared','本关通关');this.save();return r;
 }
 /** Historical and new milestones are entitlement-based, so reload/render/retries cannot duplicate them. */
 syncMilestones(records:Array<{id:StudentId;record:CompletedStudent}>):CoinReward[]{
  this.reload();const rewards:CoinReward[]=[];const add=(id:string,coins:number,en:string,zh:string)=>{const r=this.credit(id,coins,en,zh);if(r)rewards.push(r)};
  for(const {id,record:r} of records){
   const credited=this.data.clearCredits[id]||0;if(r.completedRuns>credited){const count=r.completedRuns-credited;this.data.coins=Math.min(1e9,this.data.coins+25*count);rewards.push({id:`full-days:${id}:${r.completedRuns}`,coins:25*count,en:'Full-day clears',zh:'完整通关奖励'});this.data.clearCredits[id]=r.completedRuns;}
   if(r.completedRuns>0)add(`first:${id}`,50,'First clear with this student','首次使用此角色完整通关');
   for(const route of r.completedRoutes)add(`campus:${id}:${route}`,15,'Campus explored','校区探索奖励');
   for(const a of r.achievements)add(`achievement:${id}:${a}`,achievementCoins[a]||10,'Achievement unlocked','解锁成就');
   for(const a of r.titles)if(titleCoins[a])add(`title:${id}:${a}`,titleCoins[a],'Title earned','获得称号');
  }
  this.save();return rewards;
 }
}
