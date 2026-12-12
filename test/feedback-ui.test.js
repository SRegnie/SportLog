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
      feedbackError: { hidden: true }, closeFeedback() { closed = true; },
      t: key => key
    };
    vm.runInNewContext(source.slice(source.indexOf('function submitFeedback('), source.indexOf('\n}', source.indexOf('function submitFeedback(')) + 2), context);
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
