const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

describe('HIIT presets', () => {
  it('keeps PDF numbers, order, video and timer defaults', () => {
    const items = core.hiitPresets();
    assert.deepEqual(items.map(item => item.number), [1,2,3,4,5,6,7,8,9,10,11,12]);
    assert.deepEqual(items.map(item => item.exercises?.length), [9,8,undefined,8,8,8,8,9,8,8,8,8]);
    assert.match(items[2].video, /ttkq49P_7ds/);
    assert.equal(core.restorePreparedSession(items, "hiit-3"), null);
    assert.equal(items[0].exercises[8].name, 'Dips sur banc');
    for (const item of items.filter(item => !item.video)) {
      assert.deepEqual(core.validateGeneratorParams(item.params), []);
      const { rounds, workTime, restTime } = item.params;
      assert.deepEqual([rounds, workTime, restTime], [3,25,10]);
      assert.ok(item.exercises.every(ex => ex.name && ex.nameEn));
    }
  });

  it('isolates personal numbers and preserves the HIIT source through the timer', () => {
    const items = core.hiitPresets();
    const session = core.restorePreparedSession(items, 'hiit-7');
    session.params.rounds = 5;
    assert.equal(items[6].params.rounds, 3);
    const timer = core.createSessionTimer(session.params, session.exercises, session.source);
    assert.equal(core.sessionSourceLabel(timer, 'fr'), 'HIIT #7');
    assert.equal(core.sessionSourceLabel({source:{type:'saved',number:7}}, 'fr'), 'Séance #7');
    assert.equal(core.savePreparedSession([], session, 'mine', [timer])[0].number, 1);
  });
});
