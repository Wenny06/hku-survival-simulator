import {CHARACTERS,type CharacterId} from './config.ts';
import type {ProgressStorage} from './device-progress.ts';
export const LOADING_STUDENT_KEY='hku-loading-shuffle-v1';
/** A persistent shuffled bag visits all four students and never repeats across a bag boundary. */
export function chooseLoadingStudent(storage:ProgressStorage|null,random:()=>number=Math.random):CharacterId{
 let remaining:CharacterId[]=[],previous:CharacterId|null=null;
 try{const raw=JSON.parse(storage?.getItem(LOADING_STUDENT_KEY)||'null');if(raw&&CHARACTERS.includes(raw.previous))previous=raw.previous;if(raw&&Array.isArray(raw.remaining)){remaining=[...new Set(raw.remaining.filter((x:unknown)=>CHARACTERS.includes(x as CharacterId)))] as CharacterId[];if(remaining.includes(previous!))remaining=[]}}catch{/* Start a clean bag. */}
 if(!remaining.length){remaining=[...CHARACTERS];for(let i=remaining.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[remaining[i],remaining[j]]=[remaining[j],remaining[i]]}if(remaining[0]===previous)[remaining[0],remaining[1]]=[remaining[1],remaining[0]]}
 const chosen=remaining.shift()!;try{storage?.setItem(LOADING_STUDENT_KEY,JSON.stringify({previous:chosen,remaining}))}catch{/* Random selection still works if preferences cannot be saved. */}return chosen;
}
