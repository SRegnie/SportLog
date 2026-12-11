const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../core.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const form = html.match(/<form id="generator-form">([\s\S]*?)<\/form>/)[1];
const app = read('app.js');

describe('session configuration (#33)', () => {
  it('keeps focus, equipment, rounds and exercise count visible while advanced timing is collapsed', () => {
    const advanced = form.match(/<details id="generator-advanced"[^>]*>([\s\S]*?)<\/details>/);
    assert.ok(advanced, 'advanced timing disclosure is missing');
    assert.doesNotMatch(advanced[0].split('>')[0], /\bopen\b/);
    const essentials = form.replace(advanced[0], '');
    for (const id of ['g-style', 'g-eq-picker', 'g-rounds', 'g-count']) {
      assert.ok(essentials.includes('id="' + id + '"'), id);
    }
    for (const id of ['g-work', 'g-rest', 'g-round-rest']) {
      assert.ok(advanced[1].includes('id="' + id + '"'), id);
    }
  });

  it('provides a localized label for the advanced settings and a review action', () => {
    assert.match(form, /data-i18n="form\.advanced"/);
    for (const lang of ['fr', 'en']) {
      assert.ok(core.TRANSLATIONS[lang]['form.advanced']);
      assert.ok(core.TRANSLATIONS[lang]['form.generate']);
    }
  });

  it('reviews a valid generated session without writing to history', () => {
    const source = app.slice(app.indexOf('function generateSession(params)'), app.indexOf('let sessionTimer = null;', app.indexOf('function generateSession(params)')));
    const params = { exerciseCount: 2, workTime: 30, restTime: 10, rounds: 2, restBetweenRounds: 30, style: 'full', equipment: [] };
    const exercises = [{ id: 'a' }, { id: 'b' }];
    let reviewed = false;
    const context = {
      core: { validateGeneratorParams: core.validateGeneratorParams, generateSessionExercises: () => exercises },
      exercises, params, generatedSession: null,
      renderGeneratedSession: () => { reviewed = true; },
      storage: { save: () => assert.fail('generation must not write history') },
      showToast: () => assert.fail('valid settings must not show an error'),
    };
    vm.runInNewContext(source + '\n generateSession(params);', context);
    assert.equal(reviewed, true);
    assert.equal(context.generatedSession.params, params);
    assert.equal(context.generatedSession.exercises, exercises);
  });
});
