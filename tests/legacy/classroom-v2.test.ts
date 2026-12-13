import assert from 'node:assert/strict';
import test from 'node:test';
import { QUIZZES } from '../src/game/classroom.ts';
import {
  ACTIONS_V2, ClassroomV2, DECISION_SECONDS, QUESTION_TIMES, scoreRun,
  type ActionId, type ScoreRunInput,
} from '../src/game/classroom-v2.ts';

const near = (actual: number, expected: number): void => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);
const actions = Object.keys(ACTIONS_V2) as ActionId[];

function question(model: ClassroomV2, index = 0): void {
  model.tick(QUESTION_TIMES[index] - model.elapsed);
  assert.equal(model.professor, 'question');
  assert.ok(model.decision);
  near(model.decision.remaining, DECISION_SECONDS);
}

function chooseSafe(model: ClassroomV2): ActionId {
  const safe = model.decision!.options.find(option => option.delta < 0)!;
  assert.equal(model.selectAction(safe.action), true);
  return safe.action;
}

function call(model: ClassroomV2): void {
  model.suspicion = 100;
  model.tick(0.01);
  assert.equal(model.mode, 'quiz');
  assert.ok(model.quiz);
}

function frozenState(model: ClassroomV2): unknown {
  return JSON.parse(JSON.stringify({
    elapsed: model.elapsed, energy: model.energy, suspicion: model.suspicion,
    professor: model.professor, professorRemaining: model.professorRemaining,
    action: model.activeAction, decision: model.decision, feedback: model.feedback,
    safetyRemaining: model.safetyRemaining, stats: model.stats,
  }));
}

function completeRested(seed = 7025): ClassroomV2 {
  const model = new ClassroomV2(seed);
  for (let frame = 0; frame < 1201 && model.mode === 'playing'; frame += 1) {
    if (model.professor === 'teaching' && model.energy < 100 && model.activeAction !== 'sleep') model.selectAction('sleep');
    if (model.professor === 'looking' && model.activeAction === 'sleep') model.selectAction('sleep');
    if (model.decision) chooseSafe(model);
    model.tick(0.05);
  }
  return model;
}

test('the six silent bilingual actions use sleep in the last keyboard slot', () => {
  assert.deepEqual(actions, ['notes', 'water', 'thinking', 'laptop', 'book', 'sleep']);
  assert.deepEqual(Object.values(ACTIONS_V2).map(action => action.key), ['1', '2', '3', '4', '5', '6']);
  for (const action of Object.values(ACTIONS_V2)) {
    assert.ok(action.en && action.zh && action.description.en && action.description.zh);
  }
});

test('every question has exactly three decreases and three increases with readable nonnumeric clues', () => {
  const mappings = new Set<string>();
  for (let seed = 0; seed < 40; seed += 1) {
    const model = new ClassroomV2(seed);
    for (let round = 0; round < QUESTION_TIMES.length; round += 1) {
      question(model, round);
      const options = model.decision!.options;
      assert.equal(options.length, 6);
      assert.equal(new Set(options.map(option => option.action)).size, 6);
      assert.deepEqual(options.filter(option => option.delta < 0).map(option => option.delta).sort((a, b) => a - b), [-32, -18, -8]);
      assert.deepEqual(options.filter(option => option.delta > 0).map(option => option.delta).sort((a, b) => a - b), [33, 50, 100]);
      assert.ok(options.find(option => option.action === 'sleep')!.delta > 0);
      for (const option of options) {
        assert.ok(option.hint.en && option.hint.zh);
        assert.doesNotMatch(option.hint.en + option.hint.zh, /\d/);
        assert.match(option.hint.en, option.delta < 0 ? /cover/ : /attention|risky/i);
      }
      assert.ok(model.decision!.prompt.en && model.decision!.prompt.zh);
      mappings.add(options.map(option => `${option.action}:${option.delta}`).join(','));
      chooseSafe(model);
    }
  }
  assert.ok(mappings.size > 100, 'action assignments should vary across seeds and rounds');
});

test('lecture periods are interrupted by a full looking warning and a bounded decision window', () => {
  const model = new ClassroomV2(1);
  model.tick(6.89);
  assert.equal(model.professor, 'teaching');
  assert.equal(model.decision, null);
  model.tick(0.01);
  assert.equal(model.professor, 'looking');
  near(model.warningRemaining, 1.1);
  assert.equal(model.decision, null);
  model.tick(1.1);
  assert.equal(model.professor, 'question');
  near(model.elapsed, 8);
  near(model.decision!.remaining, 3.2);
  chooseSafe(model);
  assert.equal(model.professor, 'feedback');
  model.tick(1);
  assert.equal(model.professor, 'teaching');
  model.tick(7.9);
  assert.equal(model.professor, 'looking');
  assert.equal(model.stats.questions, 1);
});

test('a question choice is atomic under input spam and reveals its exact effect only afterward', () => {
  const model = new ClassroomV2(9);
  question(model);
  model.suspicion = 70;
  const option = model.decision!.options.find(item => item.delta === -18)!;
  const oldCount = model.stats.actionCounts[option.action];
  assert.equal(model.selectAction(option.action), true);
  assert.equal(model.decision, null);
  near(model.suspicion, 52);
  assert.match(model.feedback!.en, /−18/);
  for (let click = 0; click < 100; click += 1) assert.equal(model.selectAction(actions[click % actions.length]), false);
  near(model.suspicion, 52);
  assert.equal(model.stats.correctChoices, 1);
  assert.equal(model.stats.wrongChoices, 0);
  assert.equal(model.stats.actionCounts[option.action], oldCount + 1);
  const choices = model.consumeEvents().filter(event => event.type === 'choice');
  assert.equal(choices.length, 1);
  assert.equal(choices[0].delta, -18);
  model.tick(1);
  assert.equal(model.professor, 'teaching');
  assert.equal(model.activeAction, null);
});

test('ordinary lecture gestures are cosmetic and cannot farm suspicion reductions', () => {
  const model = new ClassroomV2(4);
  model.suspicion = 50;
  for (let click = 0; click < 120; click += 1) model.selectAction(actions[click % 5]);
  near(model.suspicion, 50);
  model.tick(2);
  near(model.suspicion, 48.8);
  assert.equal(model.energy, 0);
  assert.equal(model.stats.correctChoices, 0);
  assert.equal(model.stats.sleepSeconds, 0);
});

test('sleep earns energy only during teaching and can be stopped manually throughout looking', () => {
  const model = new ClassroomV2(1);
  assert.equal(model.selectAction('sleep'), true);
  model.tick(6.9);
  near(model.energy, 48.3);
  near(model.stats.sleepSeconds, 6.9);
  assert.equal(model.professor, 'looking');
  model.tick(1.05);
  near(model.energy, 48.3);
  assert.equal(model.selectAction('sleep'), true);
  assert.equal(model.activeAction, null);
  assert.equal(model.selectAction('sleep'), false, 'cannot begin sleeping while watched');
  model.tick(0.05);
  assert.equal(model.mode, 'playing');
  assert.equal(model.professor, 'question');
  assert.equal(model.timesPicked, 0);
  assert.equal(model.stats.closeCalls, 1);
  chooseSafe(model);
  model.tick(1);
  near(model.energy, 48.3);
  model.selectAction('sleep');
  model.tick(1);
  near(model.energy, 55.3);
});

test('a different lecture action also wakes the sleeper, and repeated warning clicks cannot add close calls', () => {
  const model = new ClassroomV2(3);
  model.selectAction('sleep');
  model.tick(7);
  assert.equal(model.selectAction('notes'), true);
  assert.equal(model.activeAction, 'notes');
  for (let click = 0; click < 20; click += 1) model.selectAction('notes');
  model.tick(1);
  assert.equal(model.mode, 'playing');
  assert.equal(model.stats.closeCalls, 1);
});

test('ignoring the waking warning causes +100 and opens a full rescue even on a large tick', () => {
  const model = new ClassroomV2(15);
  model.selectAction('sleep');
  model.tick(60);
  assert.equal(model.mode, 'quiz');
  near(model.elapsed, 8);
  near(model.energy, 48.3);
  assert.equal(model.suspicion, 100);
  assert.equal(model.quizRemaining, 8);
  assert.equal(model.timesPicked, 1);
  assert.equal(model.emergencySaveAvailable, false);
  assert.equal(model.professor, 'question');
  near(model.decision!.remaining, 3.2);
  assert.equal(model.consumeEvents().filter(event => event.type === 'caught-sleep').length, 1);
});

test('missed questions apply +33 once, followed by slow natural decay only during teaching', () => {
  const model = new ClassroomV2(7);
  question(model);
  model.tick(3.2);
  near(model.suspicion, 33);
  assert.equal(model.stats.missedChoices, 1);
  assert.equal(model.decision, null);
  assert.equal(model.professor, 'feedback');
  model.tick(1);
  near(model.suspicion, 33);
  model.tick(2);
  near(model.suspicion, 31.8);
  assert.equal(model.stats.missedChoices, 1);
  assert.equal(model.consumeEvents().filter(event => event.type === 'missed').length, 1);
});

test('rescue freezes every classroom clock and state, then a correct answer resumes lecture at 25', () => {
  const model = new ClassroomV2(20);
  model.selectAction('sleep');
  model.tick(5);
  model.selectAction('notes');
  question(model);
  model.tick(0.7);
  call(model);
  const before = frozenState(model);
  model.tick(7.5);
  assert.deepEqual(frozenState(model), before);
  near(model.quizRemaining, 0.5);
  assert.equal(model.selectAction('notes'), false);
  assert.equal(model.answer('not-an-option'), false);
  assert.equal(model.answer(model.quiz!.correctId), true);
  assert.equal(model.mode, 'playing');
  assert.equal(model.professor, 'teaching');
  assert.equal(model.decision, null);
  assert.equal(model.activeAction, null);
  assert.equal(model.suspicion, 25);
  assert.equal(model.stats.wasRescued, true);
  assert.equal(model.safetyRemaining, 2);
  assert.equal(model.answer(model.quiz!.correctId), false);
  model.tick(0.5);
  near(model.elapsed, 9.2);
  near(model.safetyRemaining, 1.5);
  near(model.energy, 35);
});

test('two-second rescue protection blocks positive effects without allowing another submission', () => {
  const model = new ClassroomV2(21);
  question(model);
  model.safetyRemaining = 2;
  model.suspicion = 25;
  const danger = model.decision!.options.find(option => option.delta === 100)!;
  assert.equal(model.selectAction(danger.action), true);
  assert.equal(model.mode, 'playing');
  assert.equal(model.suspicion, 25);
  assert.equal(model.stats.wrongChoices, 1);
  assert.match(model.feedback!.en, /100.*Protection/);
  assert.equal(model.selectAction(danger.action), false);
  model.tick(2);
  assert.equal(model.safetyRemaining, 0);
});

test('wrong answers, rescue timeout and a second call each fail exactly once', () => {
  const wrong = new ClassroomV2(11);
  call(wrong);
  assert.equal(wrong.answer(wrong.quiz!.choices.find(choice => choice.id !== wrong.quiz!.correctId)!.id), true);
  assert.equal(wrong.stats.lossReason, 'wrong-answer');
  assert.equal(wrong.answer(wrong.quiz!.correctId), false);
  assert.equal(wrong.mode, 'lost');

  const timedOut = new ClassroomV2(11);
  call(timedOut);
  const elapsed = timedOut.elapsed;
  timedOut.tick(80);
  assert.equal(timedOut.mode, 'lost');
  assert.equal(timedOut.stats.lossReason, 'quiz-timeout');
  assert.equal(timedOut.quizRemaining, 0);
  assert.equal(timedOut.elapsed, elapsed);

  const twice = new ClassroomV2(11);
  call(twice);
  twice.answer(twice.quiz!.correctId);
  twice.suspicion = 100;
  twice.tick(0.01);
  assert.equal(twice.mode, 'lost');
  assert.equal(twice.timesPicked, 2);
  assert.equal(twice.stats.lossReason, 'called-again');
  twice.tick(100);
  assert.equal(twice.timesPicked, 2);
});

test('sleep choices during questions are unsafe responses and never restart sleep after feedback', () => {
  let model: ClassroomV2 | undefined;
  for (let seed = 0; seed < 20; seed += 1) {
    const candidate = new ClassroomV2(seed);
    question(candidate);
    if (candidate.decision!.options.find(option => option.action === 'sleep')!.delta < 100) { model = candidate; break; }
  }
  assert.ok(model);
  assert.equal(model.selectAction('sleep'), true);
  assert.equal(model.stats.wrongChoices, 1);
  model.tick(2);
  assert.equal(model.mode, 'playing');
  assert.equal(model.activeAction, null);
  assert.equal(model.energy, 0);
  assert.equal(model.stats.sleepSeconds, 0);
});

test('a rested strategy completes five spaced questions and all sixty active seconds', () => {
  const model = completeRested();
  assert.equal(model.mode, 'won');
  assert.equal(model.elapsed, 60);
  assert.equal(model.energy, 100);
  assert.equal(model.stats.questions, 5);
  assert.equal(model.stats.correctChoices, 5);
  assert.equal(model.stats.wrongChoices, 0);
  assert.equal(model.stats.missedChoices, 0);
  assert.equal(model.timesPicked, 0);
  assert.equal(model.emergencySaveAvailable, true);
  assert.ok(model.stats.sleepSeconds >= 100 / 7);
  const events = model.consumeEvents();
  assert.equal(events.filter(event => event.type === 'warning').length, 5);
  assert.equal(events.filter(event => event.type === 'question').length, 5);
  assert.equal(events.filter(event => event.type === 'won').length, 1);
  assert.equal(events.some(event => /voice|speak/i.test(event.type)), false);
});

test('the retry seed repeats assignments and quiz shuffling without mutating the question bank', () => {
  const bank = JSON.stringify(QUIZZES);
  const first = completeRested(4);
  const retry = completeRested(4);
  assert.deepEqual(first.stats, retry.stats);
  assert.deepEqual(first.consumeEvents(), retry.consumeEvents());
  const a = new ClassroomV2(100);
  const b = new ClassroomV2(100);
  question(a); question(b);
  assert.deepEqual(a.decision, b.decision);
  call(a); call(b);
  assert.deepEqual(a.quiz, b.quiz);
  assert.equal(JSON.stringify(QUIZZES), bank);
  const fresh = new ClassroomV2(4);
  assert.equal(fresh.suspicion, 0);
  assert.equal(fresh.energy, 0);
  assert.equal(fresh.stats.questions, 0);
  assert.equal(fresh.stats.sleepSeconds, 0);
  assert.equal(fresh.stats.wasRescued, false);
  assert.equal(fresh.stats.lossReason, null);
  assert.equal(fresh.timesPicked, 0);
  assert.equal(fresh.emergencySaveAvailable, true);
});

test('pausing active ticks freezes state, and invalid deltas cannot advance either clock', () => {
  const model = new ClassroomV2(1);
  model.selectAction('sleep');
  model.tick(3);
  const before = frozenState(model);
  for (const dt of [0, -1, NaN, Infinity]) model.tick(dt);
  assert.deepEqual(frozenState(model), before);
  call(model);
  const quizBefore = frozenState(model);
  for (const dt of [0, -1, NaN, Infinity]) model.tick(dt);
  assert.deepEqual(frozenState(model), quizBefore);
  assert.equal(model.quizRemaining, 8);
});

test('dismissal takes precedence over an expiring final decision and terminal state freezes', () => {
  const model = new ClassroomV2(2);
  question(model);
  model.elapsed = 59.9;
  model.suspicion = 90;
  model.decision!.remaining = 0.1;
  model.tick(1);
  assert.equal(model.mode, 'won');
  assert.equal(model.elapsed, 60);
  assert.equal(model.timesPicked, 0);
  assert.equal(model.stats.missedChoices, 0);
  const before = frozenState(model);
  model.tick(100);
  assert.deepEqual(frozenState(model), before);
  const boundary = new ClassroomV2(2);
  boundary.elapsed = 60;
  boundary.suspicion = 100;
  boundary.tick(1);
  assert.equal(boundary.mode, 'won');
  assert.equal(boundary.timesPicked, 0);
});

const perfect: ScoreRunInput = {
  success: true, survivalTime: 60, timesPicked: 0, energy: 100,
  retries: 0, runnerHits: 0, trainRemaining: 15, checkinRemaining: 30,
  correctChoices: 5, wrongChoices: 0, missedChoices: 0, questions: 5,
};

test('five stars require full energy, sixty seconds, success, zero calls and a score of at least ninety', () => {
  const result = scoreRun(perfect);
  assert.equal(result.score, 100);
  assert.equal(result.stars, 5);
  assert.equal(result.breakdown.reduce((sum, item) => sum + item.max, 0), 100);
  for (const change of [
    { energy: 99.999 }, { survivalTime: 59.999 }, { timesPicked: 1 }, { success: false },
    { correctChoices: 0 },
  ]) assert.ok(scoreRun({ ...perfect, ...change }).stars < 5, JSON.stringify(change));
  assert.equal(scoreRun({ ...perfect, energy: 99.999 }).score, 100, 'rounded score cannot bypass full-energy gate');
});

test('weighted scoring rewards energy, responses and clean travel and supports nested current-attempt stats', () => {
  const rested = scoreRun(perfect);
  const tired = scoreRun({ ...perfect, energy: 0 });
  assert.equal(rested.score - tired.score, 40);
  assert.notDeepEqual(rested.title, tired.title);
  assert.ok(scoreRun({ ...perfect, retries: 2, runnerHits: 3 }).score < rested.score);
  assert.ok(scoreRun({ ...perfect, trainRemaining: 0, checkinRemaining: 0 }).score < rested.score);
  assert.equal(scoreRun({ ...perfect, correctChoices: undefined, questions: undefined, classroomStats: { correctChoices: 5, questions: 5 } }).score, rested.score);
  for (const row of rested.breakdown) assert.ok(row.label.en && row.label.zh && row.points >= 0 && row.points <= row.max);
  const invalid = scoreRun({ ...perfect, energy: Infinity, runnerHits: NaN, retries: -10, survivalTime: 1000 });
  assert.ok(Number.isFinite(invalid.score) && invalid.score >= 0 && invalid.score <= 100);
  assert.ok(invalid.stars < 5);
});
