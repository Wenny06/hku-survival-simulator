import type {Localizer} from './i18n';
import type {ChapterId} from './game/device-progress';
import type {BossDifficulty} from './game/boss';
import type {SkillId} from './game/skills';
import {controlKeys97,type HandMode} from './game/hand-mode-v97';
import {TRAINING_COPY} from './game/training';
import {DemoGuide,type DemoAssets,type DemoPrefs,type DemoSelection} from './demo-guide';
import {bossDifficultyHTML,bossTrainingGoal,bossTrainingBeats,bossTrainingKeyboard} from './boss-difficulty-v71';
import './demo-guide.css';
import './boss-difficulty-v71.css';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const copy={
 before:{en:'ONE QUICK LOOK, THEN YOU’RE OFF',zh:'先看一眼，再出发'},
 live:{en:'WATCH THE ACTION',zh:'看清关键操作'},
 demo:{en:'Automatic demonstration · slow at the important moments',zh:'自动演示 · 关键操作放慢展示'},
 begin:{en:'Start my challenge',zh:'开始挑战'},
 replay:{en:'Replay demonstration',zh:'重播演示'},
 auto:{en:'WATCH ONLY',zh:'演示播放'},
};
const pick=(loc:Localizer,k:keyof typeof copy)=>copy[k][loc.lang];
export function trainingHTML(chapter:ChapterId,loc:Localizer,difficulty:BossDifficulty='standard',skill?:SkillId,handMode:HandMode='right'){const controls=controlKeys97(handMode),c=TRAINING_COPY[chapter],boss=chapter==='boss',beats=boss?bossTrainingBeats(skill,handMode):c.beats;return `<div class="training-shade demo-shade"></div><section class="training-intro demo-intro"><aside class="training-story demo-story${boss?' boss-difficulty71-story':''}"><span class="eyebrow">${pick(loc,'before')}</span><h2>${loc.t(boss?'bossTitle':chapter+'.title')}</h2><p>${esc(loc.pick(c.story))}</p><strong>${esc(boss?bossTrainingGoal(loc,difficulty,skill):loc.pick(c.goal))}</strong><div class="demo-rules">${beats[loc.lang].map(s=>`<p>${esc(s)}</p>`).join('')}</div><div class="demo-keyboard-note"><b>${chapter==='alarm'?'← → / A D':chapter==='metro'?'↑ ← ↓ → / W A S D':chapter==='runner'?(loc.lang==='zh'?'空格 · 鼠标点击':'SPACE · MOUSE CLICK'):chapter==='classroom'?(loc.lang==='zh'?`1–6（也可用鼠标点击） · ${controls.sleep} · ${controls.eat}`:`1–6 (or click) · ${controls.sleep} · ${controls.eat}`):bossTrainingKeyboard(loc,skill,handMode)}</b></div>${boss?bossDifficultyHTML(loc,difficulty,skill):''}<button class="button primary large training-start97" aria-keyshortcuts="Space" data-act="${boss?'begin-boss':'begin'}"><span>${pick(loc,'begin')}</span><kbd class="training-start-key97">Space</kbd></button></aside><div class="training-preview demo-preview"><header><div><b>${pick(loc,'live')}</b><span id="trainingStatus">${pick(loc,'auto')}</span></div><button class="button secondary training-restart" data-act="training-restart" aria-label="${pick(loc,'replay')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></header><div class="training-screen demo-screen" id="trainingMount"></div><footer><span id="trainingCaption">${pick(loc,'demo')}</span><span>${loc.lang==='zh'?'ESC 暂停':'ESC pause'}</span></footer></div></section><div id="trainingTools"></div><div id="trainingOverlays"></div>`}
/** Compatibility shell for the former iframe. There is no playable mode or secondary loader. */
export class TrainingEmbed{
 readonly frame:HTMLCanvasElement;readonly mode:'demo'='demo';ready=true;private guide:DemoGuide;private prefs:DemoPrefs;
 constructor(root:HTMLElement,chapter:ChapterId,selection:DemoSelection,prefs:DemoPrefs,state:(data:Record<string,unknown>)=>void,assets:DemoAssets={url:()=>''}){
  this.prefs={...prefs};const mount=root.querySelector<HTMLElement>('#trainingMount');if(!mount)throw Error('Missing demonstration mount');this.guide=new DemoGuide(mount,chapter,selection,prefs,state,assets);this.frame=this.guide.canvas;
 }
 send(type:string,data:Record<string,unknown>={}){if(type==='restart')this.guide.restart();else if(type==='preferences')this.sync({...this.prefs,...data} as DemoPrefs)}
 sync(prefs=this.prefs){this.prefs={...prefs};this.guide.sync(prefs)}
 setMode(_mode:'demo'|'play'){this.guide.restart()}
 key(_code:string,_down:boolean){}
 destroy(){this.guide.destroy()}
}
