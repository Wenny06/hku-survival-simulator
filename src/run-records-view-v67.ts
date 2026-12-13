import type {Localizer} from './i18n.ts';
import {CHARACTERS,type StudentId} from './game/config.ts';
import {FIXED_CAST} from './game/fixed-cast.ts';
import {CHAPTERS,type CompletedStudent} from './game/device-progress.ts';
import {bestRunRecord,type RunRecord} from './game/run-records-v67.ts';
import {renderFinalReport,bossDifficultyLabel} from './final-report.ts';

type Art=(key:string,cls?:string,alt?:string)=>string;
type Named=(id:StudentId)=>string;
export const RECORDS_PAGE_SIZE=20;
export const RECORD_STUDENTS:readonly StudentId[]=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)];
export const RECORDS_COPY={
 open:{en:'Play Records',zh:'游玩记录'},
 title:{en:'Every morning, kept',zh:'每个早晨，都有记录'},
 best:{en:'Best standard run',zh:'最佳标准成绩'},
 rules:{en:'Best compares stars, then score. Only chapters cleared with help or skipped exclude a run; every run stays here.',zh:'先比较总星级，同星级再比较评分。仅实际辅助通关或跳过的章节影响最佳资格，所有记录仍保留。'},
 noBest:{en:'No eligible standard clear yet.',zh:'尚无可计入最佳的标准通关。'},
 noRuns:{en:'No saved full-day runs for this student yet.',zh:'这位角色还没有保存的整局记录。'},
 savedFromNow:{en:'Each new full-day finish saves its own report card. Old versions kept only summary results.',zh:'此后每次整局结束都会保存当局成绩卡。旧版本只保留汇总成绩。'},
 allRuns:{en:'Full-day history',zh:'每次整局记录'},
 view:{en:'View report card',zh:'查看成绩卡'},
 viewBest:{en:'Open best report',zh:'打开最佳成绩卡'},
 standard:{en:'Standard clear',zh:'标准通关'},
 assisted:{en:'Assisted clear',zh:'辅助通关'},
 skipped:{en:'Chapter skipped',zh:'跳过章节'},
 excluded:{en:'Not eligible for best',zh:'不计入最佳'},
 skipReference:{en:'Skipped chapters contribute no stars or points to this record total; it is for reference only.',zh:'跳过章节不贡献星级或分数，本局总星级与评分仅作记录参考。'},
 legacy:{en:'Earlier best result',zh:'旧版最佳记录'},
 legacyNote:{en:'The earlier version saved this best total, but not the original report card. Only known results are shown; missing details cannot be recovered.',zh:'旧版本保存了这份最佳总成绩，但没有保存当时的完整成绩卡。这里只展示已有记录，无法恢复的细节不会补写。'},
 legacyUnknown:{en:'Not saved in the earlier version',zh:'旧版本未保存'},
 legacyView:{en:'View earlier result',zh:'查看旧版最佳'},
 back:{en:'Back to records',zh:'返回记录'},
 close:{en:'Close records',zh:'关闭记录'},
 archive:{en:'Saved report card',zh:'存档成绩卡'},
 previous:{en:'Previous',zh:'上一页'},
 next:{en:'Next',zh:'下一页'},
 local:{en:'Records stay in this browser on this device.',zh:'记录保存在此设备的当前浏览器。'},
 memory:{en:'Browser saving is unavailable. These records last for this page session.',zh:'浏览器暂不允许保存，当前记录仅保留在本次页面中。'},
} as const;
const esc=(s:string|number)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const button=(action:string,label:string,cls='secondary',disabled=false,extra='')=>`<button type="button" class="button ${cls}" data-act="${esc(action)}" ${disabled?'disabled':''} ${extra}>${label}</button>`;
const pick=(loc:Localizer,key:keyof typeof RECORDS_COPY)=>loc.pick(RECORDS_COPY[key]);
const chapterName=(loc:Localizer,id:typeof CHAPTERS[number])=>loc.t(id==='boss'?'bossTitle':id+'.title');

export function recordDate(completedAt:number,loc:Pick<Localizer,'lang'>){
 if(!Number.isFinite(completedAt)||completedAt<=0||!Number.isFinite(new Date(completedAt).getTime()))return'—';
 return new Intl.DateTimeFormat(loc.lang==='zh'?'zh-CN':'en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(completedAt));
}
export type RecordBest={kind:'saved';record:RunRecord}|{kind:'legacy';legacy:CompletedStudent}|null;
/** A tied full snapshot is useful and remains the same valid best total. */
export function recordBest(records:readonly RunRecord[],legacy:CompletedStudent|null,student:StudentId):RecordBest{
 const saved=bestRunRecord([...records],student);
 const prior=legacy&&legacy.completedRuns>0&&legacy.bestStars>0?legacy:null;
 if(saved&&(!prior||saved.overall.stars>prior.bestStars||saved.overall.stars===prior.bestStars&&saved.overall.score>=prior.bestScore))return{kind:'saved',record:saved};
 return prior?{kind:'legacy',legacy:prior}:saved?{kind:'saved',record:saved}:null;
}
function modeLabel(r:RunRecord,loc:Localizer){return pick(loc,r.skippedChapters.length||r.kind==='story'?'skipped':r.assistedChapters.length||r.kind==='assisted'?'assisted':'standard')}
function usedChapters(r:RunRecord,loc:Localizer){
 const groups:string[]=[];
 if(r.assistedChapters.length)groups.push(`${pick(loc,'assisted')}: ${r.assistedChapters.map(c=>chapterName(loc,c)).join(' · ')}`);
 if(r.skippedChapters.length)groups.push(`${pick(loc,'skipped')}: ${r.skippedChapters.map(c=>chapterName(loc,c)).join(' · ')}`);
 return groups.join('；');
}
export interface RunRecordsViewOptions{
 student:StudentId;records:readonly RunRecord[];legacy:CompletedStudent|null;loc:Localizer;art:Art;name:Named;
 starHTML:(stars:number)=>string;persistent:boolean;page?:number;
}
export function runRecordsHTML(o:RunRecordsViewOptions){
 const {loc,student,name,starHTML}=o,records=o.records.filter(r=>r.studentId===student).sort((a,b)=>b.completedAt-a.completedAt||b.id.localeCompare(a.id));
 const totalPages=Math.max(1,Math.ceil(records.length/RECORDS_PAGE_SIZE)),page=Math.min(totalPages-1,Math.max(0,Math.floor(o.page||0))),shown=records.slice(page*RECORDS_PAGE_SIZE,(page+1)*RECORDS_PAGE_SIZE),best=recordBest(records,o.legacy,student);
 const bestBody=best?(()=>{
  const saved=best.kind==='saved'?best.record:null,stars=saved?.overall.stars??(best as {kind:'legacy';legacy:CompletedStudent}).legacy.bestStars,score=saved?.overall.score??(best as {kind:'legacy';legacy:CompletedStudent}).legacy.bestScore;
  return `<div class="rr-best-identity67">${o.art('char-'+student+'-portrait','rr-best-portrait67',name(student))}<div><span class="eyebrow">${esc(pick(loc,'best'))}</span><h3>${esc(name(student))}</h3><small>${esc(saved?recordDate(saved.completedAt,loc)+' · '+loc.t(saved.routeId)+' · '+bossDifficultyLabel(saved.bossDifficulty,loc,saved.bossSeconds):pick(loc,'legacy'))}</small></div></div><div class="rr-best-score67">${starHTML(stars)}<b>${score}<small>/100</small></b></div>${button(saved?'records-open:'+saved.id:'records-legacy',esc(pick(loc,saved?'viewBest':'legacyView')),'primary')}`;
 })():`<div><span class="eyebrow">${esc(pick(loc,'best'))}</span><h3>${esc(pick(loc,'noBest'))}</h3><p>${esc(pick(loc,'savedFromNow'))}</p></div>`;
 const rows=shown.map(r=>`<article class="rr-row67 ${r.eligible?'rr-standard67':'rr-excluded67'}" data-run-id="${esc(r.id)}"><div class="rr-row-info67"><div><time datetime="${Number.isFinite(new Date(r.completedAt).getTime())?new Date(r.completedAt).toISOString():''}">${esc(recordDate(r.completedAt,loc))}</time><span class="rr-mode67">${esc(modeLabel(r,loc))}</span>${!r.eligible?`<span class="rr-excluded-label67">${esc(pick(loc,'excluded'))}</span>`:''}</div><small>${esc(loc.t(r.routeId))} <i>·</i> ${esc(r.gameVersion)} <i>·</i> <span data-boss-difficulty="${r.bossDifficulty??'standard'}">${esc(bossDifficultyLabel(r.bossDifficulty,loc,r.bossSeconds))}</span>${usedChapters(r,loc)?` <i>·</i> ${esc(usedChapters(r,loc))}`:''}</small></div><div class="rr-row-score67">${starHTML(r.overall.stars)}<b>${r.overall.score}<small>/100</small></b></div>${button('records-open:'+r.id,esc(pick(loc,'view')))}</article>`).join('');
 return `<div class="modal-scrim records-scrim67"><section class="panel records-panel67" role="dialog" aria-modal="true" aria-labelledby="recordsTitle67"><header class="rr-header67"><div><span class="eyebrow">HKU SURVIVAL SIMULATOR</span><h2 id="recordsTitle67">${esc(pick(loc,'open'))}</h2></div>${button('records-close','×','secondary rr-close67',false,`aria-label="${esc(pick(loc,'close'))}"`)}</header><nav class="rr-students67" aria-label="${esc(loc.pick({en:'Student records',zh:'人物记录'}))}">${RECORD_STUDENTS.map(id=>button('records-student:'+id,`${o.art('char-'+id+'-portrait','',name(id))}<span>${esc(name(id))}</span>`,id===student?'rr-student67 chosen':'rr-student67',false,`aria-pressed="${id===student}"`)).join('')}</nav><p class="rr-rules67">${esc(pick(loc,'rules'))}</p><section class="rr-best67 ${best?'':'rr-no-best67'}" aria-label="${esc(pick(loc,'best'))}">${bestBody}</section><div class="rr-history-heading67"><h3>${esc(pick(loc,'allRuns'))} <span>${records.length}</span></h3>${records.some(r=>r.skippedChapters.length||r.kind==='story')?`<small>${esc(pick(loc,'skipReference'))}</small>`:''}</div><div class="rr-history67" data-preserve-scroll="records-${student}-${page}">${rows||`<div class="rr-empty67"><b>${esc(pick(loc,'noRuns'))}</b><p>${esc(pick(loc,'savedFromNow'))}</p></div>`}</div><nav class="rr-pagination67" aria-label="${esc(loc.pick({en:'Record pages',zh:'记录分页'}))}">${button('records-page:'+(page-1),esc(pick(loc,'previous')),'secondary',page===0)}<span>${page+1} / ${totalPages}</span>${button('records-page:'+(page+1),esc(pick(loc,'next')),'secondary',page===totalPages-1)}</nav><footer class="rr-storage67">${esc(pick(loc,o.persistent?'local':'memory'))}</footer></section></div>`;
}
export interface ArchivedRunCardOptions{
 record:RunRecord;loc:Localizer;url:(key:string)=>string;art:Art;name:Named;starHTML:(stars:number)=>string;persistent:boolean;
}
export function archivedRunCardHTML(o:ArchivedRunCardOptions){
 const {record:r,loc}=o;
 return `<div class="records-detail67" role="dialog" aria-modal="true" aria-labelledby="recordCardTitle67"><header class="rr-card-toolbar67"><div><h2 id="recordCardTitle67">${esc(pick(loc,'archive'))}</h2><span>${esc(recordDate(r.completedAt,loc))} <i>·</i> ${esc(modeLabel(r,loc))} <i>·</i> <small data-boss-difficulty="${r.bossDifficulty??'standard'}">${esc(bossDifficultyLabel(r.bossDifficulty,loc,r.bossSeconds))}</small>${!r.eligible?' · '+esc(pick(loc,'excluded')):''}</span></div></header>${renderFinalReport({report:r.report,loc,theme:r.theme,skinUrl:o.url('v50-'+r.theme),heroHtml:o.art(r.heroKey,'fr-hero',o.name(r.studentId)),name:o.name(r.studentId),routeName:loc.t(r.routeId),kind:r.kind,rescueModes:r.rescueModes,overall:r.overall,starHTML:o.starHTML,buttonsHtml:button('records-back',esc(pick(loc,'back')))+button('records-close',esc(pick(loc,'close'))),persistent:o.persistent,recordLabel:pick(loc,'archive')})}</div>`;
}
export interface LegacyRunCardOptions{
 student:StudentId;legacy:CompletedStudent;loc:Localizer;art:Art;name:Named;starHTML:(stars:number)=>string;
}
export function legacyRunCardHTML(o:LegacyRunCardOptions){
 const {loc,legacy:r}=o;
 return `<div class="modal-scrim records-scrim67"><section class="panel rr-legacy67" role="dialog" aria-modal="true" aria-labelledby="legacyTitle67"><header><div><span class="eyebrow">${esc(pick(loc,'legacy'))}</span><h2 id="legacyTitle67">${esc(o.name(o.student))}</h2></div>${o.art('char-'+o.student+'-portrait','',o.name(o.student))}</header><div class="rr-legacy-total67">${o.starHTML(r.bestStars)}<strong>${r.bestScore}<small>/100</small></strong></div><p>${esc(pick(loc,'legacyNote'))}</p><div class="rr-legacy-chapters67">${CHAPTERS.map(id=>{const grade=r.bestChapters[id];return `<article><h3>${esc(chapterName(loc,id))}</h3>${grade?o.starHTML(grade.stars):'<b>—</b>'}<strong>${grade?grade.score+'/100':'—'}</strong>${grade?'':`<small>${esc(pick(loc,'legacyUnknown'))}</small>`}</article>`}).join('')}</div><footer>${button('records-back',esc(pick(loc,'back')))+button('records-close',esc(pick(loc,'close')))}</footer></section></div>`;
}
