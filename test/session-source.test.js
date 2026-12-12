const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const workout = {
  params: { rounds: 1, workTime: 10, restTime: 0, restBetweenRounds: 0, exerciseCount: 2, style: 'full', equipment: [] },
  exercises: [{ id: 'a' }, { id: 'b' }]
};
function complete(session, history = [], id = 'run') {
  const started = core.startTimer(core.createSessionTimer(session.params, session.exercises, session.source), 0);
  const finished = core.tickTimer(started, 20000).state;
  return core.recordCompletedSession(history, finished, id, '2026-12-12');
}
describe('workout provenance (#38)', () => {
  it('Given a saved workout #14, when completed, then its stable ID and number are recorded independently of the history entry number', () => {
    const saved = [{ id: 'template-14', number: 14, ...workout }];
    const restored = core.restorePreparedSession(saved, 'template-14');
    const history = complete(restored);
    assert.deepEqual(history[0].source, { type: 'saved', id: 'template-14', number: 14 });
    assert.equal(history[0].number, 1);
    assert.equal(core.sessionSourceLabel(history[0], 'fr'), 'Séance #14');
    assert.equal(core.sessionSourceLabel(history[0], 'en'), 'Workout #14');
    assert.deepEqual(JSON.parse(JSON.stringify(history))[0].source, history[0].source);
  });
  it('Given a workout generated on demand, when completed, then it is identified as random', () => {
    const history = complete(workout);
    assert.deepEqual(history[0].source, { type: 'random' });
    assert.equal(core.sessionSourceLabel(history[0], 'fr'), 'Aléatoire');
    assert.equal(core.sessionSourceLabel(history[0], 'en'), 'Random');
  });
  it('Given a legacy history entry, when displayed, then its unknown origin is not falsely classified as random', () => {
    assert.equal(core.sessionSourceLabel({}, 'fr'), '');
    assert.equal(core.sessionSourceLabel({}, 'en'), '');
  });
  it('Given a completed saved workout, when its template is deleted and a new one is saved, then the historical number is not reused', () => {
    const history = complete(core.restorePreparedSession([{ id: 'old', number: 14, ...workout }], 'old'));
    const saved = core.savePreparedSession([], workout, 'new', history);
    assert.equal(saved[0].number, 15);
    assert.equal(history[0].source.number, 14);
  });
});
