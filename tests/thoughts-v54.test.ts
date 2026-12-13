import test from 'node:test';
import assert from 'node:assert/strict';
import {THOUGHTS,ThoughtBubble,type ThoughtContext} from '../src/game/thoughts.ts';

test('150 localized thoughts keep every context distinct and use DDL consistently',()=>{
 assert.equal(Object.keys(THOUGHTS).length,10);
 assert.equal(Object.values(THOUGHTS).flat().length,150);
 for(const [context,lines]of Object.entries(THOUGHTS)){
  assert.equal(lines.length,15,context);
  assert.equal(new Set(lines.map(v=>v.en)).size,15,context);
  assert.equal(new Set(lines.map(v=>v.zh)).size,15,context);
  for(const line of lines){assert.ok(line.en.length>5&&line.zh.length>3);assert.ok(line.en.length<=70&&line.zh.length<=35);assert.doesNotMatch(line.zh,/死线/)}
 }
 assert.match(THOUGHTS.boss[0].zh,/DDL/);
 assert.match(THOUGHTS.alarm[0].en,/retention/);
});

test('new dry-humour lines are available early without increasing bubble duration or overlap',()=>{
 for(const context of Object.keys(THOUGHTS) as ThoughtContext[]){
  const bubble=new ThoughtBubble();assert.equal(bubble.show(context),true);assert.deepEqual(bubble.line,THOUGHTS[context][0]);assert.equal(bubble.remaining,3.2);
  assert.equal(bubble.show(context),false);bubble.tick(1.2);assert.equal(bubble.remaining,2);bubble.tick(2);assert.equal(bubble.remaining,0);
  assert.equal(bubble.show(context),true);assert.deepEqual(bubble.line,THOUGHTS[context][1]);
  bubble.clear();assert.equal(bubble.remaining,0);assert.equal(bubble.elapsed,0);
 }
});
