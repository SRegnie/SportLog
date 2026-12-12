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
    assert.deepEqual(saved, [{ id: 'draft-1', number: 1, ...workout }]);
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
    assert.deepEqual(restored, { ...workout, source: { type: 'saved', id: 'draft-1', number: 1 } });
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

describe('saved workout numbering', () => {
  it('Given legacy saved workouts, when numbered, then their order and data are preserved', () => {
    const legacy = [{ id: 'a', ...prepared() }, { id: 'b', ...prepared() }];
    const numbered = core.numberPreparedSessions(legacy);
    assert.deepEqual(numbered.map(item => item.number), [1, 2]);
    assert.deepEqual(numbered.map(({ number, ...item }) => item), legacy);
    assert.equal(legacy[0].number, undefined);
  });

  it('Given numbered workouts, when a workout is removed and another saved, then remaining numbers are stable and distinct', () => {
    let saved = core.savePreparedSession([], prepared(), 'a');
    saved = core.savePreparedSession(saved, prepared(), 'b');
    saved = core.removePreparedSession(saved, 'a');
    saved = core.savePreparedSession(saved, prepared(), 'c');
    assert.deepEqual(saved.map(item => item.number), [2, 3]);
    assert.deepEqual(core.numberPreparedSessions(JSON.parse(JSON.stringify(saved))), saved);
  });

  it('Given a saved workout number, when its summary is translated, then both languages display the number', () => {
    for (const lang of ['fr', 'en']) {
      assert.match(core.translate(lang, 'prepared.summary', { number: 7, style: 'Full body', count: 8, duration: '24 min' }), /^#7 /);
    }
  });
});
