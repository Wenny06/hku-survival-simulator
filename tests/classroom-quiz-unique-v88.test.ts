import test from 'node:test';
import assert from 'node:assert/strict';
import {ClassroomV2,MAX_RESCUES} from '../src/game/classroom-v2.ts';
import {QUIZZES,type Quiz} from '../src/game/classroom.ts';

function openRescue(classroom:ClassroomV2):Quiz{
 assert.equal(classroom.mode,'playing');
 classroom.suspicion=100;
 classroom.tick(.01);
 assert.equal(classroom.mode,'quiz');
 assert.ok(classroom.quiz);
 return classroom.quiz;
}

function threeRescues(seed:number){
 const classroom=new ClassroomV2(seed),questions:Quiz[]=[];
 for(let n=0;n<MAX_RESCUES;n++){
  const quiz=openRescue(classroom);
  questions.push(structuredClone(quiz));
  assert.equal(classroom.answer(quiz.correctId),true);
  classroom.tick(2);
  assert.equal(classroom.mode,'playing');
 }
 return{classroom,questions};
}

test('seed11 no longer repeats the first marketing question on the second rescue',()=>{
 // Before the fix this path produced value-proposition twice in one attempt.
 const {questions}=threeRescues(11);
 assert.equal(questions[0].id,'value-proposition');
 assert.equal(new Set(questions.map(quiz=>quiz.id)).size,3);
});

test('all three real successful rescues use distinct questions across800 seeded attempts',()=>{
 const bankIds=new Set(QUIZZES.map(quiz=>quiz.id));
 for(let seed=0;seed<800;seed++){
  const {classroom,questions}=threeRescues(seed);
  assert.equal(new Set(questions.map(quiz=>quiz.id)).size,MAX_RESCUES,`seed ${seed}`);
  assert.ok(questions.every(quiz=>bankIds.has(quiz.id)),`seed ${seed}`);
  assert.equal(classroom.rescuesUsed,3);
  assert.equal(classroom.rescuesSucceeded,3);
 }
});

test('ticking a visible quiz and invalid or repeated inputs cannot draw another question',()=>{
 const classroom=new ClassroomV2(11),quiz=openRescue(classroom),before=structuredClone(quiz);
 classroom.tick(.5);
 classroom.tick(0);
 classroom.tick(NaN);
 assert.equal(classroom.selectAction('notes'),false);
 assert.equal(classroom.answer('not-a-choice'),false);
 assert.equal(classroom.quiz,quiz);
 assert.deepEqual(classroom.quiz,before);
 assert.equal(classroom.quizRemaining,7.5);
 assert.equal(classroom.rescuesUsed,1);
 assert.equal(classroom.answer(quiz.correctId),true);
 assert.equal(classroom.answer(quiz.correctId),false);
 classroom.tick(2);
 const next=openRescue(classroom);
 assert.notEqual(next.id,quiz.id);
 assert.equal(classroom.rescuesUsed,2);
});

test('fresh models reset question history and preserve seeded question and option determinism',()=>{
 for(const seed of [0,11,7025,0xffffffff]){
  const first=threeRescues(seed).questions;
  const fresh=threeRescues(seed).questions;
  assert.deepEqual(fresh,first,`seed ${seed}`);
  assert.equal(fresh[0].id,first[0].id);
 }
});

test('drawing and changing a live quiz never mutates the shared bilingual question bank',()=>{
 const before=structuredClone(QUIZZES);
 const classroom=new ClassroomV2(11),quiz=openRescue(classroom);
 const original=QUIZZES.find(question=>question.id===quiz.id)!;
 assert.notEqual(quiz,original);
 assert.notEqual(quiz.question,original.question);
 assert.notEqual(quiz.choices,original.choices);
 quiz.question.en='Temporary displayed question';
 quiz.question.zh='临时显示的题目';
 quiz.choices[0].text.en='Temporary displayed answer';
 quiz.choices[0].text.zh='临时显示的选项';
 assert.equal(classroom.answer(quiz.correctId),true);
 classroom.tick(2);
 openRescue(classroom);
 assert.deepEqual(QUIZZES,before);
});

test('unique questions do not add a fourth rescue or draw a new quiz after the three-save cap',()=>{
 const {classroom,questions}=threeRescues(11),lastQuiz=classroom.quiz;
 assert.equal(MAX_RESCUES,3);
 classroom.suspicion=100;
 classroom.tick(.01);
 assert.equal(classroom.mode,'lost');
 assert.equal(classroom.stats.lossReason,'called-again');
 assert.equal(classroom.timesPicked,4);
 assert.equal(classroom.rescuesUsed,3);
 assert.equal(classroom.quiz,lastQuiz);
 assert.equal(classroom.quiz!.id,questions[2].id);
 classroom.tick(1);
 assert.equal(classroom.timesPicked,4);
});
