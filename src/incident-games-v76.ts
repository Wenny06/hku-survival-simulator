import type {RunnerV2Encounter,ItemOrder} from './game/runner-v2.ts';
import type {Localizer} from './i18n.ts';
import './copy-v76.ts';
import {incidentControlStripHTML,interactiveIncidentHTML,interactiveIncidentRenderKey} from './incident-games-v77.ts';
type Art=(key:string,cls?:string,alt?:string)=>string;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const PAIR_FACES=[
 {key:'v4-item-student-card',en:'Student card',zh:'学生卡'},
 {key:'v4-item-travel-card',en:'Travel card',zh:'交通卡'},
 {key:'v4-item-umbrella',en:'Umbrella',zh:'雨伞'},
 {key:'v4-item-laptop',en:'Laptop',zh:'电脑'},
 {key:'v4-item-noodles',en:'Noodles',zh:'杯面'},
 {key:'v50-match-0',en:'Book',zh:'书本'},
] as const;
/** Public presentation state only: hidden pair identities never enter this key. */
export function newIncidentRenderKey(e:RunnerV2Encounter,cursor=0):string{
 return JSON.stringify([e.pairs?[e.pairs.faces,e.pairs.matched,e.pairs.open,e.pairs.matchedPairs,e.pairs.mismatchRemaining>0,cursor]:null,interactiveIncidentRenderKey(e)]);
}

/** Returns only the game body, inside the existing incident card. */
export function newIncidentHTML(e:RunnerV2Encounter,loc:Localizer,art:Art,cursor=0):string|null{
 const t=(key:string,vars:Record<string,string|number>={})=>loc.t(key,vars);
 const interactive=interactiveIncidentHTML(e,loc);if(interactive!==null)return interactive;
 if(e.game==='pairs'&&e.pairs){
  const q=e.pairs,busy=e.stage!=='input'||q.mismatchRemaining>0||q.open.length>=2;
  return `${incidentControlStripHTML('pairs',loc)}<div class="pairs76-board">${q.faces.map((face,index)=>{
   const shown=face!==null&&PAIR_FACES[face]!==undefined,definition=shown?PAIR_FACES[face!]:null,label=t('incident76.card',{n:index+1});
   return `<button type="button" class="pairs76-card ${cursor===index?'keyboard-focus':''} ${q.matched[index]?'is-matched':''} ${shown?'is-open':''}" data-act="pairs:${index}" aria-label="${esc(label+(definition?' · '+loc.pick(definition):'')+(q.matched[index]?' · '+t('incident76.matched'):''))}" ${busy||q.matched[index]||q.open.includes(index)?'disabled':''}>${definition?art(definition.key,'',loc.pick(definition)):'<span class="pairs76-back" aria-hidden="true">?</span>'}<small>${index+1}</small>${q.matched[index]?'<b class="pairs76-check" aria-hidden="true">✓</b>':''}</button>`;
  }).join('')}</div><div class="incident76-progress"><b>${t('incident76.pairCount',{n:q.matchedPairs})}</b><span class="incident76-message ${q.mismatchRemaining>0?'is-wrong':''}" role="status">${q.mismatchRemaining>0?t('incident76.pairMismatch'):''}</span></div>`;
 }
 return null;
}

export function sortCheckFeedbackHTML(q:ItemOrder,loc:Localizer):string{
 if(!(q.checkFeedback>0)||!q.lastCheck)return'';
 const key=q.lastCheck==='none'?'sort76.none':q.lastCheck==='no-new'?'sort76.noNew':q.lastCheck==='some'?'sort76.some':null;
 return key?`<p class="sort-feedback76 ${q.lastCheck==='none'||q.lastCheck==='no-new'?'is-wrong':''}" role="status">${loc.t(key)}</p>`:'';
}
