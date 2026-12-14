import type {Localizer} from './i18n';
import {assetUrl} from './asset-base-v91.ts';
import {globalShortcutAction100,isFunctionShortcut100} from './game/function-shortcuts-v100.ts';
import {shortcutToolContent100} from './function-tools-v100.ts';
interface LoadingOptions{loc:Localizer;bg:string;scene?:string;studentName:string;frames:string[];muted:boolean;onLanguage:()=>void;onSound:()=>void;onBegin:()=>void;onPage:()=>void}
const escapeAttribute=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Decorative paper object shared by the real loader and its actual shop preview.
 * Its pages contain no UI or text: the live loading controls never move with a leaf. */
/** Six approved game identities appear as real cutout stickers. The same
 * physical pages are reused by loading and the store preview; names stay off-page. */
export const BOOK_STUDENT_STICKERS=[
 {id:'U10',key:'char-U10-front',url:'/assets/v47/cast-b/U10-front.png'},
 {id:'U02',key:'char-U02-front',url:'/assets/v47/cast-a/char-U02-front.png'},
 {id:'U01',key:'char-U01-front',url:'/assets/v47/cast-a/char-U01-front.png'},
 {id:'M01',key:'char-M01-front',url:'/assets/characters/char-M01-front.png'},
 {id:'U03',key:'char-U03-front',url:'/assets/v47/cast-a/char-U03-front.png'},
 {id:'U09',key:'char-U09-front',url:'/assets/v47/cast-b/U09-front.png'},
] as const;
const studentStickerHTML=(index:number)=>{const student=BOOK_STUDENT_STICKERS[index%BOOK_STUDENT_STICKERS.length];return `<figure class="book-character-sticker" data-book-student="${student.id}"><img src="${assetUrl(student.url)}" alt="" draggable="false"><i></i></figure>`};
const campusMapHTML=()=>`<svg class="book-campus-map" viewBox="0 0 160 112" aria-hidden="true"><path d="M11 88L42 76 65 47 99 60 143 20M19 17L48 40 89 24 137 89" fill="none" stroke="#91b49b" stroke-width="8" stroke-linecap="round"/><path d="M15 90L40 79 65 49 98 61 143 20" fill="none" stroke="#e7bd6e" stroke-width="3" stroke-dasharray="4 6"/><g fill="#fcf0cb" stroke="#7a9f86" stroke-width="2"><circle cx="17" cy="88" r="8"/><circle cx="65" cy="49" r="8"/><circle cx="142" cy="21" r="8"/></g><path d="M91 77h42v24H91zM102 68h20v10h-20z" fill="#ca9677"/><path d="M97 84v11M107 84v11M117 84v11M127 84v11" stroke="#fff4dc" stroke-width="4"/></svg>`;
const pageContents=(design:number,student=design%BOOK_STUDENT_STICKERS.length)=>(design%2===0?`<div class="book-leaf-polaroid"><i></i></div>${campusMapHTML()}<i class="book-leaf-seal"></i><i class="book-leaf-tape"></i>`:`<div class="book-leaf-ticket"><i></i><b></b><b></b><b></b></div><div class="book-leaf-calendar">${Array.from({length:9},(_,i)=>`<i class="${i===4?'marked':''}"></i>`).join('')}</div><i class="book-leaf-sticker-two"></i><div class="book-leaf-note-lines"><b></b><b></b><b></b></div>`)+studentStickerHTML(student);
/** Two alternating decorated leaves. Only one leaf is visible while rotating,
 * so its front/back never intersects a second animated sheet or the cover. */
export function bookVisualHTML(scene='day'){
 const variant=['day','rain','sunset'].includes(scene)?scene:'day';
 return `<div class="book-visual book-visual-${variant}" aria-hidden="true"><div class="book-ground-shadow"></div><div class="book-perspective"><div class="book-volume"><div class="book-bottom-cover"></div><div class="book-paper-stack"></div><div class="book-spread"><div class="book-resting-page book-left-page">${pageContents(0,0)}</div><div class="book-resting-page book-right-page">${pageContents(1,1)}</div></div><div class="book-spine"></div><div class="book-flying-pages">${Array.from({length:2},(_,i)=>`<div class="book-turning-leaf" style="--leaf:${i}"><div class="book-leaf-front">${pageContents(i,2+i*2)}</div><div class="book-leaf-back">${pageContents(i+1,3+i*2)}</div></div>`).join('')}</div><div class="book-ribbon"></div><div class="book-edge-tabs"><i></i><i></i><i></i></div></div></div><div class="book-breeze-lines"><i></i><i></i><i></i></div></div>`;
}
function loadingStageText(loc:Localizer,progress:number){return loc.lang==='zh'?(progress>=100?'加载完成，准备出发。':progress<35?'校园地图展开中……':progress<75?'把今天的冒险翻开……':'最后一页，准备出发。'):(progress>=100?'All loaded. Ready for a new day.':progress<35?'Unfolding the campus map…':progress<75?'Turning to today’s adventure…':'One last page. Almost ready.')}
export function loadingSceneHTML(o:Pick<LoadingOptions,'loc'|'bg'|'scene'|'muted'>,progress=0,started=false){
  const t=(k:string)=>o.loc.t(k),scene=['day','rain','sunset'].includes(o.scene||'')?o.scene!:'day',zh=o.loc.lang==='zh';
  return `<div class="book-loader book-loader-${scene}" lang="${zh?'zh-CN':'en'}" style="--book-scene:url('${escapeAttribute(o.bg)}')"><div class="book-loader-backdrop"></div><div class="book-loader-atmosphere" aria-hidden="true">${scene==='rain'?Array.from({length:36},(_,i)=>`<i class="book-rain-streak" style="--rain-x:${45+(i*17)%55}%;--rain-delay:${-i*.21}s;--rain-duration:${.7+i%4*.13}s"></i>`).join(''):Array.from({length:5},(_,i)=>`<i class="book-floating-leaf" style="--wind-delay:${-i*2.4}s;--wind-y:${15+i*13}%"></i>`).join('')}</div><header class="book-loader-header"><span class="book-loader-label">${t('loading.journalTag')}</span><div class="book-loader-tools"><button class="loading-function-tool100" data-load-action="language" aria-label="${t('language')} (F10)" aria-keyshortcuts="F10" title="${zh?'切换语言':'Change language'} · F10">${shortcutToolContent100(zh?'EN':'中文','F10')}</button><button class="loading-function-tool100" data-load-action="sound" aria-label="${t('sound')} (F11)" aria-keyshortcuts="F11" title="${zh?'声音开关':'Toggle sound'} · F11" aria-pressed="${!o.muted}">${shortcutToolContent100(`<span aria-hidden="true">♪</span> ${o.muted?'OFF':'ON'}`,'F11')}</button></div></header><div class="book-loader-content"><section class="book-loader-copy"><div class="book-title-group"><span class="book-edition-mark" aria-hidden="true"><i></i><i></i><i></i></span><h1><span class="book-title-hku">HKU</span><span class="book-title-en">Survival<br>Simulator</span></h1>${zh?'<p class="book-title-zh">港大生存模拟器</p>':''}<p class="book-loader-tagline">${zh?'把今天，翻成一场小冒险。':'A new page. A campus adventure.'}</p></div><div class="book-loader-progress-zone"><div class="book-loader-progress-heading"><span>${zh?'正在翻开新的一天':'OPENING A NEW DAY'}</span><strong id="loadPercent">${progress}%</strong></div><div class="book-loading-meter" role="progressbar" aria-label="${zh?'游戏加载进度':'Game loading progress'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><i id="loadBar" style="width:${progress}%"></i></div><p id="journalLoadStage">${loadingStageText(o.loc,progress)}</p><button class="book-music-start ${started?'started':''}" data-load-action="begin"><span aria-hidden="true">♪</span>${t(started?'loading.readyMusic':'loading.beginMusic')}</button></div></section><div class="book-loader-illustration">${bookVisualHTML(scene)}<button class="book-page-button" data-load-action="page" aria-label="${zh?'吹开手账书页':'Turn the journal pages'}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 14h22c8 0 8-10 1-10-5 0-6 6-2 6M4 21h28c7 0 7 10 0 10-4 0-5-5-2-6M7 28h9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><span class="book-loader-caption">${zh?'风把书页吹开，校园故事就开始了。':'A little breeze. A whole new chapter.'}</span></div></div><footer class="book-loader-footer"><span>${zh?'课本、车票，还有一点勇气。':'Notes. A train ticket. A little courage.'}</span><span class="book-scene-location">${zh?(scene==='rain'?'雨中的候车角':scene==='sunset'?'落日图书馆':'晨光书桌'):(scene==='rain'?'RAINY CAMPUS STOP':scene==='sunset'?'GOLDEN HOUR LIBRARY':'FIRST LIGHT DESK')}</span></footer></div>`;
 }

/** The real loader starts before Phaser. Preferences and actual progress remain interactive. */
export class JournalLoading{
 private progress=0;private started=false;private root:HTMLElement;private listener:(e:Event)=>void;private keyListener:(e:KeyboardEvent)=>void;private options:LoadingOptions;private pageTimer:ReturnType<typeof setTimeout>|null=null;
 constructor(root:HTMLElement,options:LoadingOptions){
  this.options=options;this.root=root;this.render();
  this.listener=e=>{const action=(e.target as HTMLElement).closest<HTMLElement>('[data-load-action]')?.dataset.loadAction;if(action==='language'||action==='sound')this.preference(action);else if(action==='begin')this.begin();else if(action==='page'){options.onPage();this.root.querySelector('.book-visual')?.classList.remove('book-gust');void this.root.querySelector<HTMLElement>('.book-visual')?.offsetWidth;this.root.querySelector('.book-visual')?.classList.add('book-gust');if(this.pageTimer)clearTimeout(this.pageTimer);this.pageTimer=setTimeout(()=>this.root.querySelector('.book-visual')?.classList.remove('book-gust'),1800)}};
  this.keyListener=e=>{
   if(isFunctionShortcut100(e.code)){
    e.preventDefault();
    const action=globalShortcutAction100(e.code,{phase:'loading',repeat:e.repeat,composing:e.isComposing,alt:e.altKey,ctrl:e.ctrlKey,meta:e.metaKey,shift:e.shiftKey});
    if(action==='lang'||action==='sound')this.preference(action==='lang'?'language':'sound');return;
   }
   if(e.repeat||['Shift','Control','Alt','Meta','Tab','Escape'].includes(e.key))return;if(!(e.target instanceof HTMLButtonElement)){e.preventDefault();this.begin()}
  };
  root.addEventListener('click',this.listener);window.addEventListener('keydown',this.keyListener);
 }
 private preference(action:'language'|'sound'){if(action==='language')this.options.onLanguage();else{this.options.onSound();this.options.muted=!this.options.muted}this.render()}
 begin(){if(this.started)return;this.started=true;this.options.onBegin();const button=this.root.querySelector<HTMLElement>('[data-load-action="begin"]');if(button){button.classList.add('started');button.textContent=this.options.loc.t('loading.readyMusic')}}
 setProgress(value:number){if(!Number.isFinite(value))return;this.progress=Math.min(100,Math.max(this.progress,Math.floor(value*100)));const bar=this.root.querySelector<HTMLElement>('#loadBar'),percent=this.root.querySelector('#loadPercent'),stage=this.root.querySelector('#journalLoadStage'),meter=this.root.querySelector('[role="progressbar"]');if(bar)bar.style.width=this.progress+'%';if(percent)percent.textContent=this.progress+'%';if(stage)stage.textContent=this.stageText();meter?.setAttribute('aria-valuenow',String(this.progress))}
 private stageText(){return loadingStageText(this.options.loc,this.progress)}
 private render(){this.root.innerHTML=loadingSceneHTML(this.options,this.progress,this.started)}

 destroy(){if(this.pageTimer)clearTimeout(this.pageTimer);this.root.removeEventListener('click',this.listener);window.removeEventListener('keydown',this.keyListener)}
}
