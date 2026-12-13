import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2, RUNNER_CONFIG, RUNNER_ENCOUNTERS, ENCOUNTER_KEYS} from '../src/game/runner-v2.ts';
import type {RunnerV2Mode, RunnerV2Obstacle} from '../src/game/runner-v2.ts';

const DT = 1 / 120;
const close = (actual: number, expected: number, tolerance = 1e-7) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≈ ${expected}`);

/** Uses only the same action methods that keyboard/touch controls use. */
class RunnerDriver {
  lastAction = -Infinity;
  act(runner: RunnerV2) {
    if (runner.mode === 'run') {
      const obstacle = runner.obstacles.find(item => !item.hit && item.x >= runner.distance);
      if (obstacle && obstacle.x - runner.distance < 270) runner.jump();
      return;
    }
    if (runner.elapsed - this.lastAction < .18) return;
    if (runner.mode === 'escalator') {
      if (runner.math) {
        const parts = /^(\d+) ([+−]) (\d+)/.exec(runner.math.question)!;
        const result = parts[2] === '+' ? Number(parts[1]) + Number(parts[3]) : Number(parts[1]) - Number(parts[3]);
        assert.ok(runner.answerMath(runner.math.choices.indexOf(result)));
      } else runner.tap(runner.nextStepKey);
    } else if (runner.mode === 'encounter' && runner.encounter) runner.pressEncounter(runner.encounter.sequence[runner.encounter.index]);
    else if (runner.mode === 'puzzle') {
      if (runner.puzzle.selected === null) runner.selectPiece(runner.puzzle.pieces.find(piece => !runner.puzzle.placed.includes(piece))!);
      else runner.placePiece(runner.puzzle.selected);
    } else return;
    this.lastAction = runner.elapsed;
  }
}

function driveUntil(runner: RunnerV2, stop: (runner: RunnerV2) => boolean, driver = new RunnerDriver()) {
  let frames = 0;
  while (!stop(runner) && !['won', 'lost'].includes(runner.mode) && frames++ < 18000) {
    driver.act(runner);
    runner.tick(DT);
  }
  assert.ok(stop(runner), `Could not reach target: mode=${runner.mode}, floor=${runner.floor}, elapsed=${runner.elapsed}`);
  return driver;
}

function reachStair(floor: number) {
  const runner = new RunnerV2(7025);
  driveUntil(runner, current => current.mode === 'escalator' && current.floor === floor);
  return runner;
}

function fixture(mode: RunnerV2Mode, elapsed = 40) {
  const runner = new RunnerV2(7025);
  runner.mode = mode;
  runner.elapsed = elapsed;
  runner.remaining = RUNNER_CONFIG.duration - elapsed;
  if (mode === 'puzzle') runner.puzzle = {pieces: [3, 1, 4, 0, 2], placed: [], selected: null};
  return runner;
}

function obstacle(id: string, x: number, h = 70, w = 60): RunnerV2Obstacle {
  return {id, x, h, w, kind: 'box', hit: false};
}

test('normal-input bot completes the 80-second route, all three stairs, all encounters and the five-piece puzzle', () => {
  assert.equal(RUNNER_CONFIG.duration, 80);
  assert.ok(RUNNER_CONFIG.speed > 360);
  for (const seed of [1, 21, 7025, 0xdeadbeef]) {
    const runner = new RunnerV2(seed);
    const driver = new RunnerDriver();
    const stairs = new Set<string>();
    const waits = {door: 0, loading: 0};
    let signedAt = 0;
    let frames = 0;
    while (!['won', 'lost'].includes(runner.mode) && frames++ < 18000) {
      if (runner.mode === 'escalator') stairs.add(`${runner.floor}:${runner.stairType}`);
      if (runner.mode === 'door' || runner.mode === 'loading') waits[runner.mode] += DT;
      driver.act(runner);
      if (runner.signedIn && !signedAt) signedAt = runner.elapsed;
      runner.tick(DT);
    }
    assert.equal(runner.mode, 'won', `seed ${seed}`);
    assert.equal(runner.hits, 0);
    assert.equal(runner.floor, 3);
    assert.deepEqual([...stairs], ['0:mash', '1:alternate', '2:math']);
    assert.equal(runner.stepCount, 46);
    assert.equal(runner.encounterHistory.length, 3);
    assert.equal(new Set(runner.encounterHistory).size, 3);
    assert.deepEqual([...runner.puzzle.placed].sort(), [0, 1, 2, 3, 4]);
    assert.ok(waits.door >= 10 - DT && waits.door < 10 + DT);
    assert.ok(waits.loading >= 2 - DT && waits.loading < 2 + DT);
    assert.ok(runner.remaining > 15 && runner.remaining < 35);
    close(runner.elapsed, signedAt);
  }
});

test('all three stairs make zero progress from time alone', () => {
  const runner = new RunnerV2(21);
  const driver = new RunnerDriver();
  for (let floor = 0; floor < 3; floor++) {
    driveUntil(runner, current => current.mode === 'escalator' && current.floor === floor, driver);
    const stepCount = runner.stepCount;
    const question = runner.math?.question;
    runner.tick(3);
    assert.equal(runner.mode, 'escalator');
    assert.equal(runner.floor, floor);
    assert.equal(runner.climbProgress, 0);
    assert.equal(runner.stepCount, stepCount);
    assert.equal(runner.math?.question, question);
    assert.equal(runner.tap(floor === 0 ? 'ArrowLeft' : 'Space'), false);
    driveUntil(runner, current => current.floor === floor + 1, driver);
  }
  assert.equal(runner.floor, 3);
  assert.equal(runner.stepCount, 46);
});

test('first stair needs twenty independent Space taps and accepts at most seven in a second', () => {
  const runner = reachStair(0);
  let accepted = 0;
  for (let i = 0; i < 30; i++) if (runner.tap()) accepted++;
  assert.equal(accepted, 1);
  for (let i = 0; i < 19; i++) {runner.tick(.05); if (runner.tap()) accepted++}
  assert.equal(accepted, 7);
  assert.equal(runner.climbProgress, 35);
  assert.equal(runner.mode, 'escalator');
  const driver = new RunnerDriver();
  driveUntil(runner, current => current.floor === 1, driver);
  assert.equal(runner.stepCount, 20);
});

test('second stair requires strict left-right alternation', () => {
  const runner = reachStair(1);
  assert.equal(runner.nextStepKey, 'ArrowLeft');
  assert.equal(runner.tap('ArrowLeft'), true);
  const progress = runner.climbProgress;
  runner.tick(.1);
  assert.equal(runner.tap('ArrowLeft'), false);
  assert.equal(runner.tap('Space'), false);
  assert.equal(runner.climbProgress, progress);
  assert.equal(runner.nextStepKey, 'ArrowRight');
  assert.equal(runner.tap('ArrowRight'), true);
  close(runner.climbProgress, 2 / 22 * 100);
  assert.equal(runner.nextStepKey, 'ArrowLeft');
});

test('third stair has four local arithmetic questions; a wrong answer costs time and no progress', () => {
  const runner = reachStair(2);
  assert.equal(runner.stairType, 'math');
  assert.equal(new Set(runner.math!.choices).size, 4);
  const elapsed = runner.elapsed;
  const wrong = runner.math!.choices.findIndex(choice => choice !== runner.math!.answer);
  assert.equal(runner.answerMath(wrong), false);
  close(runner.elapsed, elapsed + RUNNER_CONFIG.mathPenalty);
  assert.equal(runner.climbProgress, 0);
  for (let i = 0; i < 4; i++) {
    assert.ok(runner.math);
    const answer = runner.math.choices.indexOf(runner.math.answer);
    assert.equal(runner.answerMath(answer), true);
    if (i < 3) {assert.equal(runner.floor, 2); assert.equal(runner.climbProgress, 25 * (i + 1))}
  }
  assert.equal(runner.floor, 3);
  assert.equal(runner.mode, 'run');
  assert.equal(runner.math, null);
});

test('a collision stops and knocks back the runner, clears the obstacle, and only counts once', () => {
  const runner = new RunnerV2(1);
  const box = obstacle('one-hit', 100);
  runner.obstacles = [box];
  runner.tick(.1);
  assert.equal(runner.hits, 1);
  assert.equal(box.hit, true);
  assert.ok(box.x > 100, 'struck obstacle is pushed away');
  assert.ok(runner.distance < 50, 'runner is knocked behind the contact point');
  assert.ok(runner.stumble > .7);
  const stoppedAt = runner.distance;
  assert.equal(runner.jump(), false);
  runner.tick(.3);
  assert.equal(runner.distance, stoppedAt);
  assert.equal(runner.hits, 1);
  runner.tick(1);
  assert.equal(runner.hits, 1);
  assert.equal(runner.obstacles.length, 0);
  assert.ok(runner.distance > stoppedAt);
});

test('three obstacle hits fail immediately even with plenty of time left', () => {
  const runner = new RunnerV2(1);
  runner.obstacles = [obstacle('a', 200), obstacle('b', 850), obstacle('c', 1500)];
  runner.tick(8);
  assert.equal(runner.hits, 3);
  assert.equal(runner.mode, 'lost');
  assert.ok(runner.remaining > 70);
  assert.equal(runner.active, false);
  assert.ok(runner.consumeEvents().includes('lost:collision'));
});

test('swept collision catches an obstacle crossed in one fast tick', () => {
  const runner = new RunnerV2(1);
  const box = obstacle('swept', 200);
  runner.obstacles = [box];
  runner.tick(.4); // Uninterrupted movement would finish at x=272, past both edges.
  assert.equal(box.hit, true);
  assert.equal(runner.hits, 1);
  assert.ok(runner.distance < 150);
});

test('the feet must clear the full obstacle height, including the descending rear-edge overlap', () => {
  const lowFeet = new RunnerV2(1);
  lowFeet.distance = 100;
  lowFeet.y = 70 * .9; // Above the old 83% threshold, but still inside the box.
  lowFeet.obstacles = [obstacle('full-height', 150)];
  lowFeet.tick(.01);
  assert.equal(lowFeet.hits, 1);

  const descending = new RunnerV2(1);
  descending.distance = 100;
  descending.y = 140;
  descending.vy = -100;
  descending.obstacles = [obstacle('rear-edge', 150, 118, 120)];
  descending.tick(.2);
  assert.equal(descending.hits, 1);
});

test('the seven-event bank uses safe local key prompts and three unique events per route', () => {
  assert.equal(RUNNER_ENCOUNTERS.length, 7);
  assert.equal(new Set(RUNNER_ENCOUNTERS.map(event => event.id)).size, 7);
  assert.deepEqual([...ENCOUNTER_KEYS], ['KeyX', 'KeyC', 'KeyF', 'Digit6', 'ArrowLeft', 'ArrowRight']);
  const runner = new RunnerV2(77);
  const driver = new RunnerDriver();
  const seen: string[] = [];
  for (let n = 0; n < 3; n++) {
    driveUntil(runner, current => current.mode === 'encounter', driver);
    const encounter = runner.encounter!;
    seen.push(encounter.id);
    assert.equal(encounter.sequence.length, 3);
    assert.ok(encounter.sequence.every(key => ENCOUNTER_KEYS.includes(key as typeof ENCOUNTER_KEYS[number])));
    assert.ok(encounter.title.en && encounter.title.zh && encounter.body.en && encounter.body.zh);
    for (const code of [...encounter.sequence]) assert.equal(runner.pressEncounter(code), true);
    assert.equal(runner.mode, 'run');
  }
  assert.equal(new Set(seen).size, 3);
  assert.deepEqual(runner.encounterHistory, seen);
});

test('wrong or timed-out encounter input resets the sequence and penalizes time without moving past the block', () => {
  const runner = new RunnerV2(77);
  driveUntil(runner, current => current.mode === 'encounter');
  const atBlock = runner.distance;
  const beforeWrong = runner.elapsed;
  const wrong = ENCOUNTER_KEYS.find(key => key !== runner.encounter!.sequence[0])!;
  assert.equal(runner.pressEncounter(wrong), false);
  close(runner.elapsed, beforeWrong + 1.5);
  assert.equal(runner.encounter!.failures, 1);
  assert.equal(runner.encounter!.index, 0);
  assert.equal(runner.pressEncounter(runner.encounter!.sequence[0]), true);
  assert.equal(runner.encounter!.index, 1);
  const beforeTimeout = runner.elapsed;
  runner.tick(1.25);
  close(runner.elapsed, beforeTimeout + 1.25 + 1.5);
  assert.equal(runner.mode, 'encounter');
  assert.equal(runner.encounter!.failures, 2);
  assert.equal(runner.encounter!.index, 0);
  assert.equal(runner.distance, atBlock);
  assert.equal(runner.jump(), false);
  for (const code of [...runner.encounter!.sequence]) runner.pressEncounter(code);
  assert.equal(runner.mode, 'run');
  assert.equal(runner.encounter, null);
  runner.tick(.1);
  assert.ok(runner.distance > atBlock);
});

test('every correct symbol grants its own 1.25-second response window', () => {
  const runner = new RunnerV2(7025);
  driveUntil(runner, current => current.mode === 'encounter');
  runner.tick(1.1);
  assert.equal(runner.pressEncounter(runner.encounter!.sequence[0]), true);
  close(runner.encounter!.remaining, 1.25);
  runner.tick(1.1);
  assert.equal(runner.encounter!.failures, 0);
  assert.equal(runner.pressEncounter(runner.encounter!.sequence[1]), true);
  runner.tick(1.1);
  assert.equal(runner.pressEncounter(runner.encounter!.sequence[2]), true);
  assert.equal(runner.mode, 'run');
});

test('help rewards a short boost only after the entire encounter is completed', () => {
  const runner = new RunnerV2(7025); // Its first event is a dropped travel card.
  driveUntil(runner, current => current.mode === 'encounter');
  assert.equal(runner.encounter!.kind, 'travel-card');
  assert.equal(runner.helpGiven, 0);
  assert.equal(runner.bonus, 0);
  const sequence = [...runner.encounter!.sequence];
  runner.pressEncounter(sequence[0]);
  runner.pressEncounter(sequence[1]);
  assert.equal(runner.mode, 'encounter');
  assert.equal(runner.helpGiven, 0);
  runner.pressEncounter(sequence[2]);
  assert.equal(runner.helpGiven, 1);
  assert.equal(runner.bonus, RUNNER_CONFIG.boostDuration);
  assert.equal(runner.pressEncounter(sequence[2]), false);
  runner.tick(3);
  assert.equal(runner.bonus, 0);
  assert.equal(runner.helpGiven, 1);
});

test('fixed ten-second door and two-second loading both count against the eighty-second clock', () => {
  const runner = fixture('door', 50);
  runner.tick(9.999);
  assert.equal(runner.mode, 'door');
  close(runner.remaining, 20.001);
  runner.tick(.001);
  assert.equal(runner.mode, 'loading');
  close(runner.remaining, 20);
  runner.tick(2);
  assert.equal(runner.mode, 'puzzle');
  close(runner.remaining, 18);
  assert.deepEqual([...runner.puzzle.pieces].sort(), [0, 1, 2, 3, 4]);
  assert.deepEqual(runner.puzzle.placed, []);
  runner.tick(.4);
  close(runner.remaining, 17.6);

  const late = fixture('door', 70);
  late.tick(10);
  assert.equal(late.mode, 'lost');
  assert.equal(late.remaining, 0);
});

test('puzzle requires five selected matching placements; the final placement atomically stops time', () => {
  const runner = fixture('puzzle');
  assert.equal(runner.placePiece(0), false);
  assert.equal(runner.selectPiece(0), true);
  assert.equal(runner.placePiece(1), false);
  assert.deepEqual(runner.puzzle.placed, []);
  assert.equal(runner.puzzle.selected, null);
  for (const id of [0, 1, 2, 3, 4]) {
    assert.equal(runner.selectPiece(id), true);
    assert.equal(runner.placePiece(id), true);
    if (id < 4) {assert.equal(runner.mode, 'puzzle'); assert.equal(runner.signedIn, false)}
  }
  assert.equal(runner.mode, 'scanning');
  assert.equal(runner.signedIn, true);
  assert.equal(runner.active, false);
  assert.equal(runner.selectPiece(0), false);
  const remaining = runner.remaining;
  runner.tick(1.199);
  assert.equal(runner.mode, 'scanning');
  runner.tick(.001);
  assert.equal(runner.mode, 'seated');
  runner.tick(1.5);
  assert.equal(runner.mode, 'won');
  assert.equal(runner.remaining, remaining);
});

test('a matching final puzzle input just before the deadline succeeds; an input exactly at it fails', () => {
  const inTime = fixture('puzzle', 79.999);
  inTime.puzzle.placed = [0, 1, 2, 3];
  assert.equal(inTime.selectPiece(4), true);
  assert.equal(inTime.placePiece(4), true);
  inTime.tick(10);
  assert.equal(inTime.mode, 'won');
  close(inTime.remaining, .001);
  close(inTime.elapsed, 79.999);

  const exact = fixture('puzzle', 80);
  exact.puzzle.placed = [0, 1, 2, 3];
  assert.equal(exact.selectPiece(4), false);
  assert.equal(exact.placePiece(4), false);
  assert.equal(exact.mode, 'lost');
  assert.equal(exact.signedIn, false);

  const expired = fixture('puzzle', 79.99);
  expired.puzzle.placed = [0, 1, 2, 3];
  expired.selectPiece(4);
  expired.tick(.01);
  assert.equal(expired.placePiece(4), false);
  assert.equal(expired.mode, 'lost');
});

test('idle stairs eventually lose to the exact deadline; no passive staircase or encounter skip exists', () => {
  const runner = reachStair(0);
  runner.tick(80);
  assert.equal(runner.mode, 'lost');
  assert.equal(runner.elapsed, 80);
  assert.equal(runner.remaining, 0);
  assert.equal(runner.floor, 0);
  assert.equal(runner.climbProgress, 0);
});
