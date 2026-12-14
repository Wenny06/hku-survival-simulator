import type {ProgressStorage} from './device-progress.ts';

export const SHOP_NOTICES_KEY95='hku-shop-notices-v95';
export const SHOP_NOTICE_TABS95=['students','skills','victory','report','home','loading'] as const;
export type ShopNoticeTab95=typeof SHOP_NOTICE_TABS95[number];
type NoticeRecord={version:1;homeViewed:boolean;viewedTabs:ShopNoticeTab95[]};
const tab=(value:unknown):value is ShopNoticeTab95=>SHOP_NOTICE_TABS95.includes(value as ShopNoticeTab95);

/** Reading a reminder changes only this separate device preference. The trial
 * deadline, paid ownership and its continuing pointer are independent. */
export class ShopNotices95{
 private homeViewed=false;private viewedTabs=new Set<ShopNoticeTab95>();private storage:ProgressStorage|null;
 constructor(storage:ProgressStorage|null=null){this.storage=storage;this.reload()}
 private reload(){
  if(!this.storage)return;
  try{
   const value=JSON.parse(this.storage.getItem(SHOP_NOTICES_KEY95)||'null');
   if(value?.version!==1||typeof value.homeViewed!=='boolean'||!Array.isArray(value.viewedTabs))return;
   this.homeViewed=this.homeViewed||value.homeViewed;
   for(const id of value.viewedTabs)if(tab(id))this.viewedTabs.add(id);
  }catch{/* Keep the current page's acknowledgements if saving is unavailable. */}
 }
 private save(){
  if(!this.storage)return;
  const value:NoticeRecord={version:1,homeViewed:this.homeViewed,viewedTabs:SHOP_NOTICE_TABS95.filter(id=>this.viewedTabs.has(id))};
  try{this.storage.setItem(SHOP_NOTICES_KEY95,JSON.stringify(value))}catch{/* Current-page state still works. */}
 }
 get homeUnread(){this.reload();return !this.homeViewed}
 tabUnread(id:ShopNoticeTab95){this.reload();return !this.viewedTabs.has(id)}
 /** The first visible category has been read when its shop page opens. */
 open(id:ShopNoticeTab95='students'){
  this.reload();this.homeViewed=true;if(tab(id))this.viewedTabs.add(id);this.save();
 }
 visitTab(id:ShopNoticeTab95){
  if(!tab(id))return false;
  this.reload();const changed=!this.viewedTabs.has(id);this.viewedTabs.add(id);this.save();return changed;
 }
}
