import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {newIncidentHTML,newIncidentRenderKey,sortCheckFeedbackHTML} from '../src/incident-games-v76.ts';
import {incidentHTML,sortHTML} from '../src/runner-view.ts';
import {createDemoEncounter,EncounterDemoPlayback,DEMO_EVENT_ORDER,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';
import type {ItemOrder} from '../src/game/runner-v2.ts';
const art=(key:string,cls='',alt='')=>`<img src="/${key}.png" class="${cls}" alt="${alt}">`;

test('ten face-down cards expose only card numbers, and only public face-up cards request artwork',()=>{
 for(const language of ['en','zh'] as const){
  const r=createDemoEncounter('pairs'),e=r.encounter!,q=e.pairs!,loc=new Localizer(language);let calls:string[]=[];
  const image=(key:string,cls='',alt='')=>{calls.push(key);return art(key,cls,alt)};
  const initial=newIncidentHTML(e,loc,image,5)!;
  assert.equal((initial.match(/data-act="pairs:/g)||[]).length,10);assert.equal(calls.length,0);assert.doesNotMatch(initial,/<img|src=|Student card|学生卡|Noodles|杯面/);assert.match(initial,/keyboard-focus/);
  const labels=[...initial.matchAll(/aria-label="([^"]+)"/g)].map(match=>match[1]);assert.equal(labels.length,10);for(let i=0;i<10;i++)assert.equal(labels[i],loc.t('incident76.card',{n:i+1}));
  r.selectPair(0);calls=[];let html=newIncidentHTML(e,loc,image)!;assert.equal(calls.length,1);assert.equal((html.match(/<img/g)||[]).length,1);assert.equal(q.faces.filter(face=>face!==null).length,1);
  r.selectPair(1);calls=[];html=newIncidentHTML(e,loc,image)!;assert.equal(calls.length,2);assert.equal((html.match(/<img/g)||[]).length,2);
  if(q.mismatchRemaining>0){assert.equal(r.selectPair(2),false);r.tick(.81);calls=[];html=newIncidentHTML(e,loc,image)!;assert.equal(calls.length,0);assert.doesNotMatch(html,/<img/)}
 }
});

test('new render keys react to choices and focus while fractional feedback timers do not rebuild a panel',()=>{
 const pairs=createDemoEncounter('pairs'),e=pairs.encounter!,initial=newIncidentRenderKey(e,0);assert.notEqual(initial,newIncidentRenderKey(e,1));pairs.selectPair(0);assert.notEqual(initial,newIncidentRenderKey(e,0));
 e.pairs!.mismatchRemaining=.8;const showing=newIncidentRenderKey(e);e.pairs!.mismatchRemaining=.4;assert.equal(newIncidentRenderKey(e),showing);e.pairs!.mismatchRemaining=0;assert.notEqual(newIncidentRenderKey(e),showing);
 const trace=createDemoEncounter('dalgona'),before=newIncidentRenderKey(trace.encounter!);trace.encounter!.dalgona!.progress=.2;trace.encounter!.dalgona!.covered[1]=true;assert.equal(newIncidentRenderKey(trace.encounter!),before,'coverage updates retain the captured board');trace.encounter!.dalgona!.broken=true;assert.notEqual(newIncidentRenderKey(trace.encounter!),before);
 const needle=createDemoEncounter('needle'),needleBefore=newIncidentRenderKey(needle.encounter!);needle.encounter!.needle!.angle+=.1;assert.equal(newIncidentRenderKey(needle.encounter!),needleBefore);needle.encounter!.needle!.failed=true;needle.encounter!.needle!.phase='deflected';assert.notEqual(newIncidentRenderKey(needle.encounter!),needleBefore);
});

test('sorting distinguishes an unchecked board, zero correct places and no newly correct places',()=>{
 const q:ItemOrder={answer:['student-card','travel-card','umbrella','laptop','noodles'],order:['travel-card','umbrella','laptop','noodles','student-card'],locked:[false,false,false,false,false],selected:null,checks:0,targetProgress:0,lastCheck:'none',checkFeedback:0};
 const zh=new Localizer('zh');assert.equal(sortCheckFeedbackHTML(q,zh),'');q.checkFeedback=2.5;
 let html=sortHTML(q,zh,art);assert.match(html,/sort-feedback76 is-wrong/);assert.ok(html.includes('没有任何位置正确，门禁罚时+1秒。'));
 q.lastCheck='no-new';q.locked[0]=true;html=sortHTML(q,zh,art);assert.ok(html.includes('已锁定的位置仍然保留'));assert.ok(!html.includes('没有任何位置正确'));
 q.lastCheck='some';html=sortCheckFeedbackHTML(q,zh);assert.match(html,/正确位置已锁定/);assert.doesNotMatch(html,/is-wrong/);q.checkFeedback=0;assert.equal(sortCheckFeedbackHTML(q,zh),'');
});

test('each new clip finishes by ordinary inputs, preserves hidden-state privacy and restarts deterministically',()=>{
 assert.equal(DEMO_EVENT_ORDER.length,9);
 for(const game of ['pairs','dalgona','needle'] as const){
  const demo=new EncounterDemoPlayback(game),initial=demo.snapshot();assert.equal(initial.stage,'input');if(initial.pairs)assert.ok(initial.pairs.faces.every(face=>face===null));
  const length=DEMO_EVENT_DURATIONS[game];demo.advanceTo(length-.01);assert.equal(demo.encounter.stage,'outcome');assert.equal(demo.model.encounterHistory.length,0);assert.equal(demo.model.mode,'encounter');
  if(game==='pairs')assert.equal(demo.encounter.pairs!.matchedPairs,5);if(game==='dalgona')assert.ok(demo.encounter.dalgona!.progress>=.92);if(game==='needle'){assert.equal(demo.encounter.needle!.inserted,true);assert.equal(demo.encounter.needle!.insertions,3)};
  const end=demo.snapshot();demo.advanceTo(0);assert.deepEqual(demo.snapshot(),initial);demo.advanceTo(length-.01);assert.deepEqual(demo.snapshot(),end);
 }
 const source=readFileSync(new URL('../src/demo-encounter.ts',import.meta.url),'utf8');assert.doesNotMatch(source,/pairsDeck|\.pairs\s*=|\.dalgona\s*=|\.needle\s*=/);assert.match(source,/r\.selectPair\(/);assert.match(source,/r\.startDalgonaTrace\(/);assert.match(source,/r\.moveDalgonaTrace\(/);assert.match(source,/r\.fireNeedle\(/);
 const css=readFileSync(new URL('../src/incident-games-v76.css',import.meta.url),'utf8');assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);assert.match(css,/max-height:calc\(530\*var\(--u\)\)/);assert.match(css,/\.sort-feedback76\.is-wrong\{color:#b44036/);
});
