import type {Localizer} from './i18n';
import {CHAPTERS,type ChapterId} from './game/device-progress.ts';
import {normalizeChapterGrade107,type ChapterGrade} from './game/chapter-grades.ts';
import {EARNED_TITLES,type EarnedTitleId} from './game/earned-titles.ts';
import type {CompletionMode} from './game/rescue';
import {formatTime} from './game/config.ts';
import {calculateRunRating} from './game/run-rating-v87.ts';

export interface FinalReportRun {
 chapterGrades:Partial<Record<ChapterId,ChapterGrade>>;earnedTitles:EarnedTitleId[];
 coinsEarned:number;totalTime:number;deaths:number;trainRemaining:number;checkinRemaining:number;
 energy:number;satiety:number;timesPicked:number;helpGiven:number;
 bossDifficulty?:'standard'|'hell';bossTargetSeconds?:number;
}
export interface FinalReportOptions {
 report:FinalReportRun;loc:Localizer;theme:string;skinUrl:string;heroHtml:string;name:string;routeName:string;
 kind:CompletionMode;rescueModes:Partial<Record<ChapterId,CompletionMode>>;
 overall:{stars:number;score:number;titleId:EarnedTitleId};
 starHTML:(stars:number)=>string;buttonsHtml:string;persistent:boolean;recordLabel?:string;
}
const esc=(s:string|number)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Older cards have no mode metadata; their duration never determines a mode. */
export function bossDifficultyLabel(difficulty:'standard'|'hell'|undefined,loc:Localizer,seconds?:number){
 const label=loc.pick(difficulty==='hell'?{en:'Boss: Hell',zh:'Boss：地狱模式'}:{en:'Boss: Standard',zh:'Boss：标准模式'});
 return label+(typeof seconds==='number'&&Number.isFinite(seconds)&&seconds>0?loc.pick({en:` · ${seconds}s`,zh:` · ${seconds}秒`}):'');
}
const gradingBasis:Record<ChapterId,{en:string;zh:string}>={
 alarm:{en:'Dodges · escape rhythm · retries',zh:'闪避、挣脱节奏与重试'},
 metro:{en:'Time saved · crowd navigation',zh:'上车余时与穿梭人群'},
 runner:{en:'Obstacles · stairs · helping others',zh:'避障、扶梯与乐于助人'},
 classroom:{en:'Reactions · composure · vitality',zh:'课堂应对、低调与状态'},
 boss:{en:'Survival · dodges · ability timing',zh:'生存、闪避与技能时机'},
};
/** All run data lives in this single fixed sheet. Its skin is decorative; no
 * record, score or control is baked into the image or hidden in a scroll area. */
export function renderFinalReport(o:FinalReportOptions){
 const {report:r,loc,overall:rating}=o,t=(k:string,vars?:Record<string,string|number>)=>loc.t(k,vars);
 const theme=['report-journal','report-ticket','report-student'].includes(o.theme)?o.theme:'report-journal';
 const title=loc.pick(EARNED_TITLES[o.kind==='story'?'campus-story':o.kind==='assisted'?'campus-companion':rating.titleId]);
 const metrics:[string,string|number][]=[['coins.run',r.coinsEarned],['totalTime',formatTime(r.totalTime)],['deaths',r.deaths],['trainRemaining',formatTime(r.trainRemaining)],['checkinRemaining',formatTime(r.checkinRemaining)],['energy',Math.round(r.energy)+'%'],['satiety',Math.round(r.satiety)+'%'],['picked',r.timesPicked],['helpGiven',r.helpGiven]];
 const earned=[...new Set(r.earnedTitles)];
 const bossMode=r.bossDifficulty?` <i>·</i> <small class="fr-boss-mode71" data-boss-difficulty="${r.bossDifficulty}">${esc(bossDifficultyLabel(r.bossDifficulty,loc,r.bossTargetSeconds))}</small>`:'';
 const grades=Object.fromEntries(CHAPTERS.flatMap(chapter=>{const grade=r.chapterGrades[chapter];return grade?[[chapter,normalizeChapterGrade107(grade,o.rescueModes[chapter]==='assisted',r.bossDifficulty??'standard')]]:[]})) as Partial<Record<ChapterId,ChapterGrade>>;
 const bonus=calculateRunRating(grades,r.bossDifficulty??'standard',o.rescueModes),hasBonus=bonus.hellBonus&&o.kind!=='story'&&Math.abs(rating.stars-bonus.stars)<1e-7&&rating.score===bonus.score;
 const assistedNote=loc.pick({en:'Assisted · max 3★ per chapter',zh:'辅助折算 · 单关最高3星'});
 const ratingNote=hasBonus?loc.pick(bonus.bonusStars||bonus.bonusScore?{en:`Hell bonus +${bonus.bonusStars}★ / +${bonus.bonusScore} pts included`,zh:`地狱加成 +${bonus.bonusStars}★／+${bonus.bonusScore}分（已计入）`}:{en:'Hell clear · maximum rating reached',zh:'地狱通关 · 已达评分上限'}):o.kind==='assisted'?assistedNote:t(o.kind==='story'?'rescue.storyScore':'grade.mean');
 return `<section class="report fr-report fr-${theme} ${earned.length>8?'fr-many-titles':''}" style="--fr-skin:url('${esc(o.skinUrl)}')" aria-label="${esc(t('reportBrand'))}" data-report-layout="single-sheet"><div class="fr-paper"><header class="fr-header"><div class="fr-portrait">${o.heroHtml}</div><div class="fr-identity"><span class="fr-kicker">${esc(t(o.kind==='story'?'rescue.storyLabel':o.kind==='assisted'?'rescue.assistedRating':'grade.overall'))}</span><h2>${esc(title)}</h2><p>${esc(o.name)} <i>·</i> ${esc(o.routeName)}${bossMode}</p></div><div class="fr-overall"><small>${esc(o.recordLabel??t('records'))}</small><div class="fr-overall-stars">${o.kind==='story'?`<b>${esc(t('report.played',{n:Object.values(o.rescueModes).filter(m=>m!=='story').length}))}</b>`:o.starHTML(rating.stars)}</div><strong>${o.kind==='story'?'—':rating.score+'<small>/100</small>'}</strong><span${hasBonus?' class="fr-hell-bonus87" data-hell-bonus="included"':''}>${esc(ratingNote)}</span></div></header><div class="fr-chapters">${CHAPTERS.map(chapter=>{
  const grade=grades[chapter],mode=o.rescueModes[chapter],story=mode==='story';
  const status=mode?t('rescue.'+(story?'storyLabel':mode==='assisted'?'assistedLabel':'standardLabel')):t('grade.notPlayed');
  const fullBasis=grade&&!story?grade.parts.map(part=>`${loc.pick(part)} ${part.max===0&&part.points<0?Number(part.points.toFixed(1)):Number(part.points.toFixed(1))+"/"+part.max}`).join(' · '):story?t('rescue.storyScore'):t('grade.notPlayed');
  return `<article class="fr-chapter" data-chapter="${chapter}"><h3>${esc(t(chapter==='boss'?'finale':chapter+'.title'))}</h3><div class="fr-chapter-stars">${grade&&!story?o.starHTML(grade.stars):`<b class="fr-unrated">${story?'✧':'—'}</b>`}</div><div class="fr-chapter-score"><b>${story?'—':grade?grade.score+'/100':'—'}</b><span>${esc(status)}</span></div><p class="fr-basis ${grade&&!story?'':'fr-unscored'}" title="${esc(fullBasis)}" aria-label="${esc(t('grade.rules')+': '+fullBasis)}">${esc(grade&&!story?mode==='assisted'?assistedNote:loc.pick(gradingBasis[chapter]):story?t('rescue.storyScore'):t('grade.notPlayed'))}</p></article>`;
 }).join('')}</div><div class="fr-metrics">${metrics.map(([key,value])=>`<div class="fr-metric"><span>${esc(t(key))}</span><b>${esc(value)}</b></div>`).join('')}</div><div class="fr-titles" aria-label="${esc(loc.pick({en:'Titles earned this run',zh:'本局获得称号'}))}">${earned.length?earned.map(id=>`<span><i aria-hidden="true">✧</i>${esc(loc.pick(EARNED_TITLES[id]))}</span>`).join(''):`<span class="fr-title-note">${esc(loc.pick({en:'Another morning, another story.',zh:'又一个早晨，又一段校园故事。'}))}</span>`}</div><footer class="fr-footer"><div><b>${esc(t('brand'))}</b><small>${esc(t(o.persistent?'profile.local':'profile.unavailable'))}</small></div><div class="fr-actions">${o.buttonsHtml}</div></footer></div></section>`;
}
