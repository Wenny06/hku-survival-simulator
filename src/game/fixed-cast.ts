import {SKILLS,PREMIUM_SKILLS,SKILL_PRICES,isSkillId,type SkillId} from './skills.ts';
import type {CharacterId,StudentId} from './config.ts';
import type {ProgressStorage} from './device-progress.ts';

export type FixedStudentId='U01'|'U02'|'U03'|'U04'|'U05'|'U06'|'U07'|'U08'|'U09'|'U10';
export interface FixedStudent {id:FixedStudentId;en:string;zh:string;quote:{en:string;zh:string};theme:{en:string;zh:string};price:number;base:CharacterId;skill:SkillId}
export const FIXED_CAST:readonly FixedStudent[]=[
 {id:'U01',en:'Aurora',zh:'Aurora',quote:{en:'My wings are ready. My slides? Almost.',zh:'翅膀准备好了，幻灯片嘛……快了。'},theme:{en:'Campus Angel',zh:'校园天使'},price:680,base:'F01',skill:'shield'},
 {id:'U02',en:'Celine',zh:'Celine',quote:{en:'This palace has a very strict attendance policy.',zh:'这宫里的考勤，倒是格外严格。'},theme:{en:'Palace Scholar',zh:'宫廷学者'},price:720,base:'F01',skill:'pulse'},
 {id:'U03',en:'Nico',zh:'Nico',quote:{en:'Deadline detected. Switching to turbo.',zh:'检测到DDL，切换加速模式。'},theme:{en:'Neon Commuter',zh:'霓虹通勤客'},price:380,base:'M02',skill:'laser'},
 {id:'U04',en:'Jade',zh:'Jade',quote:{en:'A tiny frog. A very large reading list.',zh:'小小一只蛙，大大一堆阅读。'},theme:{en:'Frog Club',zh:'小蛙同学'},price:460,base:'F02',skill:'slow'},
 {id:'U05',en:'Felix',zh:'Felix',quote:{en:'Nine lives. One group presentation.',zh:'九条命，抵不住一场小组演示。'},theme:{en:'Catnap Club',zh:'猫猫困困会'},price:420,base:'M01',skill:'shield'},
 {id:'U06',en:'Sienna',zh:'Sienna',quote:{en:'Colour-coded notes, slightly chaotic mornings.',zh:'笔记井井有条，早晨乱七八糟。'},theme:{en:'Studio Days',zh:'创意工作室'},price:180,base:'F02',skill:'pulse'},
 {id:'U07',en:'Rowan',zh:'Rowan',quote:{en:'First the lecture. Then the beach.',zh:'先上课，再去海边。'},theme:{en:'Coastal Casual',zh:'海风日常'},price:160,base:'M01',skill:'slow'},
 {id:'U08',en:'Aria',zh:'Aria',quote:{en:'My next destination is a passing grade.',zh:'下一站，顺利及格。'},theme:{en:'Orbit After Class',zh:'课后漫游'},price:360,base:'F01',skill:'laser'},
 {id:'U09',en:'Hugo',zh:'Hugo',quote:{en:'The evidence suggests I need more coffee.',zh:'根据现有证据，我需要再来杯咖啡。'},theme:{en:'Case Closed',zh:'校园侦探'},price:240,base:'M02',skill:'shield'},
 {id:'U10',en:'Luna',zh:'Luna',quote:{en:'If only I could enchant this assignment.',zh:'要是作业也能施个魔法就好了。'},theme:{en:'Moonlight Major',zh:'月光魔法系'},price:620,base:'F01',skill:'pulse'},
];
export const fixedStudent=(id:unknown)=>FIXED_CAST.find(s=>s.id===id);
export const isFixedStudent=(id:unknown):id is FixedStudentId=>!!fixedStudent(id);
export const castAssetId=(key:string)=>key.match(/^(?:char-|v49-|v50-|v52-portrait-|v47-(?:bedroom|train)-)(U0[1-9]|U10)(?:-|$)/)?.[1] as FixedStudentId|undefined;
export const preloadFixedAsset=(key:string,active:string|null)=>!castAssetId(key)||castAssetId(key)===active||key.endsWith('-front')||key.endsWith('-portrait');
export const premiumPurchase=(id:string)=>{
 const student=FIXED_CAST.find(s=>'cast-'+s.id===id);if(student)return{id,price:student.price};
 const skill=id.startsWith('skill-')?id.slice(6):null;return isSkillId(skill)?{id,price:SKILL_PRICES[skill]}:undefined;
};
export const getSkill=(id:SkillId)=>[...Object.values(SKILLS),...PREMIUM_SKILLS].find(s=>s.id===id)!;
export const ROSTER_KEY='hku-fixed-cast-v1';
interface RosterData{version:1;selectedId:StudentId|null;equipped:Partial<Record<StudentId,SkillId>>}
interface Wallet{owns(id:string):boolean}
/** The roster only stores fixed IDs. The retired DIY data is never executed or erased. */
export class FixedRoster{
 private data:RosterData={version:1,selectedId:null,equipped:{}};
 private storage:ProgressStorage|null;private wallet:Wallet;
 private dirtySelection=false;
 private dirtySkills=new Map<StudentId,SkillId>();
 constructor(storage:ProgressStorage|null,wallet:Wallet){this.storage=storage;this.wallet=wallet;this.reload()}
 unlocked(id:StudentId){return ['M01','F01','M02','F02'].includes(id)||isFixedStudent(id)&&this.wallet.owns('cast-'+id)}
 nativeSkill(id:StudentId):SkillId{return fixedStudent(id)?.skill||SKILLS[id as CharacterId]?.id||'slow'}
 canEquip(id:StudentId,skill:SkillId){return isSkillId(skill)&&this.unlocked(id)&&(this.nativeSkill(id)===skill||this.wallet.owns('skill-'+skill))}
 skill(id:StudentId){const equipped=this.data.equipped[id];return getSkill(equipped&&this.canEquip(id,equipped)?equipped:this.nativeSkill(id))}
 get selectedId(){return this.data.selectedId&&this.unlocked(this.data.selectedId)?this.data.selectedId:null}
 select(id:StudentId){this.reload();if(!this.unlocked(id))return false;this.data.selectedId=id;this.dirtySelection=true;this.save();return true}
 equip(id:StudentId,skill:SkillId){this.reload();if(!this.canEquip(id,skill))return false;this.data.equipped[id]=skill;this.dirtySkills.set(id,skill);this.save();return true}
 /** Persist safe defaults after temporary shop access ends. Public getters also
  * enforce current access between this normalization and the next UI update. */
 normalizeAccess(){
  this.reload();if(this.data.selectedId&&!this.unlocked(this.data.selectedId))this.data.selectedId=null;
  for(const [id,skill]of Object.entries(this.data.equipped))if(!this.canEquip(id as StudentId,skill!))delete this.data.equipped[id as StudentId];
  this.save();
 }
 /** Merge persisted fields with only this tab's pending edits. A temporary
  * write failure must not freeze all other students' later choices. */
 reload(){
  if(!this.storage)return;
  try{
   const raw=this.storage.getItem(ROSTER_KEY),p=raw?JSON.parse(raw):null;if(p!==null&&p.version!==1)return;
   const next:RosterData={version:1,selectedId:this.unlocked(p?.selectedId)?p.selectedId:null,equipped:{}};
   if(p?.equipped&&typeof p.equipped==='object')for(const [id,skill]of Object.entries(p.equipped))if(this.canEquip(id as StudentId,skill as SkillId))next.equipped[id as StudentId]=skill as SkillId;
   if(this.dirtySelection)next.selectedId=this.data.selectedId&&this.unlocked(this.data.selectedId)?this.data.selectedId:null;
   for(const [id,skill]of this.dirtySkills)if(this.canEquip(id,skill))next.equipped[id]=skill;
   this.data=next;
  }catch{/* Keep pending edits in tab memory while persisted reads are unavailable. */}
 }
 private save(){
  if(!this.storage)return;
  try{this.storage.setItem(ROSTER_KEY,JSON.stringify(this.data));this.dirtySelection=false;this.dirtySkills.clear()}catch{/* Pending fields are merged on the next read/write attempt. */}
 }
}
