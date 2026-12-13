import {CHAPTERS,type ChapterId} from './device-progress.ts';
import type {StudentId,RouteId} from './config.ts';
import type {ChapterGrade} from './chapter-grades.ts';
import {gradeRun} from './chapter-grades.ts';
import type {CompletionMode} from './rescue.ts';
import type {RunRecordInput} from './run-records-v67.ts';

/** DEV-only examples; imported dynamically by the isolated visual fixture. */
export function recordFixture(studentId:StudentId,index:number,kind:CompletionMode='standard'):RunRecordInput{
 const skipped:ChapterId[]=kind==='story'?['classroom']:[],assisted:ChapterId[]=kind==='assisted'?['boss']:[];
 const score=kind==='standard'?index%2===0?82:86:100,stars=kind==='standard'?4:5;
 const grades:Partial<Record<ChapterId,ChapterGrade>>={},modes:Partial<Record<ChapterId,CompletionMode>>={};
 for(const chapter of CHAPTERS){modes[chapter]=skipped.includes(chapter)?'story':assisted.includes(chapter)?'assisted':'standard';if(!skipped.includes(chapter))grades[chapter]={chapter,stars,score,parts:[{id:'total',en:'Chapter score',zh:'章节得分',points:score,max:100}]};}
 const routeId:RouteId=index%2?'hku':'admiralty';
 return{version:1,id:`example-${studentId}-${index}`,studentId,routeId,completedAt:1797110400000+index*3600000,gameVersion:'6.7',bossSeconds:35,report:{chapterGrades:grades,earnedTitles:['first-day'],coinsEarned:100+index,totalTime:280+index,deaths:index,trainRemaining:12,checkinRemaining:28,energy:95,satiety:80,timesPicked:1,helpGiven:2},overall:gradeRun(grades,index),kind,rescueModes:modes,assistedChapters:assisted,skippedChapters:skipped,theme:index%3===0?'report-journal':index%3===1?'report-ticket':'report-student',heroKey:(index%3===1?'v49-':'char-')+studentId+(index%3===1?'-peace':'-victory')};
}
