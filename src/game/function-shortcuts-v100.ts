export interface HandShortcutKeyEvent102{
 code:string;
 repeat?:boolean;
 isComposing?:boolean;
 ctrlKey?:boolean;
 altKey?:boolean;
 metaKey?:boolean;
 shiftKey?:boolean;
}
const isShift102=(code:string)=>code==='ShiftLeft'||code==='ShiftRight';
const hasModifier102=(event:HandShortcutKeyEvent102)=>!!(event.ctrlKey||event.altKey||event.metaKey);

/** A tap on either Shift key changes hands only when released on its own.
 * Listening to other keys lets Shift+Tab, uppercase typing and movement chords
 * keep their ordinary meaning. This class never consumes a browser event. */
export class HandShortcut102{
 private held=new Set<string>();
 private candidate:string|null=null;

 down(event:HandShortcutKeyEvent102,available:boolean):void{
  const code=event.code,alreadyHeld=this.held.has(code);
  if(code)this.held.add(code);
  if(!isShift102(code)){
   this.candidate=null;
   return;
  }
  if(!available||alreadyHeld||event.repeat||event.isComposing||hasModifier102(event)||this.held.size!==1){
   this.candidate=null;
   return;
  }
  this.candidate=code;
 }

 up(event:HandShortcutKeyEvent102,available:boolean):boolean{
  const code=event.code,wasHeld=this.held.delete(code),candidate=this.candidate===code;
  this.candidate=null;
  return isShift102(code)&&wasHeld&&candidate&&available&&!event.repeat&&!event.isComposing&&!hasModifier102(event)&&this.held.size===0;
 }

 /** Pointer actions may use Shift as a modifier without changing hands. */
 cancelChord():void{this.candidate=null}

 /** Forget held keys when focus, scene or input ownership changes. */
 reset():void{this.held.clear();this.candidate=null}
}
