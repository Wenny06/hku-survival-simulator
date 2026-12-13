import test from 'node:test';
import assert from 'node:assert/strict';
import {QUIZZES} from '../src/game/classroom.ts';
import {ClassroomV2} from '../src/game/classroom-v2.ts';
import {CALLOUT_LINES} from '../src/game/story.ts';

const originalIds=['four-ps','crm','segmentation','target-market','research','price','word-of-mouth','complaint'];
const addedIds=['positioning','value-proposition','place-distribution','promotion-purpose','primary-data','brand-awareness','customer-retention','conversion-rate','market-share','service-intangibility'];
const called=(seed:number)=>{const c=new ClassroomV2(seed);c.suspicion=100;c.tick(.001);assert.equal(c.mode,'quiz');return c};

test('the bank retains all eight questions and adds exactly ten distinct basic marketing topics',()=>{
 assert.equal(QUIZZES.length,originalIds.length+10);
 assert.deepEqual(QUIZZES.slice(0,originalIds.length).map(q=>q.id),originalIds);
 assert.deepEqual(QUIZZES.slice(originalIds.length).map(q=>q.id),addedIds);
 assert.equal(new Set(QUIZZES.map(q=>q.id)).size,QUIZZES.length);
 assert.equal(new Set(QUIZZES.map(q=>q.question.en)).size,QUIZZES.length);
 assert.equal(new Set(QUIZZES.map(q=>q.question.zh)).size,QUIZZES.length);
 for(const q of QUIZZES){
  assert.ok(q.question.en.trim()&&q.question.zh.trim(),q.id);
  assert.equal(q.choices.length,4,q.id);assert.equal(new Set(q.choices.map(c=>c.id)).size,4,q.id);
  assert.equal(q.choices.filter(c=>c.id===q.correctId).length,1,q.id);
  for(const c of q.choices)assert.ok(c.text.en.trim()&&c.text.zh.trim(),q.id+'/'+c.id);
 }
});

test('ordinary random rescue draws reach old and new questions and keep answer order shuffled',()=>{
 const drawn=new Set<string>(),correctPositions=new Set<number>(),orders=new Map<string,Set<string>>();
 const bankSnapshot=JSON.stringify(QUIZZES);
 for(let seed=1;seed<=600;seed++){
  const c=called(seed),q=c.quiz!,original=QUIZZES.find(item=>item.id===q.id)!;
  drawn.add(q.id);correctPositions.add(q.choices.findIndex(choice=>choice.id===q.correctId));
  if(!orders.has(q.id))orders.set(q.id,new Set());orders.get(q.id)!.add(q.choices.map(choice=>choice.id).join(','));
  assert.equal(q.correctId,original.correctId);assert.equal(c.rescuesUsed,1);assert.equal(c.quizRemaining,8);
  assert.deepEqual(new Set(q.choices.map(choice=>choice.id)),new Set(original.choices.map(choice=>choice.id)));
 }
 assert.deepEqual(drawn,new Set([...originalIds,...addedIds]));assert.equal(correctPositions.size,4);
 for(const id of addedIds)assert.ok(orders.get(id)!.size>1,id+' still randomises its answer order');
 assert.equal(JSON.stringify(QUIZZES),bankSnapshot,'drawing and shuffling never mutate the shared bank');
});

test('the richer bank still permits only three eight-second marketing rescues',()=>{
 const c=called(77);
 for(let n=1;n<=3;n++){
  assert.equal(c.mode,'quiz');assert.equal(c.rescuesUsed,n);assert.equal(c.quizRemaining,8);
  assert.ok(c.answer(c.quiz!.correctId));c.tick(2);assert.equal(c.mode,'playing');
  c.suspicion=100;c.tick(.001);
 }
 assert.equal(c.mode,'lost');assert.equal(c.timesPicked,4);assert.equal(c.rescuesUsed,3);
});

test('professor callouts retain the original lines and add short bilingual dry humour',()=>{
 assert.equal(CALLOUT_LINES.length,24);assert.equal(CALLOUT_LINES[0].en,'Third row. Lend us your wisdom?');
 assert.equal(new Set(CALLOUT_LINES.map(line=>line.en)).size,CALLOUT_LINES.length);
 assert.equal(new Set(CALLOUT_LINES.map(line=>line.zh)).size,CALLOUT_LINES.length);
 for(const line of CALLOUT_LINES){assert.ok(line.en.trim()&&line.zh.trim());assert.ok(line.en.length<=85);assert.ok(line.zh.length<=42)}
 assert.ok(CALLOUT_LINES.some(line=>/target segment/.test(line.en)));
 assert.ok(CALLOUT_LINES.some(line=>/convert/.test(line.en)));
});
