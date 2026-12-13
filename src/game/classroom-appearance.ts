import type {CharacterId} from './config.ts';
export type BreakfastFood='burger'|'fries'|'cola';
/** Two real hand/mouth poses alternate; a bottle pose or food overlay is never used. */
export function eatingFrame(progress:number,duration:number):0|1{
 const portion=Number.isFinite(progress)&&duration>0?Math.max(0,Math.min(.999999,progress/duration)):0;
 return Math.floor(portion*4)%2===0?0:1;
}
export function eatingAssetKey(id:CharacterId,food:BreakfastFood,progress:number,duration:number){return `v44-${id}-eat-${food}-${eatingFrame(progress,duration)}`}
