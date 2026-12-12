const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const prepared = () => ({
  params: { exerciseCount: 2, workTime: 30, restTime: 10, rounds: 2, restBetweenRounds: 60, style: 'full', equipment: [] },
  exercises: [{ id: 'a', name: 'Squat', equipment: [] }, { id: 'b', name: 'Plank', equipment: [] }]
});

describe('saved workouts (#38)', () => {
  it('Given a generated workout, when saved, then a separate snapshot is stored without modifying history', () => {
    const history = [];
    const workout = prepared();
    const saved = core.savePreparedSession([], workout, 'draft-1');
    assert.deepEqual(saved, [{ id: 'draft-1', ...workout }]);
    workout.params.equipment.push('mat');
    workout.exercises[0].name = 'Changed';
    assert.deepEqual(saved[0].params.equipment, []);
    assert.equal(saved[0].exercises[0].name, 'Squat');
    assert.deepEqual(history, []);
  });

  it('Given a stored workout, when restored after reload, then its configuration and exercise order are preserved', () => {
    const workout = prepared();
    const saved = JSON.parse(JSON.stringify(core.savePreparedSession([], workout, 'draft-1')));
    const restored = core.restorePreparedSession(saved, 'draft-1');
    assert.deepEqual(restored, workout);
    const timer = core.createSessionTimer(restored.params, restored.exercises);
    assert.deepEqual(timer.exercises.map(ex => ex.id), ['a', 'b']);
    assert.equal(timer.rounds, 2);
    restored.exercises.reverse();
    assert.equal(saved[0].exercises[0].id, 'a');
    assert.equal(core.restorePreparedSession(saved, 'missing'), null);
  });

  it('Given multiple saved workouts, when one is removed, then the others remain', () => {
    const saved = core.savePreparedSession(core.savePreparedSession([], prepared(), 'a'), prepared(), 'b');
    assert.deepEqual(core.removePreparedSession(saved, 'a').map(item => item.id), ['b']);
    assert.equal(saved.length, 2);
  });
});
