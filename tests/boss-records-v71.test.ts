import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {CHAPTERS,type ProgressStorage} from '../src/game/device-progress.ts';
import {RunRecords,parseRunRecord,bestRunRecord,type RunRecordInput} from '../src/game/run-records-v67.ts';
import {runRecordsHTML,archivedRunCardHTML} from '../src/run-records-view-v67.ts';
import {renderFinalReport} from '../src/final-report.ts';

function run(id='old-standard',extra:Partial<RunRecordInput>={}):RunRecordInput{
 return{version:1,id,studentId:'M01',routeId:'admiralty',completedAt:1_800_000_000_000,gameVersion:'6.2',bossSeconds:45,
  report:{chapterGrades:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,{chapter,stars:4,score:80,parts:[]}])),earnedTitles:['first-day'],coinsEarned:120,totalTime:300,deaths:0,trainRemaining:10,checkinRemaining:20,energy:80,satiety:80,timesPicked:0,helpGiven:1},
  overall:{stars:4,score:80,titleId:'campus-pro'},kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-journal',heroKey:'char-M01-victory',...extra};
}
const stars=(n:number)=>`<b>${n.toFixed(1)}/5</b>`;
const art=(key:string,cls='',alt='')=>`<img src="/art/${key}.png" class="${cls}" alt="${alt}">`;

test('legacy forty-five-second reports retain absent metadata and remain standard',()=>{
 const source=run(),record=parseRunRecord(source)!;
 assert.ok(record);assert.equal(record.eligible,true);assert.equal(record.bossSeconds,45);
 assert.equal(Object.hasOwn(record,'bossDifficulty'),false);
 assert.equal(Object.hasOwn(record.report,'bossDifficulty'),false);
 assert.equal(Object.hasOwn(record.report,'bossTargetSeconds'),false);
 assert.deepEqual(record.report,source.report);
 const html=runRecordsHTML({student:'M01',records:[record],legacy:null,loc:new Localizer('en'),art,name:id=>id,starHTML:stars,persistent:true});
 assert.match(html,/data-boss-difficulty="standard">Boss: Standard · 45s/);
 assert.doesNotMatch(html,/Boss: Hell|data-boss-difficulty="hell"/);
});

test('optional boss metadata survives persistent reload as an immutable snapshot',async()=>{
 const values=new Map<string,string>(),storage:ProgressStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>{values.set(key,value);}};
 const source=run('hell',{gameVersion:'7.1',bossDifficulty:'hell'});source.report.bossDifficulty='hell';source.report.bossTargetSeconds=45;
 const records=new RunRecords(storage,{indexedDB:null});await records.ready;assert.equal(await records.append(source),true);
 source.bossDifficulty='standard';source.report.bossDifficulty='standard';source.report.bossTargetSeconds=35;
 const reload=new RunRecords(storage,{indexedDB:null});await reload.ready;const kept=reload.get('hell')!;
 assert.equal(kept.bossDifficulty,'hell');assert.equal(kept.report.bossDifficulty,'hell');assert.equal(kept.report.bossTargetSeconds,45);
 assert.equal(kept.eligible,true);assert.deepEqual(kept.overall,{stars:4.3,score:86,titleId:'campus-pro'});
});

test('unknown boss modes and invalid optional durations cannot enter a saved card',()=>{
 const source=run();
 for(const value of [null,'','Hell','nightmare',1,{}]){
  assert.equal(parseRunRecord({...source,bossDifficulty:value}),null);
  assert.equal(parseRunRecord({...source,report:{...source.report,bossDifficulty:value}}),null);
 }
 for(const value of [null,0,-1,Infinity,NaN,601,'45'])assert.equal(parseRunRecord({...source,report:{...source.report,bossTargetSeconds:value}}),null);
 for(const difficulty of ['standard','hell'] as const)assert.equal(parseRunRecord({...source,bossDifficulty:difficulty,report:{...source.report,bossDifficulty:difficulty,bossTargetSeconds:45}})!.bossDifficulty,difficulty);
});

test('Hell difficulty adds a canonical ranking bonus while actual assisted clears stay excluded',()=>{
 const first=parseRunRecord(run('first',{completedAt:1}))!,hell=parseRunRecord(run('hell',{completedAt:2,bossDifficulty:'hell'}))!;
 assert.equal(bestRunRecord([hell,first])!.id,'hell');
 const higher=run('better',{bossDifficulty:'hell',overall:{stars:4,score:82,titleId:'campus-pro'}});for(const grade of Object.values(higher.report.chapterGrades))grade!.score=82;const better=parseRunRecord(higher)!;
 assert.equal(bestRunRecord([first,better])!.id,'better');
 const helped=parseRunRecord(run('helped',{bossDifficulty:'hell',kind:'assisted',assistedChapters:['boss'],rescueModes:{alarm:'standard',metro:'standard',runner:'standard',classroom:'standard',boss:'assisted'}}))!;
 assert.equal(helped.eligible,false);assert.equal(bestRunRecord([first,helped])!.id,'first');
});

test('history and archived cards show a small localized boss mode without adding replay actions',()=>{
 const record=parseRunRecord(run('hell',{bossDifficulty:'hell'}))!;
 for(const lang of ['zh','en'] as const){
  const loc=new Localizer(lang),label=lang==='zh'?'Boss：地狱模式 · 45秒':'Boss: Hell · 45s';
  const history=runRecordsHTML({student:'M01',records:[record],legacy:null,loc,art,name:id=>id,starHTML:stars,persistent:true});
  assert.ok(history.includes(label));
  const before=JSON.stringify(record),card=archivedRunCardHTML({record,loc,url:key=>'/art/'+key+'.png',art,name:id=>id,starHTML:stars,persistent:true});
  assert.ok(card.includes(`<small data-boss-difficulty="hell">${label}</small>`));
  assert.equal((card.match(/data-act=/g)||[]).length,2);assert.equal(JSON.stringify(record),before);
 }
});

test('current final cards show mode only when explicitly supplied in the report',()=>{
 const record=parseRunRecord(run())!,loc=new Localizer('en'),options={report:record.report,loc,theme:record.theme,skinUrl:'/skin.png',heroHtml:'',name:'Matthew',routeName:'HKU',kind:record.kind,rescueModes:record.rescueModes,overall:record.overall,starHTML:stars,buttonsHtml:'',persistent:true};
 assert.doesNotMatch(renderFinalReport(options),/fr-boss-mode71|Boss: Hell|Boss: Standard/);
 assert.match(renderFinalReport({...options,report:{...record.report,bossDifficulty:'hell',bossTargetSeconds:45}}),/<small class="fr-boss-mode71" data-boss-difficulty="hell">Boss: Hell · 45s<\/small>/);
 assert.match(renderFinalReport({...options,report:{...record.report,bossDifficulty:'standard',bossTargetSeconds:35}}),/Boss: Standard · 35s/);
});
