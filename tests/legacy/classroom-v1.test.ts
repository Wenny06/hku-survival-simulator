import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, ClassroomModel, QUIZZES, RANDOM_EVENTS, applySuspicionChange } from '../src/game/classroom.ts';
import type { ActionId } from '../src/game/classroom.ts';

const near = (actual: number, expected: number, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be close to ${expected}`);

function quiet(seed = 7): ClassroomModel {
  const model = new ClassroomModel(seed);
  model.professor = 'teaching';
  model.professorRemaining = 1000;
  return model;
}

function call(model: ClassroomModel): void {
  model.suspicion = 100;
  model.tick(0.01);
  assert.equal(model.mode, 'quiz');
  assert.ok(model.quiz);
}

function firstEvent(model: ClassroomModel): string {
  for (let frame = 0; frame < 1400; frame += 1) {
    model.tick(0.01);
    const event = model.consumeEvents().find(item => item.type === 'event');
    if (event?.key) return event.key;
  }
  assert.fail('The first event did not arrive in its 10–14 second window.');
}

test('seeded simulations and shuffled answer IDs are repeatable without mutating the bank', () => {
  const bankBefore = JSON.stringify(QUIZZES);
  const a = new ClassroomModel(1234);
  const b = new ClassroomModel(1234);
  for (let index = 0; index < 6; index += 1) {
    const action = (index % 2 ? 'laptop' : 'notes') as ActionId;
    a.selectAction(action); b.selectAction(action);
    a.tick(4); b.tick(4);
  }
  near(a.suspicion, b.suspicion);
  assert.deepEqual(a.consumeEvents(), b.consumeEvents());
  call(a); call(b);
  assert.deepEqual(a.quiz, b.quiz);
  assert.equal(JSON.stringify(QUIZZES), bankBefore);
  assert.ok(QUIZZES.length >= 8);
  for (const quiz of QUIZZES) {
    assert.equal(quiz.choices.length, 4);
    assert.equal(new Set(quiz.choices.map(item => item.id)).size, 4);
    assert.equal(quiz.choices.filter(item => item.id === quiz.correctId).length, 1);
    assert.ok(quiz.question.en && quiz.question.zh);
  }
});

test('repeating either fatigue action exposes the player even after one successful rescue', () => {
  for (const action of ['notes', 'laptop'] as const) {
    const model = new ClassroomModel(7);
    model.selectAction(action);
    model.tick(60);
    assert.equal(model.mode, 'quiz', action);
    assert.ok(model.elapsed < 60);
    assert.ok(model.fatigue[action] > 4);
    model.answer(model.quiz!.correctId);
    model.selectAction(action);
    model.tick(60);
    assert.equal(model.mode, 'lost', action);
    assert.equal(model.stats.lossReason, 'called-again');
    assert.equal(model.timesPicked, 2);
  }
});

test('strategic switching can finish all 60 active seconds and receives exactly three spaced events', () => {
  const model = new ClassroomModel(7);
  const arrivals: number[] = [];
  let lastQuestions = 0;
  for (let frame = 0; frame < 600; frame += 1) {
    if (frame % 40 === 0) model.selectAction(frame % 80 === 0 ? 'notes' : 'laptop');
    model.tick(0.1);
    for (const event of model.consumeEvents()) {
      if (event.type === 'event') arrivals.push(model.elapsed);
      if (event.type === 'last-question') lastQuestions += 1;
    }
  }
  assert.equal(model.mode, 'won');
  assert.equal(model.elapsed, 60);
  assert.equal(model.timesPicked, 0);
  assert.equal(model.emergencySaveAvailable, true);
  assert.equal(arrivals.length, 3);
  for (const [index, at] of arrivals.entries()) {
    const start = [10, 26, 42][index];
    assert.ok(at >= start && at <= start + 4.1);
    if (index > 0) assert.ok(at - arrivals[index - 1] >= 8);
  }
  assert.equal(lastQuestions, 1);
});

test('cancelled textbook action grants no completion benefit or cooldown reset', () => {
  const model = quiet();
  model.suspicion = 50;
  assert.equal(model.selectAction('book'), true);
  model.tick(0.4);
  near(model.suspicion, 49.4);
  assert.equal(model.selectAction('book'), true);
  near(model.suspicion, 49.4);
  assert.equal(model.activeAction, null);
  near(model.cooldowns.book, 3.6);
  assert.equal(model.stats.actionCounts.book, 1);
  assert.equal(model.selectAction('book'), false);
  model.selectAction('notes');
  near(model.cooldowns.book, 3.6);
});

test('thinking activation cannot be claimed again by clicking to cancel or switching', () => {
  const model = quiet();
  model.suspicion = 50;
  model.selectAction('thinking');
  near(model.suspicion, 44);
  model.selectAction('thinking');
  near(model.suspicion, 44);
  assert.equal(model.selectAction('thinking'), false);
  model.selectAction('book');
  assert.equal(model.selectAction('thinking'), false);
  near(model.cooldowns.thinking, 6);
  assert.equal(model.stats.actionCounts.thinking, 1);
});

test('water blocks only professor risk, finishes once, and retains its ten-second cooldown', () => {
  const model = quiet();
  model.professor = 'looking';
  model.suspicion = 50;
  model.selectAction('water');
  model.tick(1.49);
  near(model.suspicion, 50);
  model.tick(0.01);
  near(model.suspicion, 44);
  assert.equal(model.activeAction, null);
  near(model.cooldowns.water, 8.5);
  assert.equal(model.selectAction('water'), false);
  model.tick(8.5);
  near(model.cooldowns.water, 0);
  assert.equal(model.selectAction('water'), true);
  assert.equal(model.stats.actionCounts.water, 2);
});

test('fatigue uses a rolling history and survives cancellation and reactivation', () => {
  const model = quiet();
  model.selectAction('notes');
  model.tick(4.1);
  near(model.fatigue.notes, 4.1);
  model.selectAction('notes');
  near(model.fatigue.notes, 4.1);
  model.selectAction('notes');
  model.suspicion = 50;
  model.tick(0.1);
  near(model.fatigue.notes, 4.2);
  near(model.suspicion, 50.45);
  model.selectAction('notes');
  model.tick(8);
  near(model.fatigue.notes, 0);
});

test('a large tick opens a full rescue without spending leftover time on either clock', () => {
  const model = new ClassroomModel(7);
  model.selectAction('notes');
  model.tick(50);
  assert.equal(model.mode, 'quiz');
  assert.ok(model.elapsed < 50);
  assert.equal(model.quizRemaining, 8);
  assert.equal(model.quizElapsed, 0);
  const frozenClassTime = model.elapsed;
  model.tick(50);
  assert.equal(model.mode, 'lost');
  assert.equal(model.elapsed, frozenClassTime);
  assert.equal(model.quizRemaining, 0);
  assert.equal(model.quizElapsed, 8);
  assert.equal(model.stats.lossReason, 'quiz-timeout');
  model.tick(50);
  assert.equal(model.elapsed, frozenClassTime);
  assert.equal(model.timesPicked, 1);
});

test('rescue freezes professor, event, cooldown, and history clocks; correct answer keeps history', () => {
  const model = quiet();
  model.selectAction('notes');
  model.tick(3.2);
  model.selectAction('water');
  model.event = { id: 'empty-bottle', remaining: 3, en: 'Empty Bottle', zh: '空水瓶' };
  model.disabled.water = 3;
  call(model);
  const before = { elapsed: model.elapsed, professor: model.professorRemaining, cooldown: model.cooldowns.water, history: model.fatigue.notes, event: model.event!.remaining, disabled: model.disabled.water };
  model.tick(7.5);
  assert.equal(model.elapsed, before.elapsed);
  assert.equal(model.professorRemaining, before.professor);
  assert.equal(model.cooldowns.water, before.cooldown);
  assert.equal(model.fatigue.notes, before.history);
  assert.equal(model.event!.remaining, before.event);
  assert.equal(model.disabled.water, before.disabled);
  near(model.quizRemaining, 0.5);
  assert.equal(model.selectAction('thinking'), false);
  assert.equal(model.answer(model.quiz!.correctId), true);
  assert.equal(model.mode, 'playing');
  assert.equal(model.suspicion, 25);
  assert.equal(model.stats.wasRescued, true);
  assert.equal(model.activeAction, null);
  assert.equal(model.emergencySaveAvailable, false);
  assert.equal(model.safetyRemaining, 2);
  near(model.fatigue.notes, 3.2);
  model.tick(1);
  near(model.elapsed, before.elapsed + 1);
  near(model.cooldowns.water, before.cooldown - 1);
  near(model.event!.remaining, before.event - 1);
  near(model.fatigue.notes, 3.2);
  assert.equal(model.activeAction, null);
});

test('quiz answers are ID based, submit once, and a second call cannot create another rescue', () => {
  const model = quiet();
  call(model);
  assert.equal(model.timesPicked, 1);
  model.tick(0.5);
  assert.equal(model.timesPicked, 1);
  assert.equal(model.answer('a-label-that-is-not-an-option'), false);
  assert.equal(model.mode, 'quiz');
  assert.equal(model.answer(model.quiz!.correctId), true);
  assert.equal(model.answer(model.quiz!.correctId), false);
  callSecond();
  function callSecond() {
    model.suspicion = 100;
    model.tick(0.01);
    assert.equal(model.mode, 'lost');
    assert.equal(model.timesPicked, 2);
    assert.equal(model.stats.lossReason, 'called-again');
    assert.equal(model.quizRemaining, 0);
  }
});

test('a wrong valid answer fails immediately and cannot be replaced by a correct submission', () => {
  const model = quiet();
  call(model);
  const wrong = model.quiz!.choices.find(item => item.id !== model.quiz!.correctId)!;
  assert.equal(model.answer(wrong.id), true);
  assert.equal(model.mode, 'lost');
  assert.equal(model.stats.lossReason, 'wrong-answer');
  assert.equal(model.answer(model.quiz!.correctId), false);
  assert.equal(model.stats.wasRescued, false);
});

test('positive discrete events cap at 95 without ever decreasing an already higher value', () => {
  assert.equal(applySuspicionChange(90, 12, true), 95);
  assert.equal(applySuspicionChange(80, 12, true), 92);
  assert.equal(applySuspicionChange(96, 12, true), 96);
  assert.equal(applySuspicionChange(100, 12, true), 100);
  assert.equal(applySuspicionChange(96, -12, true), 84);
  assert.equal(applySuspicionChange(99, 12), 100);
});

test('betrayal that would reach 95 starts one warning and does not refill its protection', () => {
  const model = quiet(8);
  model.tick(10);
  model.suspicion = 94;
  assert.equal(firstEvent(model), 'friendship-betrayal');
  assert.equal(model.suspicion, 95);
  assert.equal(model.professor, 'calling');
  assert.ok(model.warningRemaining > 0.78 && model.warningRemaining <= 0.8);
  const protection = model.warningRemaining;
  model.tick(0.4);
  near(model.warningRemaining, protection - 0.4);
  assert.equal(model.timesPicked, 0);
});

test('warning freezes every positive source, allows negative completion, and records one close call', () => {
  const model = quiet();
  model.professor = 'calling';
  model.professorRemaining = 1.6;
  model.warningRemaining = 0.8;
  model.suspicion = 80;
  model.selectAction('thinking');
  model.actionElapsed = 2;
  const safeSuspicion = model.suspicion;
  model.tick(0.4);
  near(model.suspicion, safeSuspicion);
  model.selectAction('book');
  model.tick(0.4);
  near(model.suspicion, safeSuspicion);
  model.tick(0.4);
  near(model.suspicion, safeSuspicion + 12 * 0.4 - 8);
  model.tick(0.4);
  assert.equal(model.stats.closeCalls, 1);
  assert.equal(model.professor, 'teaching');
  model.tick(0.1);
  assert.equal(model.stats.closeCalls, 1);
});

test('safe random events freeze positive rates but keep fatigue history and expire cleanly', () => {
  const model = quiet(0);
  model.professor = 'looking';
  model.suspicion = 10;
  model.selectAction('notes');
  assert.equal(firstEvent(model), 'smart-student');
  near(model.fatigue.notes, 8);
  const before = model.suspicion;
  model.tick(model.event!.remaining);
  assert.equal(model.event, null);
  near(model.suspicion, before);
  near(model.fatigue.notes, 8);
  model.tick(0.1);
  near(model.suspicion, before + 0.9);
});

test('new adverse events are replaced with a safe event during a warning', () => {
  const model = quiet(8);
  model.professor = 'calling';
  model.professorRemaining = 1000;
  model.warningRemaining = 20;
  const id = firstEvent(model);
  assert.ok(id === 'smart-student' || id === 'name-forgotten');
  assert.equal(model.disabled.water, 0);
  assert.equal(model.disabled.laptop, 0);
});

test('empty bottle disables new water but lets an existing drink finish and expires without residue', () => {
  const model = quiet(6);
  model.suspicion = 50;
  model.tick(9.7);
  model.selectAction('water');
  model.tick(0.31);
  assert.equal(model.event?.id, 'empty-bottle');
  assert.equal(model.activeAction, 'water');
  const before = model.suspicion;
  model.tick(1.19);
  assert.equal(model.activeAction, null);
  near(model.suspicion, before - 1.5 * 1.19 - 6);
  assert.ok(model.disabled.water > 0);
  model.tick(model.event!.remaining);
  assert.equal(model.event, null);
  near(model.disabled.water, 0);
});

test('laptop update cancels typing without a penalty and removes its disable effect on expiry', () => {
  const model = quiet(16);
  model.tick(10);
  model.suspicion = 50;
  model.selectAction('laptop');
  assert.equal(firstEvent(model), 'laptop-update');
  assert.equal(model.activeAction, null);
  near(model.suspicion, 50 - (model.elapsed - 10) * 1.5 - model.stats.actionTimes.laptop * 3);
  assert.equal(model.selectAction('laptop'), false);
  model.tick(model.event!.remaining);
  assert.equal(model.event, null);
  near(model.disabled.laptop, 0);
  assert.equal(model.selectAction('laptop'), true);
});

test('specified event durations and all six distinct action cooldowns are explicit', () => {
  const durations = Object.fromEntries(RANDOM_EVENTS.map(item => [item.id, item.duration]));
  assert.equal(durations['awkward-silence'], 4);
  assert.equal(durations['smart-student'], 3);
  assert.equal(durations['name-forgotten'], 3);
  assert.equal(durations['empty-bottle'], 5);
  assert.equal(durations['laptop-update'], 4);
  assert.equal(durations['follow-up-question'], 3);
  assert.deepEqual(Object.values(ACTIONS).map(item => item.cooldown), [0, 10, 6, 0, 4, 8]);
});

test('the fixed last question multiplies only professor positive rates and never forces a quiz', () => {
  const model = new ClassroomModel(7);
  for (let index = 0; index < 13; index += 1) {
    model.selectAction(index % 2 ? 'laptop' : 'notes');
    model.tick(4);
  }
  near(model.elapsed, 52);
  assert.equal(model.event?.id, 'last-question');
  assert.equal(model.timesPicked, 0);
  if (model.activeAction) model.selectAction(model.activeAction);
  model.professor = 'looking';
  model.professorRemaining = 1000;
  model.warningRemaining = 0;
  model.suspicion = 20;
  model.tick(1);
  near(model.suspicion, 23.75);
  assert.equal(model.mode, 'playing');
});

test('dismissal takes precedence over a simultaneous final threshold and terminal ticks freeze', () => {
  const model = new ClassroomModel(7);
  model.elapsed = 59.99;
  model.suspicion = 99.95;
  model.professor = 'eye';
  model.professorRemaining = 1000;
  model.tick(5);
  assert.equal(model.mode, 'won');
  assert.equal(model.elapsed, 60);
  assert.equal(model.timesPicked, 0);
  assert.equal(model.emergencySaveAvailable, true);
  const finalSuspicion = model.suspicion;
  model.tick(50);
  assert.equal(model.suspicion, finalSuspicion);
  assert.equal(model.answer('price'), false);
  const atBoundary = quiet();
  atBoundary.elapsed = 60;
  atBoundary.suspicion = 100;
  atBoundary.tick(1);
  assert.equal(atBoundary.mode, 'won');
  assert.equal(atBoundary.timesPicked, 0);
});

test('retry construction isolates all transient state and invalid time cannot advance it', () => {
  const first = quiet();
  first.selectAction('water');
  call(first);
  first.tick(8);
  const retry = new ClassroomModel(7);
  assert.equal(retry.elapsed, 0);
  assert.equal(retry.suspicion, 20);
  assert.equal(retry.emergencySaveAvailable, true);
  assert.equal(retry.timesPicked, 0);
  assert.equal(retry.stats.wasRescued, false);
  assert.equal(retry.stats.lossReason, null);
  assert.equal(retry.quiz, null);
  assert.equal(retry.event, null);
  assert.equal(retry.cooldowns.water, 0);
  retry.tick(0); retry.tick(-1); retry.tick(Infinity); retry.tick(NaN);
  assert.equal(retry.elapsed, 0);
});
