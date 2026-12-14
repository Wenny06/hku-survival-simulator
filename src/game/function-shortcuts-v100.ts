export type FunctionShortcutAction100='lang'|'sound'|'hand-mode';
export interface FunctionShortcutContext100{
 phase:string;
 section?:string;
 repeat?:boolean;
 composing?:boolean;
 alt?:boolean;
 ctrl?:boolean;
 meta?:boolean;
 shift?:boolean;
 editable?:boolean;
}

/** Recognize the page's reserved keys even when a particular action is not
 * available, allowing its caller to suppress browser fullscreen/devtools. */
export function isFunctionShortcut100(code:string):boolean{
 return code==='F10'||code==='F11'||code==='F12';
}

/** These are UI preferences, so pausing, opening a panel or editing a nickname
 * does not disable them. Hand switching follows the visible chapter control. */
export function globalShortcutAction100(code:string,context:FunctionShortcutContext100):FunctionShortcutAction100|null{
 if(context.repeat||context.composing||context.alt||context.ctrl||context.meta||context.shift)return null;
 if(code==='F10')return 'lang';
 if(code==='F11')return 'sound';
 if(code!=='F12')return null;
 const handAvailable=context.phase==='classroom'||context.phase==='boss'||context.phase==='boss-tutorial'||context.phase==='tutorial'&&context.section==='classroom';
 return handAvailable?'hand-mode':null;
}
