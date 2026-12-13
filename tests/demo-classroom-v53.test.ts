import test from 'node:test';
import assert from 'node:assert/strict';
import {CLASSROOM_DEMO_CLIPS,CLASSROOM_DEMO_SECONDS,ClassroomDemoPlayback,classroomDemoCue,type ClassroomDemoClip} from '../src/demo-classroom.ts';
import {ACTIONS_V2,DECISION_SECONDS,MAX_RESCUES,FOOD_SECONDS} from '../src/game/classroom-v2.ts';
const clip=(kind:ClassroomDemoClip)=>CLASSROOM_DEMO_CLIPS.find(c=>c.id===kind)!;
const example=(kind:ClassroomDemoClip,local:number)=>{const d=new ClassroomDemoPlayback();d.advanceTo(clip(kind).start+local);return d};
const seek=(d:ClassroomDemoPlayback,kind:ClassroomDemoClip,local:number)=>d.advanceTo(clip(kind).start+local);
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-5,`${a} differs from ${b}`);

test('the ordered lesson teaches recovery and both catches before matching, mistakes, quizzes and dismissal',()=>{
 assert.deepEqual(CLASSROOM_DEMO_CLIPS.map(c=>c.id),['opening','eat','caught-sleep','caught-eat','match','wrong-small','full','wrong-answer','rescue-limit','dismissal']);
 for(let i=1;i<CLASSROOM_DEMO_CLIPS.length;i++)assert.equal(CLASSROOM_DEMO_CLIPS[i].start,CLASSROOM_DEMO_CLIPS[i-1].start+CLASSROOM_DEMO_CLIPS[i-1].duration);
 assert.equal(CLASSROOM_DEMO_SECONDS,60);assert.equal(CLASSROOM_DEMO_SECONDS,CLASSROOM_DEMO_CLIPS.at(-1)!.start+CLASSROOM_DEMO_CLIPS.at(-1)!.duration);
});

test('the Z example first loses energy naturally, then naps and explicitly wakes within the real turn warning',()=>{
 const d=example('opening',0),c=d.model,initial=c.energy,stamina=c.stamina;
 assert.equal(c.professor,'teaching');assert.ok(initial<100&&stamina<100);
 seek(d,'opening',1);assert.ok(c.energy<initial&&c.stamina<stamina);
 seek(d,'opening',2.2);assert.equal(c.activeAction,'sleep');assert.deepEqual(d.pressedKeys,['KeyZ']);const before=c.energy;
 seek(d,'opening',3.2);assert.ok(c.energy>before);assert.equal(c.professor,'teaching');
 seek(d,'opening',6.6);assert.equal(c.professor,'looking');assert.equal(c.activeAction,'sleep');assert.ok(c.warningRemaining>0&&c.warningRemaining<c.lookingSeconds);assert.match(classroomDemoCue(d).zh,/再按 Z 醒来/);
 seek(d,'opening',7.05);assert.equal(c.professor,'looking');assert.equal(c.activeAction,null);assert.deepEqual(d.pressedKeys,['KeyZ']);assert.equal(c.stats.closeCalls,1);assert.equal(c.mode,'playing');
});

test('the E example completes a real meal, then puts a later unfinished bite away during the warning',()=>{
 const d=example('eat',1.9),c=d.model,before=c.stamina;
 seek(d,'eat',2.2);assert.equal(c.activeAction,'eat');assert.deepEqual(d.pressedKeys,['KeyE']);
 seek(d,'eat',3.6);assert.equal(c.foodsEaten,1);assert.ok(c.stamina>before);assert.equal(c.activeAction,null);
 seek(d,'eat',6.6);assert.equal(c.professor,'looking');assert.equal(c.activeAction,'eat');assert.ok(c.foodProgress>0&&c.foodProgress<FOOD_SECONDS);assert.match(classroomDemoCue(d).zh,/再按 E 放下/);
 seek(d,'eat',7.05);assert.equal(c.professor,'looking');assert.equal(c.activeAction,null);assert.deepEqual(d.pressedKeys,['KeyE']);assert.equal(c.foodsEaten,1);assert.equal(c.mode,'playing');
});

test('both wrong recovery examples really fail when the turn warning expires, without a quiz save',()=>{
 for(const kind of ['caught-sleep','caught-eat'] as const){const d=example(kind,2.2),c=d.model;assert.equal(c.professor,'looking');assert.equal(c.activeAction,kind==='caught-sleep'?'sleep':'eat');assert.equal(c.mode,'playing');
  seek(d,kind,3.2);assert.equal(c.mode,'lost');assert.equal(c.stats.lossReason,kind);assert.equal(c.rescuesUsed,0);assert.equal(c.quiz,null);assert.match(classroomDemoCue(d).zh,/失败/);
 }
});

test('three distinct neighbours expose a real3second choice and matching one lowers suspicion',()=>{
 const d=example('match',.1),c=d.model,before=c.suspicion;
 assert.equal(c.professor,'question');assert.equal(DECISION_SECONDS,3);assert.ok(c.decision!.remaining>2.8&&c.decision!.remaining<3);assert.equal(new Set(c.decision!.npcActions).size,3);for(const action of c.decision!.npcActions)assert.ok(c.decision!.options.find(o=>o.action===action)?.reduction);
 seek(d,'match',1.8);assert.equal(c.stats.correctChoices,1);assert.equal(c.stats.wrongChoices,0);assert.ok(c.suspicion<before);assert.ok(d.lastPeers.includes(c.activeAction as never));assert.deepEqual(d.pressedKeys,['Digit'+ACTIONS_V2[c.activeAction as keyof typeof ACTIONS_V2].key]);assert.equal(d.lastResult!.correct,true);
});

test('the unmatched action is absent from all three neighbours and applies the real suspicion increase',()=>{
 const d=example('wrong-small',2),c=d.model;close(c.suspicion,20+100/3);assert.equal(c.stats.wrongChoices,1);assert.ok(!d.lastPeers.includes(c.activeAction as never));assert.match(d.lastResult!.en,/\+33\.3/);assert.equal(d.resultVisible,true);
 seek(d,'wrong-small',4);assert.equal(c.feedback,null);assert.equal(d.resultVisible,true);seek(d,'wrong-small',4.8);assert.equal(d.resultVisible,false);
});

test('full suspicion opens the real quiz and a correct answer resumes class with one chance used',()=>{
 const d=example('full',2),c=d.model;assert.equal(c.suspicion,100);assert.equal(c.mode,'quiz');assert.equal(c.rescuesUsed,1);assert.ok(c.quizRemaining>7&&c.quizRemaining<8);
 seek(d,'full',5);assert.equal(c.mode,'playing');assert.equal(c.professor,'teaching');assert.equal(c.rescuesSucceeded,1);assert.equal(c.rescuesRemaining,2);assert.equal(c.suspicion,25);
});

test('a wrong quiz answer fails despite time and unused chances remaining',()=>{
 const d=example('wrong-answer',1),c=d.model;assert.equal(c.mode,'quiz');close(c.quizRemaining,7);seek(d,'wrong-answer',2.2);assert.equal(c.mode,'lost');assert.equal(c.stats.lossReason,'wrong-answer');assert.equal(c.rescuesRemaining,2);assert.ok(c.quizRemaining>5);
});

test('the three-chance limit is earned through real answers and a fourth call fails',()=>{
 assert.equal(MAX_RESCUES,3);const d=example('rescue-limit',1),c=d.model;assert.equal(c.rescuesUsed,3);assert.equal(c.rescuesSucceeded,3);assert.equal(c.timesPicked,3);assert.equal(c.mode,'playing');
 seek(d,'rescue-limit',3.2);assert.equal(c.mode,'lost');assert.equal(c.timesPicked,4);assert.equal(c.stats.lossReason,'called-again');
});

test('the final example reaches an actual60second victory and keeps the dismissal readable',()=>{
 const d=example('dismissal',0),c=d.model;close(c.elapsed,57);assert.equal(c.mode,'playing');assert.equal(c.stats.correctChoices,5);assert.equal(c.rescuesUsed,0);assert.ok(c.energy>70&&c.stamina>80);
 seek(d,'dismissal',3.2);assert.equal(c.elapsed,60);assert.equal(c.mode,'won');assert.equal(c.remaining,0);assert.equal(classroomDemoCue(d).complete,true);seek(d,'dismissal',5.9);assert.equal(c.mode,'won');
});

test('seeking and replay stay deterministic, captions are short and sleep/eat stay silent',()=>{
 const d=example('wrong-small',3),first=d.model.suspicion;seek(d,'full',3);assert.equal(d.model.mode,'quiz');seek(d,'wrong-small',3);close(d.model.suspicion,first);
 for(const c of CLASSROOM_DEMO_CLIPS)for(let local=0;local<c.duration;local+=.25){const room=example(c.id,local),cue=classroomDemoCue(room);assert.ok(cue.zh.length<=30,c.id+': '+cue.zh);assert.ok(cue.en.length<=80,c.id+': '+cue.en);assert.doesNotMatch(cue.zh,/50|40|30|20|10|8秒/);assert.ok(room.drainSounds().every(key=>!key.includes('snore')&&!key.includes('eat')))}
});
