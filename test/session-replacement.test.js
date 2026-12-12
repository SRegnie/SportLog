const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

describe('Given a generated workout (#36)', () => {
  const params = { equipment: ['halteres'], rounds: 2, workTime: 30, restTime: 10, restBetweenRounds: 60 };
  const exercises = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const session = { params, exercises };
  const row = { id: 'row', equipment: [['halteres']] };
  const bench = { id: 'bench', equipment: [['halteres', 'banc']] };
  const bank = [...exercises, row, bench];

  it('when choosing a replacement, then only unused feasible exercises are offered', () => {
    assert.deepEqual(core.exerciseAlternatives(session, bank), [row]);
    assert.deepEqual(core.exerciseAlternatives(session, [...exercises, bench]), []);
  });

  it('when replacing the middle exercise, then order, settings and interval duration are preserved', () => {
    const updated = core.replaceSessionExercise(session, bank, 1, 'row');
    assert.deepEqual(updated.exercises, [exercises[0], row, exercises[2]]);
    assert.equal(updated.params, params);
    assert.equal(core.summarizeGeneratedSession(params, updated.exercises).totalSeconds, 280);
    assert.equal(session.exercises[1].id, 'b');
    assert.deepEqual(core.exerciseAlternatives(updated, bank), [exercises[1]]);
  });

  it('when the choice is unavailable or already used, then the workout stays unchanged', () => {
    for (const id of ['bench', 'a', 'unknown']) {
      assert.equal(core.replaceSessionExercise(session, bank, 1, id), session);
    }
    assert.equal(core.replaceSessionExercise(session, bank, 3, 'row'), session);
  });
});
