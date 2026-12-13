import type {ProgressStorage} from './device-progress.ts';

export const FIRST_LOOK_KEY='hku-first-look-v64';
const LEGACY_KEYS=['hku-avatar-workshop-v1','hku-device-progress-v1','hku-fixed-cast-v1','hku-campus-styles-v1','hku-home-guide-v54','hku-language','hku-muted','hku-volume'] as const;
type FirstLookRecord={version:1;status:'available'|'claimed'|'legacy';purchase?:string};
const fallback=new WeakMap<ProgressStorage,{record:FirstLookRecord;unsaved:boolean}>();
const validPurchase=(id:unknown):id is string=>typeof id==='string'&&/^cast-U(?:0[1-9]|10)$/.test(id);
function parse(raw:string):FirstLookRecord{
 try{const r=JSON.parse(raw);if(r?.version===1&&r.status==='available')return{version:1,status:'available'};if(r?.version===1&&r.status==='claimed'&&validPurchase(r.purchase))return{version:1,status:'claimed',purchase:r.purchase}}catch{/* A damaged existing marker must not mint another gift. */}
 return{version:1,status:'legacy'};
}
/** Separate from the wallet so a wallet reset cannot reissue the one-device gift. */
export class FirstLookGrant{
 private record:FirstLookRecord={version:1,status:'available'};
 private persistent:boolean;
 private storage:ProgressStorage|null;
 constructor(storage:ProgressStorage|null){
  this.storage=storage;this.persistent=!!storage;
  if(storage)try{
   const raw=storage.getItem(FIRST_LOOK_KEY),memory=fallback.get(storage);
   if(memory?.unsaved){this.record={...memory.record};this.persistent=false}
   else if(raw!==null)this.record=parse(raw);
   else if(memory)this.record={...memory.record};
   else this.record={version:1,status:LEGACY_KEYS.some(key=>storage.getItem(key)!==null)?'legacy':'available'};
  }catch{this.persistent=false;this.record={...(fallback.get(storage!)?.record||this.record)}}
  this.save();
 }
 reload(){if(this.storage&&this.persistent)try{const raw=this.storage.getItem(FIRST_LOOK_KEY);if(raw!==null)this.record=parse(raw)}catch{this.persistent=false}}
 get available(){this.reload();return this.record.status==='available'}
 get purchase(){this.reload();return this.record.status==='claimed'?this.record.purchase:null}
 claim(id:string){if(!validPurchase(id)||!this.available)return false;this.record={version:1,status:'claimed',purchase:id};this.save();return true}
 private save(){if(!this.storage)return;const memory={record:{...this.record},unsaved:true};fallback.set(this.storage,memory);if(this.persistent)try{this.storage.setItem(FIRST_LOOK_KEY,JSON.stringify(this.record));memory.unsaved=false}catch{this.persistent=false}}
}
