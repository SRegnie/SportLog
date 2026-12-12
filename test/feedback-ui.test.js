const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const core = require('../core.js');

const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');

describe('feedback editor (#40)', () => {
  it('Given a failed write, when retrying, then history changes only after storage succeeds', () => {
    const sessions = [{ id: 'a', feedback: { fatigue: 2 } }];
    let closed = false;
    const context = {
      core, sessions, STORE_SESSIONS: 'history', feedbackId: 'a',
      readFeedback: () => ({ fatigue: 4 }),
      storage: { save() { throw new Error('quota'); } },
      feedbackError: { hidden: true, dataset: {} }, closeFeedback() { closed = true; },
      t: key => key
    };
    const start = source.indexOf('function showFeedbackError(');
    vm.runInNewContext(source.slice(start, source.indexOf('\nbuildFeedbackForm();', start)), context);
    context.submitFeedback({ preventDefault() {} });
    assert.equal(context.sessions, sessions);
    assert.equal(context.feedbackError.hidden, false);
    assert.equal(closed, false);
    context.storage.save = () => {};
    context.submitFeedback({ preventDefault() {} });
    assert.equal(context.sessions[0].feedback.fatigue, 4);
    assert.equal(closed, true);
  });
});

describe('guided workout completion (#40)', () => {
  it('Given a failed workout write, when retry succeeds, then only the logged workout opens for feedback', () => {
    const workout = { id: 'run' };
    const opened = [];
    const context = {
      sessions: [], sessionRunId: 'run',
      saveCompletedSession: () => false,
      renderSessionRunner() {},
      closeSessionRunner() { context.sessionRunId = null; },
      openFeedback(session, completed) { opened.push([session, completed]); }
    };
    const start = source.indexOf('function finishSessionRunner(');
    vm.runInNewContext(source.slice(start, source.indexOf('function tickSessionRunner(', start)), context);
    context.finishSessionRunner();
    assert.deepEqual(opened, []);
    context.saveCompletedSession = () => { context.sessions.push(workout); return true; };
    context.finishSessionRunner();
    assert.deepEqual(opened, [[workout, true]]);
  });
});
