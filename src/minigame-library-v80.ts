import {CHARACTERS,type StudentId,type RouteId} from './game/config.ts';
import {assetUrl} from './asset-base-v91.ts';
import {CHAPTERS,type ChapterId} from './game/device-progress.ts';
import {ENCOUNTER_GAMES,STAIR_GAMES,type EncounterGame} from './game/runner-v2.ts';
import {FIXED_CAST,getSkill} from './game/fixed-cast.ts';
import {isSkillId,SKILL_PRICES,type SkillId} from './game/skills.ts';
import {cosmeticItem} from './game/cosmetics.ts';
import {equipmentStudentName} from './equipment-v56.ts';
import type {Localizer} from './i18n.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

export type LibraryTab='games'|'chapters';
export type LibraryTarget={kind:'run'}|{kind:'face'}|{kind:'incident';game:EncounterGame}|{kind:'stair';stair:typeof STAIR_GAMES[number]}|{kind:'chapter';chapter:ChapterId};
export interface LibraryLoadout{id:string;skill:SkillId;victory:string;report:string;source?:string}
export interface LibraryStudent{id:StudentId;loadouts:readonly LibraryLoadout[]}
export interface LibraryCatalogItem{target:LibraryTarget;name:{en:string;zh:string};hint:{en:string;zh:string};icon:string;group:'incident'|'stair'|'run'|'chapter'}

export const LIBRARY_STUDENTS:readonly StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
export function libraryTargetId(target:LibraryTarget):string{return target.kind==='run'||target.kind==='face'?target.kind:target.kind==='incident'?'incident:'+target.game:target.kind==='stair'?'stair:'+target.stair:'chapter:'+target.chapter}
export function parseLibraryTarget(value:unknown):LibraryTarget|null{
 if(value==='run')return{kind:'run'};
 if(value==='face')return{kind:'face'};
 if(typeof value!=='string')return null;
 const parts=value.split(':');if(parts.length!==2)return null;const[kind,id]=parts;
 if(kind==='incident'&&(ENCOUNTER_GAMES as readonly string[]).includes(id))return{kind:'incident',game:id as EncounterGame};
 if(kind==='stair'&&(STAIR_GAMES as readonly string[]).includes(id))return{kind:'stair',stair:id as typeof STAIR_GAMES[number]};
 if(kind==='chapter'&&(CHAPTERS as readonly string[]).includes(id))return{kind:'chapter',chapter:id as ChapterId};
 return null;
}

export const MINIGAME_CATALOG:readonly LibraryCatalogItem[]=[
 {target:{kind:'incident',game:'keys'},name:{en:'Quick Key Sequence',zh:'眼疾手快'},hint:{en:'Follow the on-screen keys',zh:'看准提示，依次按键'},icon:'v4-item-laptop',group:'incident'},
 {target:{kind:'incident',game:'rps'},name:{en:'Rock, Paper, Scissors',zh:'石头剪刀布'},hint:{en:'1–3 or mouse clicks',zh:'1–3 或鼠标点击'},icon:'v50-rps-scissors',group:'incident'},
 {target:{kind:'incident',game:'memory'},name:{en:'Remember the Sequence',zh:'记忆接力'},hint:{en:'Remember, then repeat the keys',zh:'记住顺序，再按键复现'},icon:'v50-match-4',group:'incident'},
 {target:{kind:'incident',game:'match'},name:{en:'Campus Match Three',zh:'校园消消乐'},hint:{en:'Swap neighbours · three rounds',zh:'鼠标交换 · 连成三个 · 三轮'},icon:'v50-match-2',group:'incident'},
 {target:{kind:'incident',game:'balance'},name:{en:'Steady Hands',zh:'稳稳端好'},hint:{en:'A / D or left / right arrows',zh:'A / D 或左右方向键'},icon:'v50-match-1',group:'incident'},
 {target:{kind:'incident',game:'timing'},name:{en:'Perfect Timing',zh:'看准时机'},hint:{en:'SPACE in the yellow zone',zh:'进入黄色区域时按 SPACE'},icon:'v50-match-3',group:'incident'},
 {target:{kind:'incident',game:'pairs'},name:{en:'Find the Pairs',zh:'翻牌找朋友'},hint:{en:'Five pairs · mouse or keyboard',zh:'5对10张 · 鼠标或键盘'},icon:'v4-item-student-card',group:'incident'},
 {target:{kind:'incident',game:'dalgona'},name:{en:'Sugar Cookie Tracing',zh:'糖饼慢慢刻'},hint:{en:'Hold the left mouse button to trace',zh:'按住鼠标左键，沿刻痕描线'},icon:'v50-match-5',group:'incident'},
 {target:{kind:'incident',game:'needle'},name:{en:'Pin the Wheel',zh:'见缝插针'},hint:{en:'SPACE / click Fire',zh:'SPACE／点击发射'},icon:'v50-icon-slow',group:'incident'},
 {target:{kind:'stair',stair:'sort'},name:{en:'Everyday Essentials',zh:'生活用品排排站'},hint:{en:'Swap with mouse · Enter checks',zh:'鼠标交换 · Enter检查'},icon:'v4-item-umbrella',group:'stair'},
 {target:{kind:'stair',stair:'ip'},name:{en:'Guess Who?',zh:'猜猜我是谁'},hint:{en:'1–4 or mouse clicks',zh:'1–4 或鼠标点击'},icon:'v50-icon-report-student',group:'stair'},
 {target:{kind:'stair',stair:'football'},name:{en:'Penalty Kick Climb',zh:'点球上楼'},hint:{en:'Left / SPACE / right',zh:'左方向键 / SPACE / 右方向键'},icon:'v78-football-keeper',group:'stair'},
 {target:{kind:'run'},name:{en:'Just Keep Running',zh:'纯跑酷'},hint:{en:'2 min 30 sec · ramps every 10 sec until 90 sec',zh:'2分30秒 · 每10秒提速加密 · 90秒后保持'},icon:'char-M01-run0',group:'run'},
 {target:{kind:'face'},name:{en:'Face Check-in Puzzle',zh:'刷脸拼图'},hint:{en:'Place all five pieces with the mouse',zh:'鼠标点选，拼好五块照片'},icon:'v50-icon-report-student',group:'run'},
];
export const CHAPTER_CATALOG:readonly LibraryCatalogItem[]=[
 {target:{kind:'chapter',chapter:'alarm'},name:{en:'No More Five Minutes',zh:'今天不许再睡五分钟'},hint:{en:'The complete alarm challenge',zh:'完整起床关卡'},icon:'prop-P01-1',group:'chapter'},
 {target:{kind:'chapter',chapter:'metro'},name:{en:'Mind the Crowd',zh:'请小心人潮'},hint:{en:'The complete metro challenge',zh:'完整地铁关卡'},icon:'v4-item-travel-card',group:'chapter'},
 {target:{kind:'chapter',chapter:'runner'},name:{en:'The Check-in Escape',zh:'签到截止大逃亡'},hint:{en:'Running, incidents and escalators',zh:'跑酷、突发事件与三段扶梯'},icon:'char-M01-run0',group:'chapter'},
 {target:{kind:'chapter',chapter:'classroom'},name:{en:'Don’t Pick Me!',zh:'千万别点我！'},hint:{en:'Survive the 60-second lecture',zh:'坚持60秒，等到下课'},icon:'v4-item-laptop',group:'chapter'},
 {target:{kind:'chapter',chapter:'boss'},name:{en:'The Assignment Storm',zh:'终极作业雨'},hint:{en:'Standard or Hell DDL challenge',zh:'标准模式或地狱DDL挑战'},icon:'v50-icon-supernova',group:'chapter'},
];
export const LIBRARY_CATALOG:readonly LibraryCatalogItem[]=[...MINIGAME_CATALOG,...CHAPTER_CATALOG];
export const libraryTargetItem=(target:LibraryTarget|null)=>target?LIBRARY_CATALOG.find(item=>libraryTargetId(item.target)===libraryTargetId(target)):undefined;
export const libraryTargetName=(target:LibraryTarget,loc:Localizer)=>{const item=libraryTargetItem(target);return item?loc.pick(item.name):''};

export const isLibraryBoss=(target:LibraryTarget|null):target is {kind:'chapter';chapter:'boss'}=>target?.kind==='chapter'&&target.chapter==='boss';
export const libraryHandChoiceAvailable102=(target:LibraryTarget|null):boolean=>target?.kind==='chapter'&&(target.chapter==='classroom'||target.chapter==='boss');
export const libraryThumbnailUrl=(target:LibraryTarget)=>assetUrl('/assets/v81/library/'+libraryTargetId(target).replaceAll(':','-')+'.jpg');
/** Skills are earned by a full clear, independently of which cleared student used them. */
export function libraryClearedSkills(entries:readonly LibraryStudent[]):SkillId[]{
 return [...new Set(eligibleLibraryStudents(entries).flatMap(entry=>entry.loadouts.map(loadout=>loadout.skill)))].sort((a,b)=>SKILL_PRICES[a]-SKILL_PRICES[b]);
}

/** Selection lives only in this viewer. It does not select/equip the home hero. */
export class LibraryState{
 tab:LibraryTab='games';selection:LibraryTarget|null=null;student:StudentId|null=null;skillId:SkillId|null=null;route:RouteId;bossDifficulty:'standard'|'hell'='standard';
 constructor(route:RouteId='admiralty'){this.route=route}
 choose(target:LibraryTarget,entries:readonly LibraryStudent[]){if(!parseLibraryTarget(libraryTargetId(target)))return false;this.selection=target;this.sync(entries);return true}
 selectStudent(id:StudentId,entries:readonly LibraryStudent[]){if(!eligibleLibraryStudents(entries).some(entry=>entry.id===id))return false;this.student=id;this.sync(entries);return true}
 selectSkill(id:string,entries:readonly LibraryStudent[]){if(!isLibraryBoss(this.selection)||!isSkillId(id)||!libraryClearedSkills(entries).includes(id))return false;this.skillId=id;return true}
 sync(entries:readonly LibraryStudent[]){const safe=eligibleLibraryStudents(entries),entry=safe.find(item=>item.id===this.student)||safe[0],skills=libraryClearedSkills(safe);this.student=entry?.id??null;if(!this.skillId||!skills.includes(this.skillId))this.skillId=entry?.loadouts.find(loadout=>skills.includes(loadout.skill))?.skill??skills[0]??null}
 back(){this.selection=null}
}
/** A rendering guard complements the controller's persistent completion checks. */
export function eligibleLibraryStudents(entries:readonly LibraryStudent[]):LibraryStudent[]{
 const byId=new Map<StudentId,LibraryStudent>();
 for(const entry of entries){if(!LIBRARY_STUDENTS.includes(entry.id)||byId.has(entry.id))continue;const ids=new Set<string>(),loadouts=entry.loadouts.filter(config=>{
  const valid=typeof config.id==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$/.test(config.id)&&isSkillId(config.skill)&&cosmeticItem(config.victory)?.category==='victory'&&!cosmeticItem(config.victory)?.retired&&cosmeticItem(config.report)?.category==='report'&&!ids.has(config.id);if(valid)ids.add(config.id);return valid;
 });byId.set(entry.id,{id:entry.id,loadouts});}
 return LIBRARY_STUDENTS.flatMap(id=>byId.has(id)?[byId.get(id)!]:[]);
}

type Art=(key:string,cls?:string,alt?:string)=>string;
const esc=(value:string|number)=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
export function minigameLibraryHTML(state:LibraryState,entries:readonly LibraryStudent[],loc:Localizer,art:Art,_url:(key:string)=>string,busy=false,handMode:HandMode='right'){
 const zh=loc.lang==='zh',text=(en:string,cn:string)=>zh?cn:en,safeEntries=eligibleLibraryStudents(entries),selected=safeEntries.find(entry=>entry.id===state.student),skills=libraryClearedSkills(safeEntries),target=libraryTargetItem(state.selection),picker=!!target,boss=isLibraryBoss(state.selection),selectedSkill=state.skillId&&skills.includes(state.skillId)?getSkill(state.skillId):null;
 const button=(action:string,label:string,cls='secondary',disabled=false,extra='')=>`<button type="button" class="button ${cls}" data-act="${esc(action)}"${disabled?' disabled':''} ${extra}>${label}</button>`;
 const groups={incident:text('Surprise minigames','突发小游戏'),stair:text('Escalator challenges','扶梯小游戏'),run:text('Campus challenge','校园小游戏'),chapter:text('Full chapter','完整关卡')};
 const tabs=`<nav class="library-tabs80" aria-label="${text('Game collections','游戏集合')}">${(['games','chapters'] as const).map(tab=>button('library:tab:'+tab,`${text(tab==='games'?'Minigames':'Five Chapters',tab==='games'?'小游戏':'五大关卡')}<span>${tab==='games'?MINIGAME_CATALOG.length:CHAPTER_CATALOG.length}</span>`,state.tab===tab?'secondary chosen':'secondary',false,`aria-pressed="${state.tab===tab}"`)).join('')}</nav>`;
 const catalog=state.tab==='games'?MINIGAME_CATALOG:CHAPTER_CATALOG;
 const cards=`<div class="library-catalog80" data-preserve-scroll="library-${state.tab}">${catalog.map(item=>`<button type="button" class="library-game80 library-group-${item.group}80" data-act="library:choose:${libraryTargetId(item.target)}"><span class="library-thumbnail80" aria-hidden="true"><img src="${libraryThumbnailUrl(item.target)}" alt="" loading="lazy" decoding="async" draggable="false"></span><span class="library-game-copy80"><small>${groups[item.group]}</small><strong>${esc(loc.pick(item.name))}</strong><span>${esc(loc.pick(item.hint))}</span></span></button>`).join('')}</div>`;
 const pickerBody=()=>{
  const studentCards=safeEntries.map(entry=>`<button type="button" class="library-student80 ${entry.id===state.student?'chosen':''}" data-act="library:student:${entry.id}" aria-pressed="${entry.id===state.student}">${art('char-'+entry.id+'-front','',equipmentStudentName(entry.id))}<strong>${esc(equipmentStudentName(entry.id))}</strong><small>${text('Cleared','已通关')}</small></button>`).join('');
  const skillCards=skills.map(id=>{
   const active=id===state.skillId,skill=getSkill(id);
   return `<button type="button" class="library-skill81 ${active?'chosen':''}" data-act="library:skill:${id}" aria-pressed="${active}"><span class="library-skill-art81" aria-hidden="true">${art('v50-icon-'+id,'','')}</span><span><strong>${esc(loc.pick(skill))}</strong><small>${text('Used in a full clear','完整通关使用过')}</small></span><span class="library-radio80" aria-hidden="true">${active?'✓':''}</span></button>`;
  }).join('')||`<p class="library-empty80">${text('Complete a full run to add a cleared skill.','完整通关后，即可保存使用过的技能。')}</p>`;
  const difficulty=`<div class="library-difficulty80"><strong>${text('Boss difficulty','Boss难度')}</strong><div>${(['standard','hell'] as const).map(level=>button('library:difficulty:'+level,text(level==='hell'?'Hell DDL':'Standard',level==='hell'?'地狱DDL挑战':'标准模式'),state.bossDifficulty===level?'secondary chosen':'secondary',false,`aria-pressed="${state.bossDifficulty===level}"`)).join('')}</div></div>`;
  const picker=`<div class="library-picker80 ${boss?'is-boss81':'students-only81'}"><section class="library-students80"><h3>${text('Cleared students','已通关人物')} <span>${safeEntries.length}</span></h3><div class="library-student-grid80" data-preserve-scroll="library-students">${studentCards||`<p class="library-empty80">${text('Complete a full run with a student to unlock Games & Chapters.','先用任一人物完整通关，即可解锁游戏与章节。')}</p>`}</div></section>${boss?`<section class="library-skills81"><div class="library-skill-heading81"><h3>${text('Choose a cleared skill','选择通关技能')}</h3><p>${text('Skills used by any cleared student can be equipped here.','任意通关人物使用过的技能，都可在此搭配。')}</p></div><div class="library-skill-grid81" data-preserve-scroll="library-skills">${skillCards}</div>${difficulty}</section>`:''}</div>`;
  if(!libraryHandChoiceAvailable102(state.selection))return picker;
  const handChoices=(['right','left'] as const).map(mode=>{
   const right=mode==='right',controls=controlKeys97(mode),selected=handMode===mode,label=text(right?'Right-handed':'Left-handed',right?'右手模式':'左手模式');
   const keys=boss?`<kbd>${controls.boss}</kbd> ${text('Skill','释放技能')}`:`<kbd>${controls.sleep}</kbd> ${text('Sleep','睡觉')} · <kbd>${controls.eat}</kbd> ${text('Eat','吃东西')}`;
   return button('library:hand:'+mode,`<strong>${label}</strong><span>${keys}</span>`, 'secondary library-hand-choice102'+(selected?' chosen':''),busy,`aria-pressed="${selected}"`);
  }).join('');
  return `<div class="library-picker-shell102"><section class="library-hand102" role="group" aria-labelledby="libraryHandTitle102"><div class="library-hand-heading102"><h3 id="libraryHandTitle102">${text('Preferred hand','选择惯用手')}</h3><p>${text('Use the hand button in game to switch.','游戏中可点击右上角手形按钮切换。')}</p></div><div class="library-hand-options102">${handChoices}</div></section>${picker}</div>`;
 };
 const headline=picker?text(boss?'Choose student & skill':'Choose your student',boss?'选择人物与技能':'选择人物'):text('Games & Chapters','游戏与章节');
 const subtitle=picker?text(boss?'Combine a cleared student with a cleared skill.':'Choose a cleared student and start playing.',boss?'搭配已通关人物和通关使用过的技能。':'选择已通关的人物，即可开始。'):text('Pick a minigame, or practise one complete chapter.','挑一款小游戏，或练习一个完整关卡。');
 const selectedSummary=selected?equipmentStudentName(selected.id)+(boss&&selectedSkill?' · '+loc.pick(selectedSkill):''):'';
 return `<div class="modal-scrim library-scrim80"><section class="panel minigame-library80 ${picker?'is-picker':''}" role="dialog" aria-modal="true" aria-labelledby="libraryTitle80"><header><div><span class="eyebrow">${picker&&target?esc(loc.pick(target.name)):'HKU SURVIVAL SIMULATOR'}</span><h2 id="libraryTitle80">${headline}</h2><p>${subtitle}</p></div>${button('library:close','×','secondary library-close80',false,`aria-label="${text('Close Games & Chapters','关闭游戏与章节')}"`)}</header>${picker?'':tabs}<main class="library-body80">${picker?pickerBody():cards}</main><footer><div>${selectedSummary&&picker?`<b>${esc(selectedSummary)}</b>`:''}<small>${text('Practice does not change full-run records or coins.','练习不影响整局成绩与金币。')}</small></div><div class="library-footer-actions80">${button(picker?'library:back':'library:close',text(picker?'Back to Games & Chapters':'Back to home',picker?'返回游戏与章节':'返回首页'),'secondary')}${picker?button('library:start',busy?text('Preparing character…','正在准备角色…'):text('Start playing','开始游玩'),'primary library-start80',!selected||boss&&!selectedSkill||busy):''}</div></footer></section></div>`;
}
