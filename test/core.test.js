const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

let core;
try {
  core = require('../core.js');
} catch (error) {
  core = null;
}

const notImplemented = () => assert.ok(core, 'core.js is not implemented yet');

const validPayload = {
  date: '2025-12-09',
  number: 12,
  rounds: 6,
  duration: 45,
  workTime: 40,
  restTime: 20,
  exercises: ['ex1', 'ex2'],
};

describe('session validation', () => {
  it('accepts a complete session payload', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateSession(validPayload), []);
  });

  it('rejects a session without a date', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, date: '' }).includes('MISSING_DATE'));
  });

  it('rejects a session with a session number below 1', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, number: 0 }).includes('INVALID_NUMBER'));
  });

  it('rejects a session with a non-numeric session number', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, number: NaN }).includes('INVALID_NUMBER'));
  });

  it('rejects a session with fewer than 1 round', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, rounds: 0 }).includes('INVALID_ROUNDS'));
  });

  it('rejects a session with a duration below 1 minute', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, duration: 0 }).includes('INVALID_DURATION'));
  });

  it('rejects a session with work time below 1 second', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, workTime: 0 }).includes('INVALID_WORK'));
  });

  it('rejects a session with negative rest time', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, restTime: -5 }).includes('INVALID_REST'));
  });

  it('accepts a session with zero rest time', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateSession({ ...validPayload, restTime: 0 }), []);
  });

  it('rejects a session with no exercise selected', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateSession({ ...validPayload, exercises: [] }).includes('NO_EXERCISES'));
  });
});

describe('session numbering', () => {
  it('starts at 1 when there is no session yet', () => {
    if (!core) return notImplemented();
    assert.equal(core.nextSessionNumber([]), 1);
  });

  it('continues after the highest session number', () => {
    if (!core) return notImplemented();
    const sessions = [{ number: 4 }, { number: 9 }, { number: 2 }];
    assert.equal(core.nextSessionNumber(sessions), 10);
  });
});

describe('adding a session', () => {
  it('appends the session with the given id', () => {
    if (!core) return notImplemented();
    const result = core.addSession([], validPayload, 'id1');
    assert.equal(result.length, 1);
    assert.equal(result[0].id, 'id1');
    assert.equal(result[0].number, 12);
  });

  it('keeps existing sessions', () => {
    if (!core) return notImplemented();
    const existing = [{ id: 'id0', number: 1 }];
    const result = core.addSession(existing, validPayload, 'id1');
    assert.equal(result.length, 2);
    assert.equal(result[0].id, 'id0');
  });

  it('does not mutate the original list', () => {
    if (!core) return notImplemented();
    const existing = [{ id: 'id0', number: 1 }];
    core.addSession(existing, validPayload, 'id1');
    assert.equal(existing.length, 1);
  });
});

describe('updating a session', () => {
  const sessions = [
    { id: 'a', number: 1, rounds: 5 },
    { id: 'b', number: 2, rounds: 8 },
  ];

  it('replaces the matching session and keeps its id', () => {
    if (!core) return notImplemented();
    const result = core.updateSession(sessions, 'a', { ...validPayload, number: 1 });
    assert.equal(result.length, 2);
    assert.equal(result[0].id, 'a');
    assert.equal(result[0].rounds, 6);
  });

  it('leaves other sessions untouched', () => {
    if (!core) return notImplemented();
    const result = core.updateSession(sessions, 'a', validPayload);
    assert.equal(result[1].rounds, 8);
  });

  it('returns the list unchanged when the id does not exist', () => {
    if (!core) return notImplemented();
    const result = core.updateSession(sessions, 'unknown', validPayload);
    assert.equal(result.length, 2);
    assert.equal(result[0].rounds, 5);
  });
});

describe('deleting a session', () => {
  it('removes only the target session', () => {
    if (!core) return notImplemented();
    const sessions = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const result = core.deleteSession(sessions, 'b');
    assert.deepEqual(result.map((s) => s.id), ['a', 'c']);
  });
});

describe('sorting sessions for display', () => {
  it('shows the most recent date first', () => {
    if (!core) return notImplemented();
    const sessions = [{ date: '2025-12-01', number: 3 }, { date: '2025-12-09', number: 1 }];
    const result = core.sortSessions(sessions);
    assert.equal(result[0].date, '2025-12-09');
  });

  it('breaks date ties by highest session number first', () => {
    if (!core) return notImplemented();
    const sessions = [
      { date: '2025-12-09', number: 3 },
      { date: '2025-12-09', number: 7 },
    ];
    const result = core.sortSessions(sessions);
    assert.equal(result[0].number, 7);
  });
});

describe('exercise bank', () => {
  describe('adding an exercise', () => {
    it('inserts it sorted alphabetically', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(['Squats', 'Pompes'], () => 'x');
      const result = core.addExercise(bank, 'Burpees', () => 'y');
      assert.deepEqual(result.exercises.map((e) => e.name), ['Burpees', 'Pompes', 'Squats']);
    });

    it('rejects a duplicate name ignoring case and surrounding spaces', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(['Pompes'], () => 'x');
      assert.equal(core.addExercise(bank, '  pompes  ', () => 'y').error, 'DUPLICATE');
    });
  });

  describe('renaming an exercise', () => {
    it('applies the new trimmed name', () => {
      if (!core) return notImplemented();
      const bank = [{ id: 'a', name: 'Pompes' }];
      const result = core.renameExercise(bank, 'a', ' Pompes larges ');
      assert.equal(result.exercises[0].name, 'Pompes larges');
    });

    it('rejects an empty name', () => {
      if (!core) return notImplemented();
      assert.equal(core.renameExercise([{ id: 'a', name: 'Pompes' }], 'a', '   ').error, 'EMPTY_NAME');
    });
  });

  describe('deleting an exercise', () => {
    it('removes only the target exercise', () => {
      if (!core) return notImplemented();
      const bank = [{ id: 'a', name: 'Pompes' }, { id: 'b', name: 'Squats' }];
      const result = core.deleteExercise(bank, 'a');
      assert.deepEqual(result.map((e) => e.id), ['b']);
    });
  });

  describe('default bank', () => {
    it('provides twenty pre-filled exercises with ids', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(core.DEFAULT_EXERCISE_NAMES, () => 'id');
      assert.equal(bank.length, 20);
      assert.deepEqual(bank[0], { id: 'id', name: core.DEFAULT_EXERCISE_NAMES[0] });
    });
  });
});

describe('display formatting', () => {
  it('formats rest time in seconds below one minute', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatRest(45), '45 s');
  });

  it('formats rest time in whole minutes', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatRest(60), '1 min');
  });

  it('formats rest time in minutes and seconds', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatRest(90), '1 min 30 s');
  });

  it('formats the session date in French without ISO format', () => {
    if (!core) return notImplemented();
    const formatted = core.formatDate('2025-12-09');
    assert.ok(formatted.includes('2025'));
    assert.ok(!/^\d{4}-\d{2}-\d{2}$/.test(formatted));
  });
});

describe('local storage', () => {
  const fakeStorage = () => {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
    };
  };

  it('returns the fallback value when the key is missing', () => {
    if (!core) return notImplemented();
    const store = core.createStorage(fakeStorage());
    assert.deepEqual(store.load('sessions', []), []);
  });

  it('returns the stored value after saving it', () => {
    if (!core) return notImplemented();
    const store = core.createStorage(fakeStorage());
    store.save('sessions', [{ id: 'a' }]);
    assert.deepEqual(store.load('sessions', []), [{ id: 'a' }]);
  });

  it('returns the fallback value when stored data is corrupted', () => {
    if (!core) return notImplemented();
    const raw = fakeStorage();
    raw.setItem('sessions', 'not-json');
    const store = core.createStorage(raw);
    assert.deepEqual(store.load('sessions', []), []);
  });

  it('returns the fallback value when stored data is not an array', () => {
    if (!core) return notImplemented();
    const raw = fakeStorage();
    raw.setItem('sessions', '{"oops":true}');
    const store = core.createStorage(raw);
    assert.deepEqual(store.load('sessions', []), []);
  });

  it('tells whether a key exists before reading it', () => {
    if (!core) return notImplemented();
    const store = core.createStorage(fakeStorage());
    assert.equal(store.has('exercises'), false);
    store.save('exercises', []);
    assert.equal(store.has('exercises'), true);
  });
});
