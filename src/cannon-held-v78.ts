import {CHARACTERS,type StudentId} from './game/config.ts';
import {FIXED_CAST} from './game/fixed-cast.ts';

export const CANNON_HELD_WIDTH=512;
export const CANNON_HELD_HEIGHT=768;
export const CANNON_HELD_FOOT=744;
export const CANNON_HELD_ORIGIN=CANNON_HELD_FOOT/CANNON_HELD_HEIGHT;
export const CANNON_HELD_STUDENTS:readonly StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
/** Canonical visible barrel-mouth positions, verified against each held pose. */
export const CANNON_HELD_MUZZLES:Readonly<Record<string,{x:number;y:number}>>={
 M01:{x:354,y:189},F01:{x:353,y:192},M02:{x:338,y:174},F02:{x:359,y:177},
 U01:{x:391.4,y:67.5},U02:{x:372,y:90.5},U03:{x:364.9,y:73.6},U04:{x:377.72,y:182.31},
 U05:{x:381.55,y:207.36},U06:{x:382.88,y:176.12},U07:{x:367.74,y:179.77},U08:{x:364.51,y:144.05},
 U09:{x:368.81,y:150.76},U10:{x:380.85,y:144.80},
};
const registered=(id:StudentId)=>CANNON_HELD_STUDENTS.includes(id)?id:'M01';
export const cannonHeldKey=(id:StudentId)=>'v78-held-'+registered(id);
/** The same asset-space anchor maps to formal play, a store or the teaching
 * canvas. Feet stay fixed while the arms and weapon are part of the artwork. */
export function cannonHeldGeometry(id:StudentId,frame:{x:number;feetY:number;width:number;height:number}){
 const point=CANNON_HELD_MUZZLES[registered(id)],left=frame.x-frame.width/2,top=frame.feetY-frame.height*CANNON_HELD_ORIGIN;
 return{key:cannonHeldKey(id),originY:CANNON_HELD_ORIGIN,left,top,
  muzzle:{x:left+point.x/CANNON_HELD_WIDTH*frame.width,y:top+point.y/CANNON_HELD_HEIGHT*frame.height}};
}
