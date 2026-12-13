import test from 'node:test';
import assert from 'node:assert/strict';
import {ChoiceResultNotice,CHOICE_RESULT_SECONDS} from '../src/classroom-feedback-v53.ts';
test('chosen result stays readable for three active seconds and freezes during pause',()=>{
 const n=new ChoiceResultNotice(),line={en:'That drew attention: +50 suspicion.',zh:'引来了注意：怀疑 +50。'};n.show(line,false);line.en='changed elsewhere';
 n.tick(1);assert.equal(n.active,true);assert.equal(n.line?.en,'That drew attention: +50 suspicion.');n.tick(30,true);assert.equal(n.remaining,2);
 n.tick(1.99);assert.equal(n.active,true);n.tick(.02);assert.equal(n.active,false);assert.equal(n.line,null);assert.equal(CHOICE_RESULT_SECONDS,3);
});
test('new choices replace stale results and phase changes clear the presentation clock',()=>{
 const n=new ChoiceResultNotice();n.show({en:'First',zh:'第一条'},false);n.tick(2.5);n.show({en:'Second',zh:'第二条'},true);assert.equal(n.remaining,3);assert.equal(n.correct,true);assert.equal(n.line?.en,'Second');
 for(const invalid of [NaN,Infinity,-1,0])n.tick(invalid);assert.equal(n.remaining,3);n.clear();assert.equal(n.active,false);
});
