import {BOSS_SECONDS} from '../src/game/boss.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {renderFinalReport,type FinalReportOptions} from '../src/final-report.ts';
import {CHAPTERS} from '../src/game/device-progress.ts';
import {gradeChapter,gradeRun} from '../src/game/chapter-grades.ts';

const grades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,gradeChapter(chapter,{remaining:27,energy:100,stamina:75,correctChoices:5,questions:5,survivalSeconds:BOSS_SECONDS})]));
const report={chapterGrades:grades,earnedTitles:['first-day','retry-five','work-fifty','both-campuses'] as const,coinsEarned:283,totalTime:299,deaths:3,trainRemaining:5,checkinRemaining:26,energy:32,satiety:48,timesPicked:1,helpGiven:2};
const starHTML=(n:number)=>`<span class="fraction-stars" aria-label="${n} out of 5">${n}/5</span>`;
const options=(lang:'en'|'zh',theme:string):FinalReportOptions=>({report:{...report,earnedTitles:[...report.earnedTitles]},loc:new Localizer(lang),theme,skinUrl:'/assets/v50/scenes-cards/'+theme+'.webp',heroHtml:'<img src="/portrait.png" alt="student">',name:'Luna',routeName:lang==='en'?'Admiralty Centre':'海富中心',kind:'standard',rescueModes:Object.fromEntries(CHAPTERS.map(c=>[c,'standard'])),overall:gradeRun(grades,3),starHTML,buttonsHtml:'<button data-act="album">Album</button><button data-act="again">Again</button><button data-act="menu">Menu</button>',persistent:true});

test('each physical report is one complete sheet in both languages with five graded chapters, nine metrics, all titles and usable footer controls',()=>{
 for(const lang of ['en','zh'] as const)for(const theme of ['report-journal','report-ticket','report-student']){
  const html=renderFinalReport(options(lang,theme));
  assert.match(html,/data-report-layout="single-sheet"/);
  assert.equal((html.match(/class="fr-chapter"/g)||[]).length,5);
  assert.equal((html.match(/class="fr-metric"/g)||[]).length,9);
  for(const chapter of CHAPTERS)assert.match(html,new RegExp(`data-chapter="${chapter}"`));
  for(const value of ['283','04:59','00:05','00:26','32%','48%'])assert.ok(html.includes(value),`${lang}/${theme}: ${value}`);
  assert.equal((html.match(/class="fr-basis /g)||[]).length,5);
  for(const grade of Object.values(grades))for(const part of grade.parts)assert.ok(html.includes(`${Number(part.points.toFixed(1))}/${part.max}`));
  assert.equal((html.match(/data-act="(?:album|again|menu)"/g)||[]).length,3);
  assert.equal((html.match(/<span><i aria-hidden="true">✧<\/i>/g)||[]).length,report.earnedTitles.length);
  assert.doesNotMatch(html,/<details|<summary|report-scroll|data-preserve-scroll/);
  assert.ok(html.includes(lang==='en'?'Admiralty Centre':'海富中心'));
 }
 const css=readFileSync('src/final-report.css','utf8');
 assert.doesNotMatch(css,/overflow(?:-y)?\s*:\s*(?:auto|scroll)/);
});

test('single-sheet report keeps assisted/story distinctions and never fabricates a challenge grade for a skipped chapter',()=>{
 const o=options('en','report-ticket');o.kind='story';o.rescueModes={alarm:'standard',metro:'assisted',runner:'story',classroom:'standard',boss:'standard'};
 const html=renderFinalReport(o),runner=html.match(/<article class="fr-chapter" data-chapter="runner">([\s\S]*?)<\/article>/)?.[1]||'';
 assert.ok(runner);assert.doesNotMatch(runner,/89\/100|class="fraction-stars"|<dt>/);assert.match(runner,/class="fr-unrated"/);
 assert.equal((html.match(/class="fr-metric"/g)||[]).length,9);
 assert.ok(html.includes('Campus Story Collector'));
});

test('report text is escaped and repeated title awards cannot duplicate a badge',()=>{
 const o=options('zh','unknown-theme');o.name='<script>bad</script>';o.routeName='A & B';o.report.earnedTitles.push('first-day');
 const html=renderFinalReport(o);assert.ok(html.includes('&lt;script&gt;bad&lt;/script&gt;'));assert.ok(html.includes('A &amp; B'));assert.doesNotMatch(html,/<script>/);
 assert.match(html,/fr-report-journal/);assert.equal((html.match(/<span><i aria-hidden="true">✧<\/i>/g)||[]).length,4);
});

import {JournalLoading,loadingSceneHTML,bookVisualHTML} from '../src/loading-journal.ts';
import {CampusShopState,campusShopHTML} from '../src/campus-shop.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {CampusStyles} from '../src/game/cosmetics.ts';
import {FixedRoster} from '../src/game/fixed-cast.ts';
import type {ProgressStorage} from '../src/game/device-progress.ts';

class Storage implements ProgressStorage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
const resource=(key:string)=>'/runtime/'+key+'.webp';
const art=(key:string,cls='',alt='')=>`<img src="${resource(key)}" class="${cls}" alt="${alt}">`;

test('both language loaders retain one live progress surface and keep all text outside two illustrated paper leaves',()=>{
 for(const lang of ['en','zh'] as const)for(const scene of ['day','rain','sunset']){
  const html=loadingSceneHTML({loc:new Localizer(lang),bg:resource('v51-loading-'+scene),scene,muted:false},95,true);
  assert.equal((html.match(/id="loadPercent"/g)||[]).length,1);assert.equal((html.match(/id="loadBar"/g)||[]).length,1);assert.equal((html.match(/id="journalLoadStage"/g)||[]).length,1);
  assert.match(html,/aria-valuenow="95"/);assert.match(html,/width:95%/);assert.match(html,/95%/);
  assert.equal((html.match(/class="book-turning-leaf"/g)||[]).length,2);
  assert.equal((html.match(/class="book-leaf-front"/g)||[]).length,2);
  assert.equal((html.match(/class="book-leaf-back"/g)||[]).length,2);
  assert.equal((html.match(/class="book-campus-map"/g)||[]).length,3);
  assert.equal((html.match(/class="book-leaf-calendar"/g)||[]).length,3);
  assert.doesNotMatch(html,/class="book-front-cover"/);
  assert.doesNotMatch(bookVisualHTML(scene),/<(?:h1|h2|p|button)(?:\s|>)|loadPercent|journalLoadStage/);
  assert.doesNotMatch(html,/journal-packing-person|pack-frame|Matthew|Chloe|Ethan|Iris/);
  assert.match(html,new RegExp(`book-loader-${scene}`));assert.ok(html.includes(resource('v51-loading-'+scene)));
  assert.equal((html.match(/book-title-zh/g)||[]).length,lang==='zh'?1:0);
  if(scene==='rain')assert.equal((html.match(/class="book-rain-streak"/g)||[]).length,36);
 }
 assert.match(bookVisualHTML('invalid'),/book-visual-day/);
 const css=readFileSync('src/loading-book.css','utf8');assert.match(css,/transform-style:preserve-3d/);assert.match(css,/@keyframes book-page-turn/);
});

test('loader uses actual monotonic progress, preserves it through a language change, starts music once and removes listeners on completion',()=>{
 const listeners=new Map<string,Function>(),keys=new Map<string,Function>(),nodes=new Map<string,any>();
 const node=(key:string)=>{if(!nodes.has(key))nodes.set(key,{style:{},textContent:'',attributes:new Map(),classList:{add(){},remove(){}},setAttribute(k:string,v:string){this.attributes.set(k,v)}});return nodes.get(key)};
 const root={innerHTML:'',addEventListener(k:string,f:Function){listeners.set(k,f)},removeEventListener(k:string,f:Function){if(listeners.get(k)===f)listeners.delete(k)},querySelector(k:string){return node(k)}};
 const original=globalThis.window;(globalThis as any).window={addEventListener(k:string,f:Function){keys.set(k,f)},removeEventListener(k:string,f:Function){if(keys.get(k)===f)keys.delete(k)}};
 const loc=new Localizer('en');let music=0;
 try{
  const loader=new JournalLoading(root as any,{loc,bg:resource('v51-loading-day'),scene:'day',studentName:'SHOULD NEVER RENDER',frames:['forbidden.png'],muted:false,onLanguage(){loc.setLanguage(loc.lang==='en'?'zh':'en')},onSound(){},onBegin(){music++},onPage(){}});
  loader.setProgress(.95);loader.setProgress(.3);loader.setProgress(NaN);
  assert.equal(node('#loadPercent').textContent,'95%');assert.equal(node('#loadBar').style.width,'95%');assert.equal(node('[role="progressbar"]').attributes.get('aria-valuenow'),'95');
  listeners.get('click')!({target:{closest:()=>({dataset:{loadAction:'language'}})}});
  assert.match(root.innerHTML,/lang="zh-CN"/);assert.match(root.innerHTML,/95%/);assert.doesNotMatch(root.innerHTML,/SHOULD NEVER RENDER|forbidden\.png/);
  loader.begin();loader.begin();assert.equal(music,1);
  loader.setProgress(1.2);assert.equal(node('#loadPercent').textContent,'100%');
  loader.destroy();assert.equal(listeners.size,0);assert.equal(keys.size,0);
 }finally{(globalThis as any).window=original}
});

test('shop previews match actual rain/library and physical report resources, remove run controls, and never spend coins for rendering or effects',()=>{
 const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:2000,owned:['cast-U01','skill-laser'],avatars:[],claims:['preserved'],chapterClaims:[],clearCredits:{}}));
 const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet),styles=new CampusStyles(storage,wallet),before=storage.getItem(WORKSHOP_KEY),state=new CampusShopState();
 for(const lang of ['en','zh'] as const){const loc=new Localizer(lang);
  state.tab='students';let html=campusShopHTML(state,wallet,roster,styles,loc,art,resource,'M01');
  assert.equal((html.match(/data-act="shop-view:/g)||[]).length,14);assert.doesNotMatch(html,/shop-pose:|shop-pose-controls/);
  state.tab='loading';state.previewStyle='loading-rain';html=campusShopHTML(state,wallet,roster,styles,loc,art,resource,'M01');
  assert.match(html,/data-preview="loading-rain"/);assert.match(html,/shop-rainlayer/);assert.doesNotMatch(html,/class="weather-rain"|v50-icon-loading/);
  for(const scene of ['day','rain','sunset'])assert.ok(html.includes(resource('v51-loading-'+scene)));
  assert.match(html,/book-visual-rain/);assert.match(html,/book-visual-sunset/);
  state.tab='report';state.previewStyle='report-student';html=campusShopHTML(state,wallet,roster,styles,loc,art,resource,'M01');
  assert.match(html,/data-preview="report-student"/);for(const kind of ['journal','ticket','student'])assert.ok(html.includes(resource('v50-report-'+kind)));
  assert.match(html,/shop-card-portrait/);assert.doesNotMatch(html,/v50-icon-report/);
 }
 state.trySkill('laser');state.tick(2);assert.equal(state.previewRemaining,3);assert.equal(wallet.coins,2000);assert.equal(storage.getItem(WORKSHOP_KEY),before);
 const css=readFileSync('src/campus-shop-v51.css','utf8');assert.match(css,/contain:layout paint/);assert.match(css,/\.shop-v51 \.shop-stage\{[^}]*overflow:hidden/);
});
