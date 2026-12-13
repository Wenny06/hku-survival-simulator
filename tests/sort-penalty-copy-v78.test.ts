import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import '../src/copy-v53-mouse.ts';
import {sortHTML} from '../src/runner-view.ts';
import {sortCheckFeedbackHTML} from '../src/incident-games-v76.ts';
import {LESSONS} from '../src/game/tutorial.ts';
import type {ItemOrder} from '../src/game/runner-v2.ts';

test('sorting copy penalizes checks with no newly correct positions in both languages',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),q:ItemOrder={answer:['student-card','travel-card','umbrella','laptop','noodles'],order:['travel-card','umbrella','laptop','noodles','student-card'],locked:[false,false,false,false,false],selected:null,checks:0,targetProgress:0,lastCheck:'none',checkFeedback:0};
  assert.equal(sortCheckFeedbackHTML(q,loc),'','an unsubmitted board has no red penalty result');
  q.checkFeedback=2.5;const zero=sortCheckFeedbackHTML(q,loc);assert.match(zero,/sort-feedback76 is-wrong/);assert.ok(zero.includes(language==='zh'?'没有任何位置正确，门禁罚时+1秒。':'No positions are correct. Door penalty +1 second.'));
  const html=sortHTML(q,loc,()=>''),lesson=LESSONS.runner.find(entry=>entry.kind==='sort')!;
  assert.match(html,language==='zh'?/没有新增正确位置，门禁罚时\+1秒；已锁定的位置不算新增/:/adds \+1s if no new correct places are found; previously locked places do not count as new/);
  assert.match(lesson.body[language],language==='zh'?/每次检查后没有新增正确位置.*罚时\+1秒.*已锁定的位置不算新增/:/if no new correct places are found; previously locked places do not count as new/);
  q.lastCheck='no-new';q.locked[0]=true;const noNew=sortCheckFeedbackHTML(q,loc);assert.ok(noNew.includes(loc.t('sort76.noNew')));assert.match(noNew,/sort-feedback76 is-wrong/);assert.match(noNew,language==='zh'?/门禁罚时\+1秒/:/Door penalty \+1 second/);
  q.lastCheck='some';const some=sortCheckFeedbackHTML(q,loc);assert.ok(some.includes(loc.t('sort76.some')));assert.doesNotMatch(some,/\+1|罚时|penalty/);
 }
});
