import {ROUTES,type StudentId,type RouteId} from './config.ts';
import {cosmeticItem} from './cosmetics.ts';
import {isSkillId,type SkillId} from './skills.ts';
import type {ProgressStorage} from './device-progress.ts';
import type {RecordReportTheme} from './run-records-v67.ts';

export const CLEARED_LOADOUTS_KEY='hku-cleared-loadouts-v80';
export interface ClearedLoadout{skill:SkillId;victory:string;report:RecordReportTheme}
export type ClearedLoadoutSource='clear'|'legacy-current';
export interface ClearedLoadoutEntry extends ClearedLoadout{
 id:string;source:ClearedLoadoutSource;completedAt:number;routeId?:RouteId;
}
export interface ClearedLoadoutOptions{source?:ClearedLoadoutSource;completedAt?:number;routeId?:RouteId}
export interface ClearedLoadoutData{version:1;students:Partial<Record<StudentId,ClearedLoadoutEntry[]>>}

const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const student=(value:unknown):value is StudentId=>typeof value==='string'&&/^(?:M01|M02|F01|F02|U0[1-9]|U10)$/.test(value);
const date=(value:unknown):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0&&value<=8.64e15;
const source=(value:unknown):value is ClearedLoadoutSource=>value==='clear'||value==='legacy-current';
const fresh=():ClearedLoadoutData=>({version:1,students:{}});
const copy=<T>(value:T):T=>structuredClone(value);

/** A completed kit is one exact combination. Owned items are never remixed into
 * a new successful kit, and malformed or retired cosmetics do not grant access. */
export function parseClearedLoadout(raw:unknown):ClearedLoadout|null{
 if(!object(raw)||!isSkillId(raw.skill)||typeof raw.victory!=='string'||typeof raw.report!=='string')return null;
 const victory=cosmeticItem(raw.victory),report=cosmeticItem(raw.report);
 if(!victory||victory.retired||victory.category!=='victory'||!report||report.retired||report.category!=='report')return null;
 return{skill:raw.skill,victory:raw.victory,report:raw.report as RecordReportTheme};
}
export const clearedLoadoutId=(loadout:ClearedLoadout)=>`${loadout.skill}:${loadout.victory}:${loadout.report}`;
function parseEntry(raw:unknown):ClearedLoadoutEntry|null{
 const kit=parseClearedLoadout(raw);
 if(!kit||!object(raw)||raw.id!==clearedLoadoutId(kit)||!source(raw.source)||!date(raw.completedAt)||raw.routeId!==undefined&&!ROUTES.includes(raw.routeId as RouteId))return null;
 return{...kit,id:raw.id as string,source:raw.source,completedAt:raw.completedAt,...(raw.routeId!==undefined?{routeId:raw.routeId as RouteId}:{})};
}
function prefer(existing:ClearedLoadoutEntry|undefined,next:ClearedLoadoutEntry){
 // A later real full clear upgrades an explicitly imported old-version kit.
 if(!existing||existing.source==='legacy-current'&&next.source==='clear')return next;
 if(existing.source===next.source&&next.completedAt<existing.completedAt)return next;
 return existing;
}
export function parseClearedLoadouts(raw:string|null):ClearedLoadoutData{
 try{
  const value:unknown=raw?JSON.parse(raw):null;if(!object(value)||value.version!==1||!object(value.students))return fresh();
  const data=fresh();
  for(const [id,items]of Object.entries(value.students)){
   if(!student(id)||!Array.isArray(items))continue;
   const entries=new Map<string,ClearedLoadoutEntry>();
   for(const item of items){const entry=parseEntry(item);if(entry)entries.set(entry.id,prefer(entries.get(entry.id),entry));}
   if(entries.size)data.students[id]=[...entries.values()];
  }
  return data;
 }catch{return fresh();}
}

/** The caller records only an archived full-day clear. Legacy migration must be
 * explicitly requested with source:'legacy-current'; reading old progress never
 * invents a kit. Storage failure keeps the exact kit available in this tab. */
export class ClearedLoadouts{
 private data:ClearedLoadoutData=fresh();
 private pending=new Map<StudentId,Map<string,ClearedLoadoutEntry>>();
 private storage:ProgressStorage|null;
 persistent:boolean;
 constructor(storage:ProgressStorage|null){this.storage=storage;this.persistent=!!storage;this.reload();}
 reload(){
  if(!this.storage||!this.persistent)return;
  try{
   const next=parseClearedLoadouts(this.storage.getItem(CLEARED_LOADOUTS_KEY));
   for(const [id,pending]of this.pending){
    const entries=new Map((next.students[id]||[]).map(entry=>[entry.id,entry]));
    for(const entry of pending.values())entries.set(entry.id,prefer(entries.get(entry.id),entry));
    next.students[id]=[...entries.values()];
   }
   this.data=next;
  }catch{this.persistent=false;}
 }
 list(studentId:StudentId):ClearedLoadoutEntry[]{
  if(!student(studentId))return[];
  return copy(this.data.students[studentId]||[]).sort((a,b)=>b.completedAt-a.completedAt||a.id.localeCompare(b.id));
 }
 get(studentId:StudentId,id:string):ClearedLoadoutEntry|null{return this.list(studentId).find(entry=>entry.id===id)||null;}
 has(studentId:StudentId,id:string){return this.get(studentId,id)!==null;}
 record(studentId:StudentId,raw:ClearedLoadout,options:ClearedLoadoutOptions={}):ClearedLoadoutEntry|null{
  const kit=parseClearedLoadout(raw),completedAt=options.completedAt??Date.now(),kind=options.source??'clear';
  if(!student(studentId)||!kit||!date(completedAt)||!source(kind)||options.routeId!==undefined&&!ROUTES.includes(options.routeId))return null;
  this.reload();
  const entry:ClearedLoadoutEntry={...kit,id:clearedLoadoutId(kit),source:kind,completedAt,...(options.routeId!==undefined?{routeId:options.routeId}:{})};
  const entries=new Map((this.data.students[studentId]||[]).map(item=>[item.id,item])),old=entries.get(entry.id),kept=prefer(old,entry);
  if(old===kept)return copy(kept);
  entries.set(kept.id,kept);this.data.students[studentId]=[...entries.values()];
  if(!this.pending.has(studentId))this.pending.set(studentId,new Map());this.pending.get(studentId)!.set(kept.id,kept);
  if(this.storage&&this.persistent)try{this.storage.setItem(CLEARED_LOADOUTS_KEY,JSON.stringify(this.data));this.pending.clear();}catch{this.persistent=false;}
  return copy(kept);
 }
}
