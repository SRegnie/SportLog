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

    it('stores the given category', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(['Pompes'], () => 'x');
      const result = core.addExercise(bank, 'Burpees', () => 'y', 'Cardio / conditionnement');
      assert.equal(result.exercises.find((e) => e.name === 'Burpees').category, 'Cardio / conditionnement');
    });

    it('falls back to the unclassified category when none is given', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(['Pompes'], () => 'x');
      const result = core.addExercise(bank, 'Burpees', () => 'y');
      assert.equal(result.exercises.find((e) => e.name === 'Burpees').category, core.UNCLASSIFIED_CATEGORY);
    });
  });

  describe('changing the category of an exercise', () => {
    it('updates only the target exercise', () => {
      if (!core) return notImplemented();
      const bank = [
        { id: 'a', name: 'Pompes', category: 'Pectoraux' },
        { id: 'b', name: 'Squats', category: 'Quadriceps' },
      ];
      const result = core.setExerciseCategory(bank, 'a', 'Épaules');
      assert.equal(result[0].category, 'Épaules');
      assert.equal(result[1].category, 'Quadriceps');
    });

    it('leaves the list unchanged when the id does not exist', () => {
      if (!core) return notImplemented();
      const bank = [{ id: 'a', name: 'Pompes', category: 'Pectoraux' }];
      const result = core.setExerciseCategory(bank, 'unknown', 'Épaules');
      assert.equal(result[0].category, 'Pectoraux');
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
    it('provides pre-filled categorized exercises with ids', () => {
      if (!core) return notImplemented();
      const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id');
      assert.ok(bank.length > 100);
      assert.deepEqual(bank[0], {
        id: 'id',
        name: core.DEFAULT_EXERCISES[0].name,
        category: core.DEFAULT_EXERCISES[0].category,
      });
    });

    it('only uses known categories and unique names', () => {
      if (!core) return notImplemented();
      const known = [...core.EXERCISE_CATEGORIES, core.UNCLASSIFIED_CATEGORY];
      const names = new Set();
      for (const { name, category } of core.DEFAULT_EXERCISES) {
        assert.ok(known.includes(category), `unknown category for ${name}: ${category}`);
        assert.ok(!names.has(name.toLowerCase()), `duplicate name: ${name}`);
        names.add(name.toLowerCase());
      }
    });
  });
});

describe('exercise categories', () => {
  it('exposes the fixed list of categories', () => {
    if (!core) return notImplemented();
    assert.ok(core.EXERCISE_CATEGORIES.length >= 10);
    assert.equal(core.EXERCISE_CATEGORIES.includes('Abdominaux / sangle abdominale'), true);
    assert.equal(core.EXERCISE_CATEGORIES.includes('Triceps'), true);
  });

  it('has a dedicated unclassified category', () => {
    if (!core) return notImplemented();
    assert.equal(core.UNCLASSIFIED_CATEGORY, 'Non classé');
  });
});

describe('migrating the exercise bank to categories', () => {
  it('gives the unclassified category to exercises without one', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pompes' }];
    const result = core.normalizeExercises(bank);
    assert.equal(result[0].category, core.UNCLASSIFIED_CATEGORY);
  });

  it('keeps an existing known category', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pompes', category: 'Pectoraux' }];
    const result = core.normalizeExercises(bank);
    assert.equal(result[0].category, 'Pectoraux');
  });

  it('replaces an unknown category by the unclassified one', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pompes', category: 'Inconnu' }];
    const result = core.normalizeExercises(bank);
    assert.equal(result[0].category, core.UNCLASSIFIED_CATEGORY);
  });

  it('does not mutate the original list', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pompes' }];
    core.normalizeExercises(bank);
    assert.equal(bank[0].category, undefined);
  });
});

describe('restoring the default exercises', () => {
  const defaults = [
    { name: 'Pompes / à genou', category: 'Épaules' },
    { name: 'Corde à sauter', category: 'Cardio / conditionnement' },
  ];
  const idGenerator = () => {
    let n = 0;
    return () => `n${n++}`;
  };

  it('adds the missing default exercises with their category', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Squats', category: 'Quadriceps' }];
    const result = core.mergeExerciseBank(bank, defaults, idGenerator());
    assert.deepEqual(result.map((e) => e.name), ['Squats', 'Pompes / à genou', 'Corde à sauter']);
    const added = result.find((e) => e.name === 'Corde à sauter');
    assert.equal(added.category, 'Cardio / conditionnement');
    assert.equal(added.id, 'n1');
  });

  it('does not duplicate an existing exercise ignoring case and accents', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'corde a sauter', category: core.UNCLASSIFIED_CATEGORY }];
    const result = core.mergeExerciseBank(bank, defaults, idGenerator());
    assert.deepEqual(result.map((e) => e.name), ['corde a sauter', 'Pompes / à genou']);
  });

  it('keeps the ids of existing exercises', () => {
    if (!core) return notImplemented();
    const bank = [
      { id: 'a', name: 'Pompes / à genou', category: 'Épaules' },
      { id: 'b', name: 'Corde à sauter', category: 'Cardio / conditionnement' },
    ];
    const result = core.mergeExerciseBank(bank, defaults, idGenerator());
    assert.deepEqual(result.map((e) => e.id), ['a', 'b']);
  });

  it('does not mutate the original list', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Squats', category: 'Quadriceps' }];
    core.mergeExerciseBank(bank, defaults, idGenerator());
    assert.equal(bank.length, 1);
  });
});

describe('upgrading a legacy uncategorized bank', () => {
  const defaults = [
    { name: 'Burpees', category: 'Cardio / conditionnement' },
    { name: 'Planche', category: 'Abdominaux / sangle abdominale' },
  ];

  it('brings in the default exercises and keeps uncategorized extras', () => {
    if (!core) return notImplemented();
    const bank = [
      { id: 'a', name: 'Burpees' },
      { id: 'b', name: 'Exo maison' },
    ];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    const names = result.map((e) => e.name);
    assert.ok(names.includes('Burpees'));
    assert.ok(names.includes('Planche'));
    assert.ok(names.includes('Exo maison'));
    assert.equal(result.find((e) => e.name === 'Planche').category, 'Abdominaux / sangle abdominale');
    assert.equal(result.find((e) => e.name === 'Exo maison').category, core.UNCLASSIFIED_CATEGORY);
  });

  it('does not duplicate legacy exercises matching a default ignoring case and accents', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'burpees' }];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.equal(result.filter((e) => e.name.toLowerCase() === 'burpees').length, 1);
  });

  it('leaves an already categorized bank untouched apart from normalization', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pompes', category: 'Pectoraux' }];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.deepEqual(result, bank);
  });
});

describe('grouping exercises by category', () => {
  const bank = [
    { id: '1', name: 'Squats', category: 'Quadriceps' },
    { id: '2', name: 'Pompes', category: 'Pectoraux' },
    { id: '3', name: 'Corde à sauter', category: 'Cardio / conditionnement' },
    { id: '4', name: 'Burpees', category: 'Cardio / conditionnement' },
    { id: '5', name: 'Exo maison', category: core.UNCLASSIFIED_CATEGORY },
  ];

  it('returns one group per used category, sorted A to Z', () => {
    if (!core) return notImplemented();
    const result = core.groupByCategory(bank);
    assert.deepEqual(
      result.map((g) => g.category),
      ['Cardio / conditionnement', 'Pectoraux', 'Quadriceps', core.UNCLASSIFIED_CATEGORY]
    );
  });

  it('sorts exercises alphabetically inside each group', () => {
    if (!core) return notImplemented();
    const cardio = core.groupByCategory(bank).find((g) => g.category === 'Cardio / conditionnement');
    assert.deepEqual(cardio.exercises.map((e) => e.name), ['Burpees', 'Corde à sauter']);
  });

  it('always puts the unclassified group last', () => {
    if (!core) return notImplemented();
    const result = core.groupByCategory(bank);
    assert.equal(result[result.length - 1].category, core.UNCLASSIFIED_CATEGORY);
  });

  it('omits empty categories', () => {
    if (!core) return notImplemented();
    const categories = core.groupByCategory(bank).map((g) => g.category);
    assert.equal(categories.includes('Biceps'), false);
  });
});

describe('filtering exercises by name', () => {
  const bank = [
    { id: '1', name: 'Pompes / à genou', category: 'Pectoraux' },
    { id: '2', name: 'Élévations latérales', category: 'Épaules' },
    { id: '3', name: 'Squats sumo', category: 'Adducteurs' },
  ];

  it('matches ignoring case', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.filterExercises(bank, 'POMPES').map((e) => e.id), ['1']);
  });

  it('matches ignoring accents', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.filterExercises(bank, 'elevations').map((e) => e.id), ['2']);
  });

  it('matches a fragment of the name', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.filterExercises(bank, 'sumo').map((e) => e.id), ['3']);
  });

  it('returns nothing when no name matches', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.filterExercises(bank, 'zzz'), []);
  });

  it('returns everything for an empty query', () => {
    if (!core) return notImplemented();
    assert.equal(core.filterExercises(bank, '   ').length, 3);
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
