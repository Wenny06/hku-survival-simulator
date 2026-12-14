import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {gradeChapter} from '../src/game/chapter-grades.ts';
import {CHAPTERS,DeviceProgress,type CompletedStudent} from '../src/game/device-progress.ts';
import {parseRunRecord,type RunRecord} from '../src/game/run-records-v67.ts';
import {runRecordsHTML,archivedRunCardHTML,legacyRunCardHTML,recordBest,recordDate,RECORD_STUDENTS,RECORDS_PAGE_SIZE} from '../src/run-records-view-v67.ts';
import {renderFinalReport} from '../src/final-report.ts';
import type {StudentId} from '../src/game/config.ts';
import {readFileSync} from 'node:fs';

const baseline=Date.UTC(2026,11,12,20,30);
const art=(key:string,cls='',alt='')=>`<img src="/art/${key}.png" class="${cls}" alt="${alt}">`;
const name=(id:StudentId)=>id;
const stars=(value:number)=>`<span class="fraction-stars">★★★★★</span><small class="star-number">${value.toFixed(1)}/5</small>`;
function run(id='run-1',extra:Partial<RunRecord>={}):RunRecord{
 const grades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,gradeChapter(chapter,{energy:100,stamina:100,remaining:50,correctChoices:5,questions:5,survivalSeconds:35})]));
 return parseRunRecord({version:1,id,studentId:'M01',routeId:'admiralty',completedAt:baseline,gameVersion:'6.7',bossSeconds:35,report:{chapterGrades:grades,earnedTitles:['first-day'],coinsEarned:231,totalTime:280,deaths:1,trainRemaining:12,checkinRemaining:30,energy:100,satiety:81,timesPicked:0,helpGiven:2},overall:{stars:4.2,score:83,titleId:'campus-pro'},kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-journal',heroKey:'char-M01-victory',...extra})!;
}
function legacy(stars=4.2,score=83):CompletedStudent{
 const p=new DeviceProgress(null);p.recordCompletion({characterId:'M01',routeId:'hku',titleId:'campus-pro',stars,score,chapters:{alarm:{stars:5,score:99}}});return p.getStudent('M01')!;
}
const options=(records:RunRecord[]=[],student:StudentId='M01',lang:'en'|'zh'='zh')=>({student,records,legacy:null,loc:new Localizer(lang),art,name,starHTML:stars,persistent:true});

test('every character has a separate tab in both languages without game-selection or purchase actions',()=>{
 assert.equal(RECORD_STUDENTS.length,14);
 for(const lang of ['en','zh'] as const)for(const student of RECORD_STUDENTS){
  const same=run('same',{studentId:student,heroKey:`char-${student}-victory`}),other=run('other',{studentId:student==='M01'?'F01':'M01',heroKey:student==='M01'?'char-F01-victory':'char-M01-victory'});
  const h=runRecordsHTML(options([same,other],student,lang));
  assert.equal((h.match(/data-act="records-student:/g)||[]).length,14);
  assert.equal((h.match(/aria-pressed="true"/g)||[]).length,1);
  assert.match(h,/data-run-id="same"/);assert.doesNotMatch(h,/data-run-id="other"/);
  for(const match of h.matchAll(/data-act="([^"]+)"/g))assert.ok(match[1].startsWith('records-'),match[1]);
  assert.doesNotMatch(h,/data-act="(?:character|cast-select|shop|gear|retry|start)/);
 }
});

test('adjusted assisted totals may be best while skipped runs remain history only',()=>{
 const standard=run('standard'),help=run('help',{overall:{stars:5,score:98,titleId:'hku-legend'},kind:'assisted',assistedChapters:['metro'],rescueModes:{...standard.rescueModes,metro:'assisted'}}),skip=run('skip',{overall:{stars:5,score:100,titleId:'hku-legend'},kind:'story',skippedChapters:['runner'],rescueModes:{...standard.rescueModes,runner:'story'}});
 assert.equal(recordBest([help,skip,standard],null,'M01')?.kind,'saved');
 assert.equal((recordBest([help,skip,standard],null,'M01') as any).record.id,'help');
 const h=runRecordsHTML(options([standard,help,skip]));
 assert.match(h,/data-act="records-open:help"/);assert.equal((h.match(/data-run-id=/g)||[]).length,3);assert.equal((h.match(/rr-excluded67/g)||[]).length,1);assert.match(h,/辅助成绩已折算，单关最高3星/);
 assert.match(h,/辅助通关/);assert.match(h,/跳过章节/);assert.match(h,/不计入最佳/);assert.match(h,/仅作记录参考/);
 const aidedBest=runRecordsHTML(options([help]));assert.match(aidedBest,/data-act="records-open:help"/);assert.doesNotMatch(aidedBest,/尚无可计入最佳/);
 const noBest=runRecordsHTML(options([skip]));assert.match(noBest,/尚无可计入最佳的完整成绩/);
 assert.match(noBest,/data-act="records-open:skip"/);
});

test('legacy best totals are preserved honestly; equal new best totals open the complete stored card',()=>{
 const old=legacy(5,94),newer=run('newer');
 assert.equal(recordBest([newer],old,'M01')?.kind,'legacy');
 const h=runRecordsHTML({...options([newer]),legacy:old});assert.match(h,/data-act="records-legacy"/);assert.match(h,/旧版最佳记录/);
 const tied=run('tied',{overall:{stars:5,score:94,titleId:'hku-legend'}});
 assert.equal(recordBest([tied],old,'M01')?.kind,'saved');
 const tiedHtml=runRecordsHTML({...options([tied]),legacy:old});assert.doesNotMatch(tiedHtml,/data-act="records-legacy"/);
 const detail=legacyRunCardHTML({student:'M01',legacy:old,loc:new Localizer('zh'),art,name,starHTML:stars});
 assert.match(detail,/旧版本保存了这份最佳总成绩/);assert.match(detail,/99\/100/);assert.match(detail,/旧版本未保存/);assert.doesNotMatch(detail,/00:00|0%/);
});

test('history is newest first and every saved card is reachable through twenty-row pages',()=>{
 assert.equal(RECORDS_PAGE_SIZE,20);
 const rows=Array.from({length:47},(_,i)=>run('run-'+i,{completedAt:baseline+i*1000}));
 const first=runRecordsHTML({...options(rows),page:0}),second=runRecordsHTML({...options(rows),page:1}),third=runRecordsHTML({...options(rows),page:2});
 assert.equal((first.match(/data-run-id=/g)||[]).length,20);assert.equal((second.match(/data-run-id=/g)||[]).length,20);assert.equal((third.match(/data-run-id=/g)||[]).length,7);
 const reached=[first,second,third].flatMap(html=>[...html.matchAll(/data-run-id="([^"]+)"/g)].map(m=>m[1]));
 assert.equal(new Set(reached).size,47);assert.deepEqual(reached.slice(0,3),['run-46','run-45','run-44']);
 assert.match(third,/data-act="records-page:3" disabled/);
 const css=readFileSync('src/run-records-view-v67.css','utf8');assert.match(css,/\.rr-history67\{[^}]*overflow:auto/);assert.match(css,/grid-template-columns:repeat\(14/);
});

test('stored report skins, portrait and original card data are reused without rewarding or replaying',()=>{
 for(const theme of ['report-journal','report-ticket','report-student'] as const){
  const record=run('card-'+theme,{studentId:'U10',heroKey:'v49-U10-peace',theme}),before=JSON.stringify(record);
  const h=archivedRunCardHTML({record,loc:new Localizer('en'),url:key=>'/art/'+key+'.png',art,name,starHTML:stars,persistent:true});
  assert.match(h,new RegExp(`fr-${theme}`));assert.ok(h.includes('/art/v50-'+theme+'.png'));assert.ok(h.includes('/art/v49-U10-peace.png'));
  assert.match(h,/Saved report card/);assert.match(h,/231/);assert.match(h,/04:40/);assert.match(h,/83<small>\/100/);
  assert.equal((h.match(/data-act=/g)||[]).length,2);assert.match(h,/data-act="records-back"/);assert.match(h,/data-act="records-close"/);
  assert.doesNotMatch(h,/data-act="(?:again|start|retry|shop|gear|album)/);assert.equal(JSON.stringify(record),before);
 }
});

test('empty states, blocked storage and date rendering are readable without inventing results',()=>{
 const h=runRecordsHTML({...options([]),persistent:false});assert.match(h,/还没有保存的整局记录/);assert.match(h,/仅保留在本次页面/);assert.doesNotMatch(h,/data-act="records-open:/);
 assert.match(recordDate(baseline,{lang:'zh'}),/2026\/12\/13 04:30/);assert.match(recordDate(baseline,{lang:'en'}),/13\/12\/2026, 04:30/);
 assert.equal(recordDate(Infinity,{lang:'zh'}),'—');assert.equal(recordDate(1e20,{lang:'zh'}),'—');
 const unsafe=run('safe',{gameVersion:'<script>alert(1)</script>'}),safeHtml=runRecordsHTML(options([unsafe]));
 assert.ok(safeHtml.includes('&lt;script&gt;'));assert.doesNotMatch(safeHtml,/<script>/);
});

test('the archive caption is optional and ordinary final-report captions keep their original dictionary value',()=>{
 const r=run(),loc=new Localizer('en'),o={report:r.report,loc,theme:r.theme,skinUrl:'/skin.png',heroHtml:'',name:'Matthew',routeName:'HKU',kind:r.kind,rescueModes:r.rescueModes,overall:r.overall,starHTML:stars,buttonsHtml:'',persistent:true};
 assert.ok(renderFinalReport(o).includes(loc.t('records')));
 const archived=renderFinalReport({...o,recordLabel:'Saved report card'});assert.match(archived,/<small>Saved report card<\/small>/);
});
