const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const params = { rounds: 2, workTime: 10, restTime: 5, restBetweenRounds: 15 };
const exercises = [{ id: 'a' }, { id: 'b' }];
const start = (settings = params) => core.startTimer(core.createSessionTimer(settings, exercises), 0);

describe('guided session (#37)', () => {
  it('starts on the first exercise and follows the exact circuit sequence', () => {
    let state = start();
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    assert.deepEqual([state.phase, state.round, state.exerciseIndex], ['work', 1, 0]);
    for (const [time, phase, round, index] of [
      [10000, 'rest', 1, 0], [15000, 'work', 1, 1],
      [25000, 'roundRest', 1, 1], [40000, 'work', 2, 0],
      [50000, 'rest', 2, 0], [55000, 'work', 2, 1],
    ]) {
      state = core.tickTimer(state, time).state;
      assert.deepEqual([state.phase, state.round, state.exerciseIndex], [phase, round, index]);
    }
    const result = core.tickTimer(state, 65000);
    assert.equal(result.state.status, core.TIMER_STATUS.FINISHED);
    assert.ok(result.events.includes('finish'));
    assert.equal(core.summarizeGeneratedSession(params, exercises).totalSeconds, 65);
    assert.deepEqual(core.tickTimer(result.state, 70000).events, []);
  });

  it('skips zero-length rests and catches up after delayed ticks', () => {
    const state = start({ ...params, restTime: 0, restBetweenRounds: 0 });
    const result = core.tickTimer(state, 31000);
    assert.deepEqual([result.state.phase, result.state.round, result.state.exerciseIndex, result.state.remaining], ['work', 2, 1, 9000]);
    assert.equal(core.tickTimer(result.state, 40000).state.status, core.TIMER_STATUS.FINISHED);
  });

  it('preserves the current exercise and remaining time across pause and resume', () => {
    const paused = core.pauseTimer(start(), 4000);
    assert.equal(paused.remaining, 6000);
    assert.equal(core.tickTimer(paused, 30000).state, paused);
    const resumed = core.resumeTimer(paused, 30000);
    assert.equal(core.tickTimer(resumed, 35000).state.remaining, 1000);
    assert.equal(core.tickTimer(resumed, 36000).state.phase, 'rest');
  });

  it('does not log an unfinished session and logs a completed session only once', () => {
    const running = start();
    const history = [];
    assert.equal(core.recordCompletedSession(history, running, 'run-1', '2026-12-11'), history);
    const finished = core.tickTimer(running, 65000).state;
    const logged = core.recordCompletedSession(history, finished, 'run-1', '2026-12-11');
    assert.equal(logged.length, 1);
    assert.deepEqual(logged[0].exercises, ['a', 'b']);
    assert.equal(logged[0].duration, 2);
    assert.equal(core.recordCompletedSession(logged, finished, 'run-1', '2026-12-11'), logged);
  });

  it('does not log an abandoned session', () => {
    const abandoned = core.abandonSessionTimer(start());
    assert.equal(core.tickTimer(abandoned, 90000).state, abandoned);
    const history = [];
    assert.equal(core.recordCompletedSession(history, abandoned, 'run-2', '2026-12-11'), history);
  });
});
