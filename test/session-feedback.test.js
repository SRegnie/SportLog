const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const workout = { id: 'run', number: 1, date: '2026-12-12', exercises: ['a'], source: { type: 'saved', id: 'template', number: 14 } };
const other = { ...workout, id: 'other', number: 2 };
const history = [workout, other];

describe('post-session feedback (#40)', () => {
  it('Given a logged workout, when partial feedback is saved, then only that workout is updated', () => {
    const result = core.saveSessionFeedback(history, 'run', { difficulty: 4, satisfaction: 5 });
    assert.equal(result.error, null);
    assert.deepEqual(result.sessions[0], { ...workout, feedback: { difficulty: 4, satisfaction: 5 } });
    assert.equal(result.sessions[1], other);
    assert.equal(workout.feedback, undefined);
  });

  it('Given an existing feedback, when edited, then the same record is updated without stale fields', () => {
    const saved = core.saveSessionFeedback(history, 'run', { difficulty: 4, pain: { present: true, zones: ['knees'], intensity: 3 } }).sessions;
    const updated = core.saveSessionFeedback(saved, 'run', { fatigue: 2, pain: { present: false, zones: ['knees'], intensity: 3 } });
    assert.deepEqual(updated.sessions[0].feedback, { fatigue: 2, pain: { present: false } });
    assert.equal(updated.sessions.length, 2);
  });

  it('Given pain is reported, when multiple areas are selected, then stable unique zone IDs and optional intensity are stored', () => {
    const result = core.saveSessionFeedback(history, 'run', { pain: { present: true, zones: ['shoulders', 'knees', 'knees'], intensity: 2 } });
    assert.deepEqual(result.sessions[0].feedback, { pain: { present: true, zones: ['shoulders', 'knees'], intensity: 2 } });
  });

  it('Given pain is not answered, when feedback is saved, then absence is not treated as No', () => {
    const result = core.saveSessionFeedback(history, 'run', { comment: '  Good workout  ', pain: { zones: ['knees'], intensity: 2 } });
    assert.deepEqual(result.sessions[0].feedback, { comment: 'Good workout' });
  });

  it('Given empty feedback, when saved, then no empty record is retained', () => {
    const saved = core.saveSessionFeedback(history, 'run', { difficulty: 4 }).sessions;
    const result = core.saveSessionFeedback(saved, 'run', { comment: '   ' });
    assert.deepEqual(result.sessions, history);
  });

  it('Given invalid feedback, when submitted, then existing history is preserved', () => {
    for (const payload of [{ difficulty: 0 }, { fatigue: 6 }, { satisfaction: 1.5 }, { difficulty: '3' }, { pain: { present: true, zones: ['unknown'] } }, { pain: { present: true, intensity: 0 } }, { pain: { present: 'yes' } }, { comment: 'x'.repeat(1001) }]) {
      const result = core.saveSessionFeedback(history, 'run', payload);
      assert.ok(result.error);
      assert.equal(result.sessions, history);
    }
  });

  it('Given an unknown workout ID, when feedback is saved, then no workout is created', () => {
    const result = core.saveSessionFeedback(history, 'missing', { difficulty: 3 });
    assert.ok(result.error);
    assert.equal(result.sessions, history);
  });

  it('Given feedback in local history, when serialized and loaded, then values survive unchanged', () => {
    const result = core.saveSessionFeedback(history, 'run', { difficulty: 1, fatigue: 5, pain: { present: false }, comment: '<b>literal</b>' });
    assert.deepEqual(JSON.parse(JSON.stringify(result.sessions)), result.sessions);
    assert.deepEqual(core.deleteSession(result.sessions, 'run'), [other]);
  });
});
