const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../core.js');

function renderHistory(lang, feedback) {
  const list = { children: [], appendChild(card) { this.children.push(card); } };
  const empty = { classList: { toggle() {} } };
  const source = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
  const start = source.indexOf('function renderSessions() {');
  const end = source.indexOf('\nfunction buildGroup(', start);
  const sessions = [
    { feedback, id: 'a', number: 28, date: '2026-12-12', rounds: 4, duration: 24, workTime: 30, restTime: 15, exercises: ['a'], source: { type: 'saved', id: 'template', number: 14 } },
    { id: 'b', number: 27, date: '2026-12-11', rounds: 3, duration: 18, workTime: 30, restTime: 10, exercises: ['a'], source: { type: 'random' } },
  ];
  vm.runInNewContext(source.slice(start, end) + '\nrenderSessions();', {
    core, lang, sessions, t: (key, vars) => core.translate(lang, key, vars),
    exerciseName: () => 'Squat',
    document: { getElementById: id => id === 'sessions-list' ? list : empty, createElement: () => ({}) }
  });
  return list.children.map(card => card.innerHTML);
}

describe('history date-first layout (#38)', () => {
  for (const lang of ['fr', 'en']) {
    it('Given saved and random workouts in ' + lang + ', when history is rendered, then date is the heading and only the number is on the right', () => {
      const cards = renderHistory(lang);
      for (const [index, number] of [28, 27].entries()) {
        const date = core.formatDate(index === 0 ? '2026-12-12' : '2026-12-11', lang);
        const header = cards[index].match(/<div class="card-header">([\s\S]*?)<\/div>/)[1];
        assert.match(header, /<h3 class="card-title">/);
        assert.ok(header.includes('>' + date + '</h3>'));
        assert.match(header, new RegExp('<span[^>]*>#' + number + '</span>'));
        assert.ok(header.indexOf(date) < header.indexOf('#' + number));
      }
      assert.ok(cards[0].includes(core.sessionSourceLabel({ source: { type: 'saved', number: 14 } }, lang)));
      assert.ok(cards[1].includes(core.sessionSourceLabel({ source: { type: 'random' } }, lang)));
    });
  }
});

describe('feedback in history (#40)', () => {
  for (const lang of ['fr', 'en']) {
    it('Given a legacy workout, when history opens in ' + lang + ', then feedback can be added', () => {
      assert.match(renderHistory(lang)[0], lang === 'fr' ? /Ajouter mon ressenti/ : /Add feedback/);
    });

    it('Given four answers in ' + lang + ', when displayed, then values are emphasized together without forced breaks', () => {
      const [card] = renderHistory(lang, { difficulty: 1, fatigue: 2, satisfaction: 5, pain: { present: false } });
      const summary = card.split('class="feedback-summary">')[1].split('class="card-actions"')[0];
      assert.deepEqual(summary.match(/<b>[^<]+<\/b>/g),
        ['<b>1/5</b>', '<b>2/5</b>', '<b>5/5</b>', lang === 'fr' ? '<b>Non</b>' : '<b>No</b>']);
      assert.doesNotMatch(summary, /<br| · /);
    });

    it('Given saved feedback, when viewed in ' + lang + ', then values are localized and long comments are expandable plain text', () => {
      const comment = '<img src=x>' + 'a'.repeat(200);
      const [card, other] = renderHistory(lang, { fatigue: 4, pain: { present: true, zones: ['knees'] }, comment });
      assert.match(card, /4\/5/);
      assert.match(card, lang === 'fr' ? /Genoux/ : /Knees/);
      assert.match(card, /<details/);
      assert.ok(card.includes('&lt;img src=x&gt;'));
      assert.ok(!card.includes('<img'));
      assert.ok(!other.includes('4/5'));
    });
  }
});
