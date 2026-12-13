import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {eventBannerHTML,incidentHTML} from '../src/runner-view.ts';
import {RunnerV2,TIMING_WINDOW,RUNNER_CONFIG} from '../src/game/runner-v2.ts';
function timingEncounter(){const model=new RunnerV2(7025);model.obstacles=[];model.distance=2449;model.tick(1/680);model.encounter!.game='timing';model.tick(.65+RUNNER_CONFIG.eventStoryTime+RUNNER_CONFIG.eventInstructionTime);return model.encounter!}

test('an incident arrives as a persistent warning plate and hands its outcome to the dialogue renderer',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),e=timingEncounter();
  assert.match(eventBannerHTML(loc,true),/crisis-banner is-arriving/);
  e.stage='input';assert.doesNotMatch(incidentHTML(e,loc,()=>''),/is-arriving/);
  e.stage='outcome';const html=incidentHTML(e,loc,()=>''),plate=eventBannerHTML(loc);
  assert.equal(html,plate);assert.match(html,/crisis-emblem/);assert.doesNotMatch(html,/event-outcome|event-outcome-note|<section/);
 }
});

test('the displayed yellow target is the same narrow window accepted by the actual timing game',()=>{
 const e=timingEncounter();e.stage='input';
 assert.deepEqual([e.timing!.windowStart,e.timing!.windowEnd],[TIMING_WINDOW.start,TIMING_WINDOW.end]);
 const html=incidentHTML(e,new Localizer('en'),()=>''),style=html.match(/class="timing-zone" style="left:([\d.]+)%;width:([\d.]+)%"/);
 assert.ok(style);assert.equal(Number(style[1])/100,TIMING_WINDOW.start);assert.ok(Math.abs(Number(style[2])/100-(TIMING_WINDOW.end-TIMING_WINDOW.start))<1e-12);
 assert.ok(Number(style[2])<15);
});
