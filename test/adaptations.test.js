const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const bank = [
  { id: 'jump', name: 'Saut sur box', equipment: [['banc']] },
  { id: 'step', name: 'Step-ups', equipment: [['banc']] },
  { id: 'squat', name: 'Squats', equipment: [] },
  { id: 'other', name: 'Dead bugs', equipment: [] },
];
const session = (equipment = []) => ({ params: { equipment }, exercises: [bank[0], bank[3]] });

describe('exercise adaptations', () => {
  it('offers only explicitly mapped, compatible alternatives', () => {
    assert.deepEqual(core.exerciseAdaptations(session(), bank, 0).map(e => e.id), ['squat']);
    assert.deepEqual(core.exerciseAdaptations(session(['banc']), bank, 0).map(e => e.id), ['step', 'squat']);
  });
  it('returns no invented alternatives for unknown exercises or invalid positions', () => {
    assert.deepEqual(core.exerciseAdaptations(session(), bank, 1), []);
    assert.deepEqual(core.exerciseAdaptations(session(), bank, 9), []);
  });
  it('replaces only the selected exercise without mutating the session', () => {
    const original = session();
    const updated = core.adaptSessionExercise(original, bank, 0, 'squat');
    assert.deepEqual(updated.exercises, [bank[2], bank[3]]);
    assert.equal(updated.params, original.params);
    assert.equal(original.exercises[0], bank[0]);
  });
  it('rejects incompatible, unrelated, missing and already used alternatives', () => {
    const original = session();
    for (const id of ['step', 'other', 'missing']) {
      assert.equal(core.adaptSessionExercise(original, bank, 0, id), original);
    }
    const used = { ...original, exercises: [bank[0], bank[2]] };
    assert.deepEqual(core.exerciseAdaptations(used, bank, 0), []);
    assert.equal(core.adaptSessionExercise(used, bank, 0, 'squat'), used);
  });
  it('does not reintroduce deleted catalog entries', () => {
    assert.deepEqual(core.exerciseAdaptations(session(), [bank[0]], 0), []);
  });
});
