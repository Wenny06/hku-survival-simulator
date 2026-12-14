/** Presentation-only shortcut badges. Button labels and shortcuts are supplied
 * separately by the caller so the accessible name stays concise. */
export type FunctionToolKey100='Shift';
export function shortcutToolContent100(content:string,key:FunctionToolKey100):string{
 return `<span class="tool-content100">${content}</span><small class="tool-key100" aria-hidden="true">${key}</small>`;
}

export function functionShortcutHint100(lang:'en'|'zh'):string{
 return lang==='zh'?'Shift 切换左右手':'Shift Switch hands';
}
