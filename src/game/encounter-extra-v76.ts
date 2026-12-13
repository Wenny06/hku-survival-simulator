export const PAIR_COUNT=5;
export const PAIR_MISMATCH_SECONDS=.8;
export const CHANGE_COINS=[1,2,5,10] as const;
export const CHANGE_TARGETS=[6,7,8,9,11,12,13,14,16,17,18,19] as const;
export const PARCEL_BINS=['book','food','electronic'] as const;
export type ParcelBin=typeof PARCEL_BINS[number];
export interface EncounterPairs{faces:Array<number|null>;matched:boolean[];open:number[];matchedPairs:number;target:typeof PAIR_COUNT;mismatchRemaining:number}
export interface EncounterChange{coins:number[];target:number;total:number;selected:number[];rounds:number;targetRounds:3;feedback:number;lastResult:'correct'|'wrong'|null}
export interface ParcelItem{id:string;bin:ParcelBin;label:{en:string;zh:string}}
export interface EncounterParcels{items:ParcelItem[];index:number;target:6;feedback:number;lastResult:'correct'|'wrong'|null;lastBin:ParcelBin|null}
const PARCEL_ITEMS:readonly ParcelItem[]=[
 {id:'textbook',bin:'book',label:{en:'Textbook',zh:'教科书'}},{id:'comic',bin:'book',label:{en:'Comic book',zh:'漫画书'}},
 {id:'lunchbox',bin:'food',label:{en:'Lunch box',zh:'饭盒'}},{id:'snacks',bin:'food',label:{en:'Snacks',zh:'零食'}},
 {id:'tablet',bin:'electronic',label:{en:'Tablet',zh:'平板电脑'}},{id:'headphones',bin:'electronic',label:{en:'Headphones',zh:'耳机'}},
];
function shuffle<T>(values:readonly T[],random:()=>number){const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
/** The five-column board never gives matching cards a shared edge. */
export function pairsHaveAdjacentMatch(deck:readonly number[]){return deck.some((face,index)=>(index%PAIR_COUNT<PAIR_COUNT-1&&deck[index+1]===face)||deck[index+PAIR_COUNT]===face)}
export function makePairs(random:()=>number){
 const faces=Array.from({length:PAIR_COUNT},(_,i)=>i),cards=[...faces,...faces];let deck:number[]=[];
 // Rejection keeps ordinary shuffles random among valid layouts. A bounded
 // fallback also handles deterministic fixture RNGs without ever looping.
 for(let attempt=0;attempt<32;attempt++){deck=shuffle(cards,random);if(!pairsHaveAdjacentMatch(deck))break;}
 if(pairsHaveAdjacentMatch(deck)){const row=shuffle(faces,random),shift=1+Math.floor(random()*(PAIR_COUNT-1));deck=[...row,...row.map((_,index)=>row[(index+shift)%PAIR_COUNT])];}
 return{deck,state:{faces:Array(PAIR_COUNT*2).fill(null),matched:Array(PAIR_COUNT*2).fill(false),open:[],matchedPairs:0,target:PAIR_COUNT,mismatchRemaining:0} as EncounterPairs};
}
export function nextChangeTarget(random:()=>number,previous?:number){const pool=CHANGE_TARGETS.filter(n=>n!==previous);return pool[Math.floor(random()*pool.length)]}
export function makeChange(random:()=>number):EncounterChange{return{coins:[...CHANGE_COINS],target:nextChangeTarget(random),total:0,selected:[],rounds:0,targetRounds:3,feedback:0,lastResult:null}}
export function makeParcels(random:()=>number):EncounterParcels{return{items:shuffle(PARCEL_ITEMS,random).map(p=>({...p,label:{...p.label}})),index:0,target:6,feedback:0,lastResult:null,lastBin:null}}
