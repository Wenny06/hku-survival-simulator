import test from 'node:test';
import assert from 'node:assert/strict';
import {STUDENT_THOUGHTS,PERSONALITY_STUDENT_IDS,studentThoughtPool} from '../src/game/student-thoughts-v62.ts';
import {ThoughtBubble,THOUGHTS,type ThoughtContext} from '../src/game/thoughts.ts';
import {PENALTY_THOUGHTS,PenaltyThoughts,PENALTY_THOUGHT_COOLDOWN} from '../src/game/penalty-thoughts-v55.ts';
import {placeThought,thoughtBubbleSize} from '../src/thought-anchor-v61.ts';

const IDS=['M01','F01','M02','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'] as const;
const CONTEXT_COUNTS:Record<ThoughtContext,number>={alarm:2,metro:2,'metro-bump':1,runner:2,'runner-bump':1,door:2,classroom:4,hungry:3,tired:3,boss:4};

test('all14 identities each have exactly40 bilingual lines across scene thoughts and mistakes, with no shared copy',()=>{
 assert.deepEqual([...PERSONALITY_STUDENT_IDS].sort(),[...IDS].sort());
 const all=[];
 for(const id of IDS){
  const ordinary=STUDENT_THOUGHTS[id],penalty=PENALTY_THOUGHTS[id];
  assert.equal(ordinary.length,24,id);assert.equal(penalty.stair.length,8,id);assert.equal(penalty.incident.length,8,id);
  const library=[...ordinary,...penalty.stair,...penalty.incident];assert.equal(library.length,40,id);
  for(const context of Object.keys(CONTEXT_COUNTS) as ThoughtContext[])assert.equal(studentThoughtPool(id,context).length,CONTEXT_COUNTS[context],id+':'+context);
  for(const line of library){assert.ok(line.en.length>5&&line.en.length<=78,id+':'+line.en);assert.ok(line.zh.length>3&&line.zh.length<=35);assert.doesNotMatch(line.zh,/死线/)}
  all.push(...library);
 }
 assert.equal(all.length,560);assert.equal(new Set(all.map(line=>line.en)).size,560);assert.equal(new Set(all.map(line=>line.zh)).size,560);
});

test('live student IDs select their own contextual voice and retain separate cycles across character changes',()=>{
 for(const id of IDS)for(const context of Object.keys(CONTEXT_COUNTS) as ThoughtContext[]){
  const bubble=new ThoughtBubble(),pool=studentThoughtPool(id,context);
  for(let i=0;i<pool.length+1;i++){
   assert.equal(bubble.show(context,id),true);assert.equal(bubble.line,pool[i%pool.length]);assert.equal(bubble.remaining,3.2);
   assert.equal(bubble.show(context,'M01'),false);bubble.clear();
  }
 }
 const shared=new ThoughtBubble();shared.show('alarm','M01');shared.clear();shared.show('alarm','U05');assert.equal(shared.line,studentThoughtPool('U05','alarm')[0]);
 shared.clear();shared.show('alarm','M01');assert.equal(shared.line,studentThoughtPool('M01','alarm')[1]);
 assert.notDeepEqual(studentThoughtPool('U05','classroom'),studentThoughtPool('M01','classroom'));
 assert.notDeepEqual(studentThoughtPool('U10','classroom'),studentThoughtPool('F01','classroom'));
});

test('every authored teasing line is reachable through real repeated mistakes without changing cooldown or threshold',()=>{
 for(const id of IDS)for(const scope of ['stair','incident'] as const){
  const remarks=new PenaltyThoughts(),pool=PENALTY_THOUGHTS[id][scope],events=[scope==='stair'?'penalty:queued':'encounter:wrong'];
  for(let i=0;i<pool.length+1;i++){
   remarks.note(id,scope,'same-challenge',events);assert.equal(remarks.take(),null);
   remarks.note(id,scope,'same-challenge',events);const line=remarks.take();assert.equal(line?.line,pool[i%pool.length]);assert.equal(line?.mistakes,(i+1)*2);
   remarks.tick(PENALTY_THOUGHT_COOLDOWN);
  }
 }
});

test('new bilingual thoughts fit the near-head contract while a complete sentence remains typewriter-readable',()=>{
 for(const id of IDS)for(const line of STUDENT_THOUGHTS[id])for(const text of [line.en,line.zh]){
  const hero={x:480,y:400,width:120,height:230},layout=placeThought({heroRect:hero,bubbleSize:thoughtBubbleSize(text)});
  assert.ok(layout,id+':'+text);assert.ok(layout.headDistance<=30);
  assert.ok(layout.y+layout.height<hero.y||layout.x+layout.width<hero.x||layout.x>hero.x+hero.width);
  assert.ok(text.length/36<3.2,'full typewriter sentence fits unchanged lifetime');
 }
});

test('legacy callers and unknown retired identities retain their explicit generic fallback',()=>{
 const legacy=new ThoughtBubble();legacy.show('alarm');assert.equal(legacy.line,THOUGHTS.alarm[0]);
 const retired=new ThoughtBubble();retired.show('metro','diy-retired-student');assert.equal(retired.line,THOUGHTS.metro[0]);
 assert.deepEqual(studentThoughtPool('diy-retired-student','boss'),[]);
});
