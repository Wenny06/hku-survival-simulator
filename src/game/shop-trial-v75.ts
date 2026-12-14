import type {ProgressStorage} from './device-progress.ts';
import {FIRST_LOOK_KEY} from './first-look-v64.ts';

export const SHOP_TRIAL_KEY='hku-shop-trial-v75';
export const SHOP_TRIAL_MS=5*24*60*60*1000;
const ORIGINAL_SHOP_TRIAL_MS=24*60*60*1000;
export type ShopTrialRecord={version:1;status:'trial';startedAt:number;endsAt:number}|{version:1;status:'legacy'};
export interface ShopTrialOptions{now?:()=>number}
const LEGACY_KEYS=['hku-avatar-workshop-v1','hku-device-progress-v1','hku-fixed-cast-v1','hku-campus-styles-v1','hku-home-guide-v54','hku-language','hku-muted','hku-volume','hku-playtest-wallet-v69'] as const;
const fallback=new WeakMap<ProgressStorage,{record:ShopTrialRecord;unsaved:boolean}>();
let nullFallback:ShopTrialRecord|null=null;
const legacy=():ShopTrialRecord=>({version:1,status:'legacy'});
const timestamp=(value:unknown):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0&&value<=8.64e15;
export function parseShopTrial(raw:string|null):ShopTrialRecord|null{
 try{
  const r=raw===null?null:JSON.parse(raw);if(r?.version!==1)return null;if(r.status==='legacy')return legacy();
  if(r.status==='trial'&&timestamp(r.startedAt)&&timestamp(r.endsAt)&&[ORIGINAL_SHOP_TRIAL_MS,SHOP_TRIAL_MS].includes(r.endsAt-r.startedAt)&&timestamp(r.startedAt+SHOP_TRIAL_MS)){
   // Extend a valid old pass from its original arrival time, never from today.
   return{version:1,status:'trial',startedAt:r.startedAt,endsAt:r.startedAt+SHOP_TRIAL_MS};
  }
 }catch{/* Existing invalid markers never restart a trial. */}
 return null;
}
function oldGrant(raw:string|null):'available'|'claimed'|'legacy'|null{
 if(raw===null)return null;
 try{const r=JSON.parse(raw);if(r?.version===1&&r.status==='available')return'available';if(r?.version===1&&r.status==='claimed'&&/^cast-U(?:0[1-9]|10)$/.test(r.purchase))return'claimed';}catch{/* A damaged old marker belongs to an existing device. */}
 return'legacy';
}
/** The wall-clock window is fixed on the first eligible visit. Its marker is
 * separate from coins and ownership, so reloading or resetting a wallet cannot
 * promote a temporary item or restart the five days. */
export class ShopTrial{
 private record:ShopTrialRecord=legacy();private storage:ProgressStorage|null;private now:()=>number;private persistent:boolean;
 constructor(storage:ProgressStorage|null,options:ShopTrialOptions={}){
  this.storage=storage;this.now=options.now||Date.now;this.persistent=!!storage;
  if(!storage){this.record=nullFallback?{...nullFallback}:this.start();nullFallback={...this.record};return;}
  let migrate=false;
  try{
   const raw=storage.getItem(SHOP_TRIAL_KEY),memory=fallback.get(storage);
   if(memory?.unsaved){this.record={...memory.record};this.persistent=false;}
   else if(raw!==null)this.record=parseShopTrial(raw)||legacy();
   else if(memory)this.record={...memory.record};
   else{const old=oldGrant(storage.getItem(FIRST_LOOK_KEY));migrate=old==='available';this.record=migrate||old===null&&!LEGACY_KEYS.some(key=>storage.getItem(key)!==null)?this.start():legacy();}
  }catch{this.persistent=false;this.record={...(fallback.get(storage)?.record||this.start())};}
  this.save();
  // Retire an unclaimed old grant only after the replacement window is saved.
  if(migrate&&this.persistent)try{storage.setItem(FIRST_LOOK_KEY,JSON.stringify(legacy()));}catch{/* The trial's own marker remains authoritative. */}
 }
 private time(){try{const value=this.now();return timestamp(value)?value:NaN;}catch{return NaN;}}
 private start():ShopTrialRecord{const startedAt=this.time();return timestamp(startedAt)&&timestamp(startedAt+SHOP_TRIAL_MS)?{version:1,status:'trial',startedAt,endsAt:startedAt+SHOP_TRIAL_MS}:legacy();}
 reload(){if(this.storage&&this.persistent)try{const raw=this.storage.getItem(SHOP_TRIAL_KEY);if(raw!==null)this.record=parseShopTrial(raw)||legacy();}catch{this.persistent=false;}}
 get endsAt(){this.reload();return this.record.status==='trial'?this.record.endsAt:null;}
 get remainingMs(){this.reload();if(this.record.status!=='trial')return 0;const now=this.time();return Number.isFinite(now)&&now>=this.record.startedAt?Math.max(0,Math.min(SHOP_TRIAL_MS,this.record.endsAt-now)):0;}
 get active(){return this.remainingMs>0;}
 get legacyPurchase(){
  if(!this.storage)return null;
  try{const raw=this.storage.getItem(FIRST_LOOK_KEY),r=raw===null?null:JSON.parse(raw);return r?.version===1&&r.status==='claimed'&&typeof r.purchase==='string'&&/^cast-U(?:0[1-9]|10)$/.test(r.purchase)?r.purchase as string:null;}catch{return null;}
 }
 private save(){if(!this.storage)return;const memory={record:{...this.record},unsaved:true};fallback.set(this.storage,memory);if(this.persistent)try{this.storage.setItem(SHOP_TRIAL_KEY,JSON.stringify(this.record));memory.unsaved=false;}catch{this.persistent=false;}}
}
