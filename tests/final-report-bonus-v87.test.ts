import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS} from '../src/game/device-progress.ts';
import {gradeRun,type ChapterGrade} from '../src/game/chapter-grades.ts';
import {renderFinalReport,type FinalReportRun} from '../src/final-report.ts';
import {Localizer} from '../src/i18n.ts';

function render(difficulty:'standard'|'hell',score=80,stars=4,lang:'en'|'zh'='zh',skipped=false){
 const grades:Partial<Record<typeof CHAPTERS[number],ChapterGrade>>=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,{chapter,stars,score,parts:[]}]));if(skipped)delete grades.metro;
 const report:FinalReportRun={chapterGrades:grades,earnedTitles:[],coinsEarned:0,totalTime:300,deaths:1,trainRemaining:10,checkinRemaining:25,energy:80,satiety:80,timesPicked:0,helpGiven:2,bossDifficulty:difficulty,bossTargetSeconds:difficulty==='hell'?45:35};
 const rating=gradeRun(grades,1,difficulty),rescueModes=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,skipped&&chapter==='metro'?'story':'standard'])) as Parameters<typeof renderFinalReport>[0]['rescueModes'];
 return renderFinalReport({report,loc:new Localizer(lang),theme:'report-ticket',skinUrl:'/skin.png',heroHtml:'',name:'Matthew',routeName:'HKU',kind:skipped?'story':'standard',rescueModes,overall:rating,starHTML:n=>`<b data-rating="${n}">${n}/5</b>`,buttonsHtml:'',persistent:true});
}

test('final and archived report renderer shows the applied Hell bonus in both languages',()=>{
 for(const lang of ['en','zh'] as const){const html=render('hell',60,3,lang);assert.match(html,/data-rating="4.4"/);assert.match(html,/78<small>\/100/);assert.match(html,/data-hell-bonus="included"/);assert.match(html,/\+1★/);assert.match(html,/\+10/);assert.equal((html.match(/data-chapter="/g)||[]).length,5);assert.equal((html.match(/60\/100/g)||[]).length,4);assert.match(html,/data-chapter="boss"[\s\S]*?100\/100/);}
});

test('ordinary and skipped runs have no Hell bonus notice and a perfect Hell run remains capped',()=>{
 assert.doesNotMatch(render('standard'),/data-hell-bonus/);assert.doesNotMatch(render('hell',80,4,'zh',true),/data-hell-bonus/);
 const capped=render('hell',100,5);assert.match(capped,/data-rating="5"/);assert.match(capped,/100<small>\/100/);assert.match(capped,/已达评分上限/);assert.doesNotMatch(capped,/106|5.3/);
});


test('assisted report chapters show folded scores and a brief cap note without hiding a qualifying Hell bonus',()=>{
 const grades:Partial<Record<typeof CHAPTERS[number],ChapterGrade>>=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,{chapter,stars:4,score:80,parts:[]}]));
 const modes=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,chapter==='metro'?'assisted':'standard'])) as Parameters<typeof renderFinalReport>[0]['rescueModes'];
 const report:FinalReportRun={chapterGrades:grades,earnedTitles:[],coinsEarned:0,totalTime:300,deaths:1,trainRemaining:10,checkinRemaining:25,energy:80,satiety:80,timesPicked:0,helpGiven:2,bossDifficulty:'hell',bossTargetSeconds:45};
 const before=JSON.stringify(report),overall=gradeRun(grades,1,'hell',modes);
 for(const language of ['en','zh'] as const){
  const html=renderFinalReport({report,loc:new Localizer(language),theme:'report-ticket',skinUrl:'/skin.png',heroHtml:'',name:'Matthew',routeName:'HKU',kind:'assisted',rescueModes:modes,overall,starHTML:n=>`<b data-rating="${n}">${n}/5</b>`,buttonsHtml:'',persistent:true});
  assert.match(html,/data-hell-bonus="included"/);assert.match(html,/\+1★/);assert.match(html,/\+10/);
  const metro=html.match(/<article[^>]*data-chapter="metro"[\s\S]*?<\/article>/)![0];
  assert.match(metro,/48\/100/);assert.match(metro,/data-rating="2"/);
  assert.ok(metro.includes(language==='zh'?'辅助折算 · 单关最高3星':'Assisted · max 3★ per chapter'));
  const boss=html.match(/<article[^>]*data-chapter="boss"[\s\S]*?<\/article>/)![0];assert.match(boss,/100\/100/);assert.match(boss,/data-rating="5"/);
 }
 assert.equal(JSON.stringify(report),before,'rendering cannot mutate a saved card');
});
