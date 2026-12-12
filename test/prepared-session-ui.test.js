const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../core.js');

class Element {
  constructor(tag) {
    this.tagName = tag;
    this.children = [];
    this.listeners = {};
    this.classList = { toggle() {} };
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.append(child); }
  replaceChildren() { this.children = []; }
  addEventListener(event, handler) { this.listeners[event] = handler; }
}

function renderSavedWorkout(lang) {
  const section = new Element('section');
  const list = new Element('div');
  const source = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
  const start = source.indexOf('function renderPreparedSessions() {');
  const end = source.indexOf('\nfunction resetGeneratorView()', start);
  const context = {
    core, lang, t: (key, vars) => core.translate(lang, key, vars),
    generatedSession: null, sessionTimer: null,
    preparedSessions: [{ id: 'a', number: 7, params: { style: 'full', rounds: 2, workTime: 30, restTime: 10, restBetweenRounds: 60 },
      exercises: [{ name: 'Squat', id: 's' }, { name: 'Planche', nameEn: 'Plank', id: 'p' }] }],
    document: {
      getElementById: id => id === 'prepared-list' ? list : section,
      createElement: tag => new Element(tag)
    }
  };
  vm.runInNewContext(source.slice(start, end) + '\nrenderPreparedSessions();', context);
  return list.children[0];
}

describe('compact saved workout list (#38)', () => {
  it('Given French or English, when the list is shown, then the saved workouts heading is localized', () => {
    assert.equal(core.translate('fr', 'prepared.title'), 'Séances enregistrées');
    assert.equal(core.translate('en', 'prepared.title'), 'Saved workouts');
  });
  it('Given a saved workout, when rendered, then its native disclosure is collapsed and actions are outside the summary', () => {
    const card = renderSavedWorkout('fr');
    assert.equal(card.tagName, 'details');
    assert.notEqual(card.open, true);
    assert.equal(card.children[0].tagName, 'summary');
    assert.match(card.children[0].children.map(c => c.textContent).join(' '), /^#7 · /);
    assert.match(card.children[0].children.map(c => c.textContent).join(' '), /2 ex\./);
    const buttons = card.children.slice(1).flatMap(c => c.children).filter(c => c.tagName === 'button');
    assert.equal(buttons.length, 2);
    assert.equal(card.children[0].children.some(c => c.tagName === 'button'), false);
  });
});

describe('saved workout exercise sequence (#38)', () => {
  for (const [lang, names] of [['fr', ['Squat', 'Planche']], ['en', ['Squat', 'Plank']]]) {
    it('Given a saved workout in ' + lang + ', when rendered, then exercises form an ordered list in their original sequence', () => {
      const card = renderSavedWorkout(lang);
      const sequence = card.children[1].children[0];
      assert.equal(sequence.tagName, 'ol');
      assert.deepEqual(sequence.children.map(item => item.tagName), ['li', 'li']);
      assert.deepEqual(sequence.children.map(item => item.textContent), names);
    });
  }
});
