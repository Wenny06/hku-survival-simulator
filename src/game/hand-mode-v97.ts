import type {ProgressStorage} from './device-progress.ts';

export type HandMode='right'|'left';
export const HAND_MODE_KEY97='hku-hand-mode-v97';

/** A separate device preference; changing hands never changes a saved run. */
export class HandModePreference97{
 private current:HandMode='right';
 private storage:ProgressStorage|null;
 constructor(storage:ProgressStorage|null){
  this.storage=storage;
  try{
   const saved=JSON.parse(storage?.getItem(HAND_MODE_KEY97)||'null');
   if(saved?.version===1&&(saved.mode==='right'||saved.mode==='left'))this.current=saved.mode;
  }catch{/* The default controls remain available without browser storage. */}
 }
 get mode():HandMode{return this.current}
 set(mode:HandMode):HandMode{
  if((mode!=='right'&&mode!=='left')||mode===this.current)return this.current;
  this.current=mode;
  try{this.storage?.setItem(HAND_MODE_KEY97,JSON.stringify({version:1,mode:this.current}))}catch{/* The selected controls still work for the current visit. */}
  return this.current;
 }
 toggle():HandMode{return this.set(this.current==='right'?'left':'right')}
}

export interface ControlKeys97{boss:'Q'|'P';sleep:'Z'|'M';eat:'E'|'I'}
export function controlKeys97(mode:HandMode='right'):ControlKeys97{
 return mode==='left'?{boss:'P',sleep:'M',eat:'I'}:{boss:'Q',sleep:'Z',eat:'E'};
}

/** Normalize only the two affected chapters. Incident letter prompts and all
 * movement controls keep their original physical keys. An inactive-hand action
 * key is ignored rather than accidentally performing a second action. */
export function gameplayControl97(code:string,mode:HandMode,phase:string):string|null{
 const keys=controlKeys97(mode);
 if(phase==='boss'&&(code==='KeyQ'||code==='KeyP'))return code==='Key'+keys.boss?'KeyQ':null;
 if(phase==='classroom'){
  if(code==='KeyZ'||code==='KeyM')return code==='Key'+keys.sleep?'KeyZ':null;
  if(code==='KeyE'||code==='KeyI')return code==='Key'+keys.eat?'KeyE':null;
 }
 return code;
}

export interface TutorialStartState97{
 phase:string;paused?:boolean;portrait?:boolean;overlay?:string;
 transitioning?:boolean;ended?:boolean;story?:boolean;editable?:boolean;
}

/** Space starts a visible chapter introduction only. The caller suppresses
 * native button activation and key repeats so a single press starts once. */
export function tutorialStartAction97(state:TutorialStartState97,code:string):'begin'|'begin-boss'|null{
 if(code!=='Space'||state.paused||state.portrait||state.overlay||state.transitioning||state.ended||state.story||state.editable)return null;
 return state.phase==='tutorial'?'begin':state.phase==='boss-tutorial'?'begin-boss':null;
}
