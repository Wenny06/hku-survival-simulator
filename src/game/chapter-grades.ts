import {bossDuration} from './boss.ts';
import type {ChapterId} from './device-progress.ts';
import type {EarnedTitleId} from './earned-titles.ts';
import {calculateRunRating,normalizeChapterRating107,type RunRatingGrade,type RunRatingModes} from './run-rating-v87.ts';
export interface GradePart{id:string;en:string;zh:string;points:number;max:number}
export interface ChapterGrade extends RunRatingGrade{chapter:ChapterId;parts:GradePart[]}
export interface GradeInput{assisted?:boolean;bossDifficulty?:'standard'|'hell';retries?:number;hits?:number;remaining?:number;escapeSeconds?:number;bumps?:number;wrongAnswers?:number;helpGiven?:number;energy?:number;stamina?:number;correctChoices?:number;questions?:number;timesPicked?:number;survivalSeconds?:number;bossTargetSeconds?:number;skillUsed?:boolean;skillAt?:number|null}
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:0));
const stars=(score:number)=>score>=90?5:score>=75?4:score>=55?3:score>=35?2:1;
/** Keep the score breakdown consistent with the final adjusted chapter score. */
export function normalizeChapterGrade107(grade:ChapterGrade,assisted=false,difficulty:'standard'|'hell'='standard'):ChapterGrade{
 const rating=normalizeChapterRating107(grade.chapter,grade,assisted,difficulty);
 let parts=grade.parts.filter(part=>part.id!=='assistance-discount107').map(part=>({...part}));
 if(grade.chapter==='boss'&&difficulty==='hell'&&!assisted){
  parts=[{id:'hell-clear107',en:'Hell challenge cleared',zh:'地狱挑战通关',points:100,max:100}];
 }else if(assisted){
  const baseScore=rating.baseScore??grade.score;
  if(!parts.length)parts=[{id:'base-score107',en:'Base challenge score',zh:'基础挑战成绩',points:baseScore,max:100}];
  const deduction=Math.round((rating.score-parts.reduce((sum,part)=>sum+part.points,0))*10)/10;
  parts.push({id:'assistance-discount107',en:'Assisted score adjustment',zh:'辅助成绩折算',points:deduction,max:0});
 }
 return{chapter:grade.chapter,...rating,parts};
}
export function gradeChapter(chapter:ChapterId,input:GradeInput):ChapterGrade{
 const i=input,p:GradePart[]=[],add=(id:string,en:string,zh:string,value:number,max:number)=>p.push({id,en,zh,points:Math.round(clamp(value,0,max)*10)/10,max});
 const bossTarget=typeof i.bossTargetSeconds==='number'&&Number.isFinite(i.bossTargetSeconds)&&i.bossTargetSeconds>0&&i.bossTargetSeconds<=600?i.bossTargetSeconds:bossDuration(i.bossDifficulty??'standard');
 if(chapter==='alarm'){
  add('dodge','Clean dodges','闪避表现',55-(i.hits||0)*18,55);add('escape','Escape rhythm','挣脱节奏',25*clamp((6-(i.escapeSeconds||0))/4),25);add('retry','Attempts','重试表现',20-7*(i.retries||0),20);
 }else if(chapter==='metro'){
  add('arrival','Boarding time saved','上车余时',35*clamp((i.remaining||0)/10),35);add('crowd','Crowd navigation','穿梭人群',35-(i.bumps||0)*2,35);add('retry','Attempts','重试表现',20-6*(i.retries||0),20);add('aboard','On board','成功上车',10,10);
 }else if(chapter==='runner'){
  add('jump','Obstacle handling','避障表现',30-10*(i.hits||0),30);add('reason','Stair challenges','扶梯答题',25-3*(i.wrongAnswers||0),25);add('arrival','Check-in time saved','签到余时',20*clamp((i.remaining||0)/45),20);add('help','Helping others','乐于助人',10*clamp((i.helpGiven||0)/2),10);add('retry','Attempts','重试表现',15-5*(i.retries||0),15);
 }else if(chapter==='classroom'){
  add('responses','Convincing reactions','课堂应对',40*clamp((i.correctChoices||0)/Math.max(5,i.questions||5)),40);add('composure','Staying unnoticed','保持低调',20-12*(i.timesPicked||0),20);add('resources','Energy and stamina','精力与体力',15*clamp((i.energy||0)/100)+10*clamp((i.stamina||0)/100),25);add('retry','Attempts','重试表现',15-5*(i.retries||0),15);
 }else{
  const target=bossTarget;
  add('survival','Storm survived','作业雨生存',50*clamp((i.survivalSeconds||0)/target),50);add('dodging','No direct hit','闪避作业',25*clamp((i.survivalSeconds||0)/target),25);add('skill','Ability timing / no ability','技能时机／徒手通关',!i.skillUsed||((i.skillAt??target)>=8)?10:6,10);add('retry','Attempts','重试表现',15-4*(i.retries||0),15);
 }
 const score=Math.round(p.reduce((n,x)=>n+x.points,0)),rating=stars(score);
 const difficulty=chapter==='boss'&&i.bossDifficulty==='hell'&&(i.survivalSeconds||0)<bossTarget?'standard':i.bossDifficulty??'standard';
 return normalizeChapterGrade107({chapter,stars:rating,score,parts:p},i.assisted===true,difficulty);
}
export function gradeRun(grades:Partial<Record<ChapterId,ChapterGrade>>,deaths=0,bossDifficulty:'standard'|'hell'='standard',modes?:RunRatingModes){
 const rating=calculateRunRating(grades,bossDifficulty,modes);
 const titleId:EarnedTitleId=deaths>=10?'against-the-odds':rating.stars>=4.8&&deaths===0?'hku-legend':rating.stars>=4.2?'campus-pro':rating.stars>=3.4?'morning-survivor':'determined-student';
 return{...rating,titleId};
}
