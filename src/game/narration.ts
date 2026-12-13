export interface SpeechCue{start:number;end:number;en:string;zh:string}
export interface NarrationEntry{key:string;duration?:number;subtitle?:{en:string;zh:string};cues?:SpeechCue[]}
export function cueAt(cues:SpeechCue[]|undefined,elapsed:number){return cues?.find(c=>elapsed>=c.start&&elapsed<c.end)||null}
export function trainTransitionLength(duration:number|undefined){return .65+Math.max(0,duration||0)+.75}
export function canFinishTrain(age:number,duration:number|undefined,voice:{started:boolean;ended:boolean;failed:boolean}|null){
 if(age<trainTransitionLength(duration))return false;
 return !voice||voice.failed||voice.ended;
}
