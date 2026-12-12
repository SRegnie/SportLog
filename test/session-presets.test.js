const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../core.js');

describe('session configuration without built-in presets (#34)', () => {
  it('given the configuration form, then built-in session presets are no longer displayed', () => {
    const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    assert.doesNotMatch(html, /g-session-preset/);
    assert.match(html, /id="g-style"/);
    assert.match(html, /id="g-equipment"/);
  });

  it('given the core API, then built-in session preset definitions are removed', () => {
    assert.equal(core.sessionPreset, undefined);
    assert.equal(core.SESSION_PRESET_IDS, undefined);
  });

  it('given saved workout restoration, then the shared generator settings remain available without a preset selector', () => {
    const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
    assert.doesNotMatch(app, /g-session-preset|syncSessionPreset|applySessionPreset/);
    assert.match(app, /applyGeneratorParams\(restored\.params\)/);
  });
});
