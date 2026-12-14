/** Presentation-only shortcut badges. Button labels and shortcuts are supplied
 * separately by the caller so the accessible name stays concise. */
export type FunctionToolKey100='F10'|'F11'|'F12';
export function shortcutToolContent100(content:string,key:FunctionToolKey100):string{
 return `<span class="tool-content100">${content}</span><small class="tool-key100" aria-hidden="true">${key}</small>`;
}

export function functionShortcutHint100(lang:'en'|'zh'):string{
 return lang==='zh'?'F10 切换语言 · F11 声音开关 · F12 切换左右手':'F10 Language · F11 Sound · F12 Left/Right hand';
}
