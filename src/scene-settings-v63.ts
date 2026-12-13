import {DICTIONARY,type Localizer} from './i18n.ts';

Object.assign(DICTIONARY,{
 'settings.homeScene63':{en:'Homepage scene',zh:'首页场景'},
 'settings.loadingScene63':{en:'Loading scene',zh:'加载页场景'},
 'settings.changeScene63':{en:'Choose scene',zh:'更换场景'},
});

const links=[
 {action:'settings-home-scene',tab:'home',label:'settings.homeScene63'},
 {action:'settings-loading-scene',tab:'loading',label:'settings.loadingScene63'},
] as const;

/** Navigation opens the matching store category; it never buys or equips. */
export function settingsSceneTab(action:string,phase:string,overlay:string):'home'|'loading'|null{
 return phase==='menu'&&overlay==='settings'?links.find(link=>link.action===action)?.tab??null:null;
}
export function sceneSettingsHTML(loc:Localizer,button:(action:string,label:string,cls:string)=>string){
 return links.map(link=>`<div class="settings-line scene-setting63"><span>${loc.t(link.label)}</span>${button(link.action,loc.t('settings.changeScene63'),'secondary')}</div>`).join('');
}
