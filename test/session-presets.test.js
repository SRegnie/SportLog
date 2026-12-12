const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

describe('session presets (#34)', () => {
  it('given available presets, when selected, then all generator settings are valid and editable', () => {
    const ids = core.SESSION_PRESET_IDS;
    assert.ok(ids.length >= 2);
    for (const id of ids) {
      const params = core.sessionPreset(id);
      assert.deepEqual(core.validateGeneratorParams(params), []);
      for (const [field, options] of Object.entries(core.GENERATOR_OPTIONS)) {
        assert.ok(options.includes(params[field]), field);
      }
      assert.ok(core.translate('fr', 'form.sessionPreset.' + id));
      assert.ok(core.translate('en', 'form.sessionPreset.' + id));
    }
  });

  it('given a selected preset, when settings change, then selecting it again restores its original settings', () => {
    const id = core.SESSION_PRESET_IDS[0];
    const original = core.sessionPreset(id);
    const edited = core.sessionPreset(id);
    edited.rounds = 10;
    edited.equipment.push('halteres');
    assert.deepEqual(core.sessionPreset(id), original);
    assert.notEqual(edited.equipment, original.equipment);
  });

  it('given an unknown preset, when selected, then no settings are returned', () => {
    assert.equal(core.sessionPreset('unknown'), null);
    assert.equal(core.sessionPreset('constructor'), null);
  });
});
