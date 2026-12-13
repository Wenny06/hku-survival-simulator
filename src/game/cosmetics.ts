import type {StudentId} from './config.ts';
import {isStudentId} from './config.ts';
import type {ProgressStorage} from './device-progress.ts';
export type CosmeticCategory='victory'|'report'|'loading'|'home';
export interface CosmeticItem{id:string;category:CosmeticCategory;price:number;en:string;zh:string;description:{en:string;zh:string};retired?:boolean}
export const COSMETICS:readonly CosmeticItem[]=[
 {id:'home-day',category:'home',price:0,en:'Clear Morning',zh:'晴朗早晨',description:{en:'The familiar glass corridor, bright skies and a new day.',zh:'熟悉的玻璃长廊，晴空下开始新的一天。'}},
 {id:'home-rain',category:'home',price:0,en:'Misty Rain Morning',zh:'朦胧雨晨',description:{en:'Soft morning mist and raindrops on the campus glass.',zh:'晨雾轻笼校园，雨滴沿玻璃轻轻落下。'}},
 {id:'home-sunset',category:'home',price:180,en:'Golden Campus Evening',zh:'落日校园',description:{en:'Warm sunset light and drifting leaves after class.',zh:'暖金色落日，陪着飘落树叶慢慢收课。'}},
 {id:'home-night',category:'home',price:220,en:'Starlit Campus',zh:'星夜校园',description:{en:'A quiet blue campus beneath a gently twinkling sky.',zh:'蓝调校园归于安静，窗外星光轻轻闪烁。'}},
 {id:'victory-classic',category:'victory',price:0,en:'Small Victory',zh:'小小胜利',description:{en:'Your familiar celebration, with a little sparkle.',zh:'熟悉的庆祝动作，多一点闪亮。'}},
 {id:'victory-peace',category:'victory',price:100,en:'Peace, Deadlines!',zh:'DDL，比个耶',description:{en:'A cheerful peace-sign finish.',zh:'对着镜头比个耶，这一局拿下。'}},
 {id:'victory-hug',category:'victory',price:120,en:'Bag Full of Courage',zh:'抱住我的勇气',description:{en:'Hug your bag. You made it.',zh:'抱紧书包，今天也撑过来了。'}},
 {id:'report-journal',category:'report',price:0,en:'Campus Journal',zh:'校园手账',description:{en:'Stamps, notes and a morning worth keeping.',zh:'用印章和便签收藏今天的冒险。'}},
 {id:'report-ticket',category:'report',price:160,en:'Last Train Ticket',zh:'赶上了这班车',description:{en:'A teal transit-ticket report.',zh:'一张蓝绿车票，记录你的校园行程。'}},
 {id:'report-student',category:'report',price:180,en:'Student ID Edition',zh:'生存学生证',description:{en:'Your student-card style survival report.',zh:'把生存成绩印在你的专属学生证上。'}},
 {id:'loading-day',category:'loading',price:0,en:'First Light',zh:'晨光手账',description:{en:'A bright desk, an open map and a fresh start.',zh:'阳光、校园地图，今天重新出发。'}},
 {id:'loading-rain',category:'loading',price:140,en:'Rainy Campus Stop',zh:'雨中的候车角',description:{en:'A sheltered transit nook, rain on glass and a bag ready to go.',zh:'躲进温暖候车角，听雨滴轻敲玻璃。'}},
 {id:'loading-sunset',category:'loading',price:180,en:'Golden Hour Library',zh:'落日图书馆',description:{en:'A quiet library, golden shelves and one last chapter.',zh:'走进落日图书馆，把今天读完。'}},
];
const retiredConfetti:CosmeticItem={id:'victory-confetti',category:'victory',price:90,en:'Retired celebration',zh:'已合并的庆祝动作',description:{en:'Its coins have been returned.',zh:'购买金币已退还。'},retired:true};
export const cosmeticItem=(id:string)=>COSMETICS.find(x=>x.id===id)||(id==='victory-confetti'?retiredConfetti:undefined);
export const COSMETIC_KEY='hku-campus-styles-v1';
interface Wallet{owns(id:string):boolean}
interface Preferences{version:1;victories:Partial<Record<StudentId,string>>;report:string;loading:string;home:string}
export class CampusStyles{
 private data:Preferences={version:1,victories:{},report:'report-journal',loading:'loading-day',home:'home-day'};
 private storage:ProgressStorage|null;private wallet:Wallet;
 private dirtyVictories=new Map<StudentId,string>();
 private dirtyShared=new Map<'report'|'loading'|'home',string>();
 constructor(storage:ProgressStorage|null,wallet:Wallet){this.storage=storage;this.wallet=wallet;this.reload()}
 owns(id:string){const c=cosmeticItem(id);return !!c&&!c.retired&&(c.price===0||this.wallet.owns(id))}
 victory(id:StudentId){const key=this.data.victories[id]||'victory-classic';return key!=='victory-confetti'&&this.owns(key)?key:'victory-classic'}
 get report(){return this.owns(this.data.report)?this.data.report:'report-journal'}
 get loading(){return this.owns(this.data.loading)?this.data.loading:'loading-day'}
 get home(){return this.owns(this.data.home)?this.data.home:'home-day'}
 equip(id:string,student:StudentId){
  this.reload();const c=cosmeticItem(id);if(!c||c.retired||!this.owns(id))return false;
  if(c.category==='victory'){if(!isStudentId(student))return false;this.data.victories[student]=id;this.dirtyVictories.set(student,id)}
  else{this.data[c.category]=id;this.dirtyShared.set(c.category,id)}
  this.save();return true;
 }
 /** Expired trial preferences return to valid permanent/default styles. */
 normalizeAccess(){
  this.reload();for(const [id,item]of Object.entries(this.data.victories))if(!this.owns(item!))delete this.data.victories[id as StudentId];
  if(!this.owns(this.data.report))this.data.report='report-journal';if(!this.owns(this.data.loading))this.data.loading='loading-day';if(!this.owns(this.data.home))this.data.home='home-day';
  this.save();
 }
 /** Retain local pending fields while accepting unrelated newer choices. */
 reload(){
  if(!this.storage)return;
  try{
   const raw=this.storage.getItem(COSMETIC_KEY),p=raw?JSON.parse(raw):null;if(p!==null&&p.version!==1)return;
   const next:Preferences={version:1,victories:{},report:'report-journal',loading:'loading-day',home:'home-day'};
   if(p?.victories&&typeof p.victories==='object')for(const [id,item]of Object.entries(p.victories))if(isStudentId(id)&&typeof item==='string'&&cosmeticItem(item)?.category==='victory'&&this.owns(item))next.victories[id]=item;
   for(const k of ['report','loading','home'] as const)if(typeof p?.[k]==='string'&&cosmeticItem(p[k])?.category===k&&this.owns(p[k]))next[k]=p[k];
   for(const [id,item]of this.dirtyVictories)if(this.owns(item))next.victories[id]=item;
   for(const [category,item]of this.dirtyShared)if(this.owns(item))next[category]=item;
   this.data=next;
  }catch{/* Keep pending edits in tab memory while persisted reads are unavailable. */}
 }
 private save(){
  if(!this.storage)return;
  try{this.storage.setItem(COSMETIC_KEY,JSON.stringify(this.data));this.dirtyVictories.clear();this.dirtyShared.clear()}catch{/* Retry only pending fields after storage recovers. */}
 }
}
