/** Legacy V1 tuning for archived models. Current tuning lives in commute-v2, runner-v2 and classroom-v2. */
export const GAME = {
  width:1280, height:720,
  alarm:{speed:500,handWidth:260,bodyWidth:52,warning:.7,tracking:.25,press:.18,recover:.35,gap:.9},
  metro:{duration:45,speed:190,radius:16,slowSeconds:.6},
  runner:{duration:120,speed:360,gravity:1750,jumpVelocity:700,stumble:.65,doorWait:10,loadWait:2,lengths:[5760,6120,5760,4500]},
} as const;
export type CharacterId='M01'|'F01'|'M02'|'F02';
export type StudentId=CharacterId|`U0${1|2|3|4|5|6|7|8|9}`|'U10'|`diy-${string}`;
export const isStudentId=(id:unknown):id is StudentId=>typeof id==='string'&&(/^(M01|M02|F01|F02|U0[1-9]|U10)$/.test(id)||/^diy-[a-z0-9-]{8,64}$/.test(id));
export type RouteId='admiralty'|'hku';
export type Section='alarm'|'metro'|'runner'|'classroom';
export const CHARACTERS:CharacterId[]=['M01','F01','M02','F02'];
export const ROUTES:RouteId[]=['admiralty','hku'];
export interface RunReport {totalTime:number;retries:number;trainRemaining:number;checkinRemaining:number;helpGiven:number;survivalTime:number;timesPicked:number;closeCalls:number;rescued:boolean;maxSuspicion:number;actionTimes:Record<string,number>;actionCounts:Record<string,number>}
export const emptyReport=():RunReport=>({totalTime:0,retries:0,trainRemaining:0,checkinRemaining:0,helpGiven:0,survivalTime:0,timesPicked:0,closeCalls:0,rescued:false,maxSuspicion:20,actionTimes:{},actionCounts:{}});
export function randomSeed(seed:number){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function formatTime(s:number){const n=Math.max(0,Math.ceil(s));return `${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`}
