const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

describe('session summary (#35)', () => {
  const params = { exerciseCount: 8, workTime: 30, restTime: 15, rounds: 3, restBetweenRounds: 60 };
  const exercises = [{ id: 'b' }, { id: 'a' }, { id: 'c' }];

  it('uses the actual generated exercise count and preserves their order', () => {
    const summary = core.summarizeGeneratedSession(params, exercises);
    assert.deepEqual(summary.exercises.map(exercise => exercise.id), ['b', 'a', 'c']);
    assert.equal(summary.exerciseCount, 3);
    assert.equal(summary.rounds, 3);
    assert.equal(summary.workTime, 30);
    assert.equal(summary.restTime, 15);
    assert.equal(summary.restBetweenRounds, 60);
  });

  it('counts rest only between exercises and rounds, not after the last exercise of a round', () => {
    const summary = core.summarizeGeneratedSession(params, exercises);
    assert.equal(summary.workSeconds, 270);
    assert.equal(summary.exerciseRestSeconds, 90);
    assert.equal(summary.roundRestSeconds, 120);
    assert.equal(summary.totalSeconds, 480);
  });

  it('recalculates the summary when settings or exercises change', () => {
    const summary = core.summarizeGeneratedSession({ ...params, rounds: 1 }, exercises.slice(0, 2));
    assert.equal(summary.totalSeconds, 75);
    assert.equal(summary.roundRestSeconds, 0);
    assert.equal(summary.exerciseCount, 2);
    assert.equal(params.exerciseCount, 8);
  });

  it('does not add unmodeled phases or trailing rest to a single exercise', () => {
    const summary = core.summarizeGeneratedSession({ ...params, rounds: 1 }, exercises.slice(0, 1));
    assert.equal(summary.totalSeconds, 30);
  });
});
