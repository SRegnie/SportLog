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
        nameEn: core.DEFAULT_EXERCISES[0].nameEn,
        category: core.DEFAULT_EXERCISES[0].category,
        equipment: [],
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
    const bank = [{ id: 'a', name: 'Pompes', category: 'Pectoraux', equipment: [] }];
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

describe('workout styles', () => {
  it('exposes the four selectable styles with their French label', () => {
    if (!core) return notImplemented();
    assert.deepEqual(Object.keys(core.SESSION_STYLES), ['upper', 'lower', 'core', 'full']);
    assert.equal(core.SESSION_STYLES.upper.label, 'Haut du corps');
    assert.equal(core.SESSION_STYLES.lower.label, 'Bas du corps');
    assert.equal(core.SESSION_STYLES.core.label, 'Core training');
    assert.equal(core.SESSION_STYLES.full.label, 'Full body');
  });

  it('maps each style to known exercise categories', () => {
    if (!core) return notImplemented();
    for (const style of Object.values(core.SESSION_STYLES)) {
      assert.ok(style.categories.length > 0);
      for (const category of style.categories) {
        assert.ok(
          core.EXERCISE_CATEGORIES.includes(category),
          `unknown category for style: ${category}`
        );
      }
    }
  });

  it('targets the upper body for the upper style and the legs for the lower style', () => {
    if (!core) return notImplemented();
    assert.ok(core.SESSION_STYLES.upper.categories.includes('Épaules'));
    assert.ok(core.SESSION_STYLES.upper.categories.includes('Biceps'));
    assert.ok(core.SESSION_STYLES.lower.categories.includes('Quadriceps'));
    assert.ok(core.SESSION_STYLES.lower.categories.includes('Fessiers'));
  });

  it('targets the abs for the core style and the whole body for the full body style', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.SESSION_STYLES.core.categories, ['Abdominaux / sangle abdominale']);
    assert.ok(core.SESSION_STYLES.full.categories.length > core.SESSION_STYLES.upper.categories.length);
  });
});

describe('generator validation', () => {
  const validParams = {
    exerciseCount: 8,
    workTime: 30,
    restTime: 15,
    rounds: 4,
    restBetweenRounds: 60,
    style: 'upper',
  };

  it('accepts a complete generator payload', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateGeneratorParams(validParams), []);
  });

  it('rejects an exercise count outside 2–30', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, exerciseCount: 1 }).includes('GENERATOR_EXERCISE_COUNT'));
    assert.ok(core.validateGeneratorParams({ ...validParams, exerciseCount: 31 }).includes('GENERATOR_EXERCISE_COUNT'));
    assert.ok(core.validateGeneratorParams({ ...validParams, exerciseCount: NaN }).includes('GENERATOR_EXERCISE_COUNT'));
  });

  it('rejects a work time outside 10–45 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, workTime: 9 }).includes('GENERATOR_WORK_TIME'));
    assert.ok(core.validateGeneratorParams({ ...validParams, workTime: 46 }).includes('GENERATOR_WORK_TIME'));
  });

  it('rejects a rest between exercises outside 0–30 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, restTime: -1 }).includes('GENERATOR_REST'));
    assert.ok(core.validateGeneratorParams({ ...validParams, restTime: 31 }).includes('GENERATOR_REST'));
    assert.ok(core.validateGeneratorParams({ ...validParams, restTime: 30 }).length === 0);
  });

  it('rejects a round count outside 1–10', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, rounds: 0 }).includes('GENERATOR_ROUNDS'));
    assert.ok(core.validateGeneratorParams({ ...validParams, rounds: 11 }).includes('GENERATOR_ROUNDS'));
  });

  it('rejects a rest between rounds outside 0–120 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, restBetweenRounds: -1 }).includes('GENERATOR_ROUND_REST'));
    assert.ok(core.validateGeneratorParams({ ...validParams, restBetweenRounds: 121 }).includes('GENERATOR_ROUND_REST'));
    assert.ok(core.validateGeneratorParams({ ...validParams, restBetweenRounds: 120 }).length === 0);
  });

  it('rejects an unknown style', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateGeneratorParams({ ...validParams, style: 'legs' }).includes('GENERATOR_STYLE'));
  });
});

describe('generator value pickers', () => {
  it('exposes a list of proposed values for each generator field', () => {
    if (!core) return notImplemented();
    for (const field of ['exerciseCount', 'workTime', 'restTime', 'rounds', 'restBetweenRounds']) {
      assert.ok(Array.isArray(core.GENERATOR_OPTIONS[field]) && core.GENERATOR_OPTIONS[field].length > 0, field);
    }
  });

  it('only proposes values accepted by the generator validation', () => {
    if (!core) return notImplemented();
    for (const [field, options] of Object.entries(core.GENERATOR_OPTIONS)) {
      for (const value of options) {
        const params = {
          exerciseCount: 8, workTime: 30, restTime: 15, rounds: 4, restBetweenRounds: 60, style: 'upper',
          [field]: value,
        };
        assert.deepEqual(core.validateGeneratorParams(params), [], `${field}: ${value}`);
      }
    }
  });

  it('includes the minimum and maximum of each field', () => {
    if (!core) return notImplemented();
    const bounds = {
      exerciseCount: [2, 30],
      workTime: [10, 45],
      restTime: [0, 30],
      rounds: [1, 10],
      restBetweenRounds: [0, 120],
    };
    for (const [field, [min, max]] of Object.entries(bounds)) {
      const options = core.GENERATOR_OPTIONS[field];
      assert.equal(options[0], min, field);
      assert.equal(options[options.length - 1], max, field);
    }
  });

  it('proposes work and rest times in steps of 5 seconds and round rests in steps of 15 seconds', () => {
    if (!core) return notImplemented();
    for (const value of core.GENERATOR_OPTIONS.workTime) assert.equal(value % 5, 0);
    for (const value of core.GENERATOR_OPTIONS.restTime) assert.equal(value % 5, 0);
    for (const value of core.GENERATOR_OPTIONS.restBetweenRounds) assert.equal(value % 15, 0);
  });
});

describe('generating a session', () => {
  const bank = [
    { id: 'p1', name: 'Pompes', category: 'Épaules' },
    { id: 'p2', name: 'Pike push-ups', category: 'Épaules' },
    { id: 'p3', name: 'Curl biceps élastique', category: 'Biceps' },
    { id: 'p4', name: 'Kick-back à l’élastique', category: 'Triceps' },
    { id: 's1', name: 'Squats', category: 'Quadriceps' },
    { id: 's2', name: 'Fentes sautées', category: 'Quadriceps' },
    { id: 'f1', name: 'Planche', category: 'Abdominaux / sangle abdominale' },
    { id: 'm1', name: 'Posture de la prière', category: 'Mobilité / récupération' },
  ];

  it('returns exactly the requested number of exercises', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper');
    assert.equal(result.length, 4);
  });

  it('only picks exercises from the style categories', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper');
    for (const ex of result) {
      assert.ok(core.SESSION_STYLES.upper.categories.includes(ex.category), `${ex.name} is out of style`);
    }
  });

  it('never picks the same exercise twice when the pool is big enough', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper');
    const ids = result.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('spreads the picks across the style categories', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 3, 'upper');
    assert.equal(new Set(result.map((e) => e.category)).size, 3);
  });

  it('completes with exercises from other categories when the style pool is too small', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 5, 'core');
    assert.equal(result.length, 5);
    const absIndexes = result
      .map((e, i) => (e.category === 'Abdominaux / sangle abdominale' ? i : null))
      .filter((i) => i !== null);
    assert.equal(absIndexes.length, 1);
    for (let i = 0; i < absIndexes[0]; i++) {
      assert.notEqual(result[i].category, 'Abdominaux / sangle abdominale');
    }
    assert.equal(new Set(result.map((e) => e.id)).size, 5);
  });

  it('returns an empty list when the bank is empty', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.generateSessionExercises([], 4, 'upper'), []);
  });

  it('does not mutate the bank', () => {
    if (!core) return notImplemented();
    core.generateSessionExercises(bank, 4, 'upper');
    assert.equal(bank.length, 8);
  });

  it('returns the picked exercises in coach order', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper');
    assert.equal(result[0].category, 'Épaules');
  });

  it('is deterministic for a given random source', () => {
    if (!core) return notImplemented();
    const random = () => 0.42;
    const a = core.generateSessionExercises(bank, 4, 'upper', random);
    const b = core.generateSessionExercises(bank, 4, 'upper', random);
    assert.deepEqual(a, b);
  });
});

describe('ordering a generated session like a coach', () => {
  const bank = [
    { id: 'a1', name: 'Planche', category: 'Abdominaux / sangle abdominale' },
    { id: 'c1', name: 'Burpees', category: 'Cardio / conditionnement' },
    { id: 's1', name: 'Squats', category: 'Quadriceps' },
    { id: 'e1', name: 'Pompes', category: 'Épaules' },
    { id: 'b1', name: 'Curl biceps', category: 'Biceps' },
    { id: 'a2', name: 'Crunches', category: 'Abdominaux / sangle abdominale' },
    { id: 'e2', name: 'Développé épaules', category: 'Épaules' },
    { id: 't1', name: 'Dips', category: 'Triceps' },
  ];

  const families = (list) => list.map((e) => core.muscleFamilyOf(e.category));

  it('starts with cardio to warm up and raise the heart rate', () => {
    if (!core) return notImplemented();
    const result = core.orderSessionExercises(bank);
    assert.equal(result[0].name, 'Burpees');
  });

  it('follows cardio with the big compound lifts', () => {
    if (!core) return notImplemented();
    const result = core.orderSessionExercises(bank);
    assert.equal(result[1].name, 'Squats');
  });

  it('places the abs at the end and keeps them together on the floor', () => {
    if (!core) return notImplemented();
    const result = core.orderSessionExercises(bank);
    const absIndexes = result
      .map((e, i) => (e.category === 'Abdominaux / sangle abdominale' ? i : null))
      .filter((i) => i !== null);
    assert.deepEqual(absIndexes, [result.length - 2, result.length - 1]);
  });

  it('starts with the shoulders before the rest of the arm', () => {
    if (!core) return notImplemented();
    const result = core.orderSessionExercises(bank);
    assert.ok(result.findIndex((e) => e.category === 'Épaules') < result.findIndex((e) => e.category === 'Biceps'));
  });

  it('never chains more than two exercises of the same muscle family', () => {
    if (!core) return notImplemented();
    const result = core.orderSessionExercises(bank);
    const seq = families(result);
    for (let i = 2; i < seq.length; i++) {
      assert.ok(seq[i] !== seq[i - 1] || seq[i] !== seq[i - 2], `three ${seq[i]} in a row at ${i}`);
    }
  });

  it('does not mutate the given list', () => {
    if (!core) return notImplemented();
    const copy = [...bank];
    core.orderSessionExercises(bank);
    assert.deepEqual(bank, copy);
  });

  it('is deterministic', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.orderSessionExercises(bank), core.orderSessionExercises(bank));
  });

  it('returns an empty list for an empty pick', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.orderSessionExercises([]), []);
  });

  it('places mobility or recovery work at the very end', () => {
    if (!core) return notImplemented();
    const withRecovery = [
      ...bank,
      { id: 'm1', name: 'Posture de la prière', category: 'Mobilité / récupération' },
    ];
    const result = core.orderSessionExercises(withRecovery);
    assert.equal(result[result.length - 1].name, 'Posture de la prière');
  });

  it('keeps a core-only session intact since every exercise is on the floor', () => {
    if (!core) return notImplemented();
    const absOnly = [
      { id: 'a1', name: 'Planche', category: 'Abdominaux / sangle abdominale' },
      { id: 'a2', name: 'Crunches', category: 'Abdominaux / sangle abdominale' },
      { id: 'a3', name: 'Russian twists', category: 'Abdominaux / sangle abdominale' },
    ];
    assert.deepEqual(core.orderSessionExercises(absOnly), absOnly);
  });
});

describe('estimating the duration of a generated session', () => {
  it('adds work, rest and rest between rounds over all rounds', () => {
    if (!core) return notImplemented();
    const minutes = core.estimateSessionDuration({
      exerciseCount: 8, workTime: 40, restTime: 20, rounds: 6, restBetweenRounds: 60,
    });
    assert.equal(minutes, 53);
  });

  it('rounds the total up to a whole minute', () => {
    if (!core) return notImplemented();
    const minutes = core.estimateSessionDuration({
      exerciseCount: 2, workTime: 10, restTime: 0, rounds: 1, restBetweenRounds: 0,
    });
    assert.equal(minutes, 1);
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

describe('pull to refresh', () => {
  it('applies resistance so the indicator moves slower than the finger', () => {
    if (!core) return notImplemented();
    assert.equal(core.resistedPull(100), 40);
  });

  it('ignores an upward, zero or missing pull', () => {
    if (!core) return notImplemented();
    assert.equal(core.resistedPull(-30), 0);
    assert.equal(core.resistedPull(0), 0);
    assert.equal(core.resistedPull(NaN), 0);
  });

  it('caps the indicator travel so it stays on screen', () => {
    if (!core) return notImplemented();
    assert.equal(core.resistedPull(1000), 120);
  });

  it('refreshes when the pull is released past the threshold', () => {
    if (!core) return notImplemented();
    assert.equal(core.shouldRefreshOnRelease(70), true);
    assert.equal(core.shouldRefreshOnRelease(69), false);
  });

  it('does not refresh below the threshold', () => {
    if (!core) return notImplemented();
    assert.equal(core.shouldRefreshOnRelease(20), false);
  });
});


describe('language preference', () => {
  const fakeStorage = () => {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
    };
  };

  it('defaults to French on a fresh install', () => {
    if (!core) return notImplemented();
    assert.equal(core.loadLanguage(fakeStorage()), 'fr');
  });

  it('keeps the language chosen and saved by the user', () => {
    if (!core) return notImplemented();
    const store = fakeStorage();
    core.saveLanguage(store, 'en');
    assert.equal(core.loadLanguage(store), 'en');
  });

  it('falls back to French when the stored language is unknown', () => {
    if (!core) return notImplemented();
    const store = fakeStorage();
    store.setItem('sportlog.lang', 'es');
    assert.equal(core.loadLanguage(store), 'fr');
  });

  it('ignores an unknown language when saving', () => {
    if (!core) return notImplemented();
    const store = fakeStorage();
    core.saveLanguage(store, 'es');
    assert.equal(store.getItem('sportlog.lang'), null);
  });
});

describe('translation dictionaries', () => {
  it('exposes French and English as the supported languages', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.SUPPORTED_LANGUAGES, ['fr', 'en']);
  });

  it('has every French key present in the English dictionary', () => {
    if (!core) return notImplemented();
    for (const key of Object.keys(core.TRANSLATIONS.fr)) {
      assert.ok(key in core.TRANSLATIONS.en, `missing English key: ${key}`);
    }
  });

  it('has every English key present in the French dictionary', () => {
    if (!core) return notImplemented();
    for (const key of Object.keys(core.TRANSLATIONS.en)) {
      assert.ok(key in core.TRANSLATIONS.fr, `missing French key: ${key}`);
    }
  });

  it('has no empty string in either dictionary', () => {
    if (!core) return notImplemented();
    for (const [lang, dict] of Object.entries(core.TRANSLATIONS)) {
      for (const [key, value] of Object.entries(dict)) {
        assert.ok(typeof value === 'string' && value.length > 0, `empty ${lang} key: ${key}`);
      }
    }
  });

  it('returns the English string when the language is English', () => {
    if (!core) return notImplemented();
    assert.equal(core.translate('en', 'tabs.sessions'), 'History');
  });

  it('returns the French string when the language is French', () => {
    if (!core) return notImplemented();
    assert.equal(core.translate('fr', 'tabs.sessions'), 'Historique');
  });

  it('falls back to the French string when a key is missing from English', () => {
    if (!core) return notImplemented();
    core.TRANSLATIONS.fr['spec.french_only'] = 'Bonjour';
    try {
      assert.equal(core.translate('en', 'spec.french_only'), 'Bonjour');
    } finally {
      delete core.TRANSLATIONS.fr['spec.french_only'];
    }
  });

  it('falls back to French when the language is unknown', () => {
    if (!core) return notImplemented();
    assert.equal(core.translate('es', 'tabs.sessions'), 'Historique');
  });

  it('substitutes {variables} in translated strings', () => {
    if (!core) return notImplemented();
    assert.ok(core.translate('en', 'sessions.title', { number: 3 }).includes('3'));
  });

  it('returns the key itself when it is missing from both dictionaries', () => {
    if (!core) return notImplemented();
    assert.equal(core.translate('en', 'spec.unknown_key'), 'spec.unknown_key');
  });
});

describe('translated exercise bank', () => {
  it('gives every default exercise an English name', () => {
    if (!core) return notImplemented();
    for (const definition of core.DEFAULT_EXERCISES) {
      assert.ok(
        typeof definition.nameEn === 'string' && definition.nameEn.trim().length > 0,
        `missing English name: ${definition.name}`
      );
    }
  });

  it('shows the English name of a default exercise in English', () => {
    if (!core) return notImplemented();
    const plank = core.DEFAULT_EXERCISES.find((d) => d.name === 'Planche');
    assert.equal(core.exerciseLabel(plank, 'en'), plank.nameEn);
  });

  it('shows the French name of a default exercise in French', () => {
    if (!core) return notImplemented();
    const plank = core.DEFAULT_EXERCISES.find((d) => d.name === 'Planche');
    assert.equal(core.exerciseLabel(plank, 'fr'), 'Planche');
  });

  it('shows a custom exercise as typed, whatever the language', () => {
    if (!core) return notImplemented();
    const custom = { id: 'x1', name: 'My custom move' };
    assert.equal(core.exerciseLabel(custom, 'fr'), 'My custom move');
    assert.equal(core.exerciseLabel(custom, 'en'), 'My custom move');
  });

  it('backfills English names when migrating an existing bank', () => {
    if (!core) return notImplemented();
    const stored = [{ id: 'a', name: 'Planche', category: 'Abdominaux / sangle abdominale' }];
    const migrated = core.migrateExercises(stored, core.DEFAULT_EXERCISES, () => 'id1');
    const plank = migrated.find((e) => e.id === 'a');
    assert.ok(plank.nameEn && plank.nameEn.length > 0);
  });

  it('finds an exercise by its English name when searching in English', () => {
    if (!core) return notImplemented();
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id1');
    const names = core.filterExercises(bank, 'plank', 'en').map((e) => e.name);
    assert.ok(names.includes('Planche'));
  });

  it('finds an exercise by its French name when searching in French', () => {
    if (!core) return notImplemented();
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id1');
    const names = core.filterExercises(bank, 'planche', 'fr').map((e) => e.name);
    assert.ok(names.includes('Planche'));
  });

  it('refuses a duplicate typed in the other language', () => {
    if (!core) return notImplemented();
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id1');
    const result = core.addExercise(bank, 'Plank', () => 'id2');
    assert.equal(result.error, 'DUPLICATE');
  });

  it('clears the English name when the user renames an exercise', () => {
    if (!core) return notImplemented();
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id1');
    const plank = bank.find((e) => e.name === 'Planche');
    const result = core.renameExercise(bank, plank.id, 'Gainage perso');
    const renamed = result.exercises.find((e) => e.id === plank.id);
    assert.equal(renamed.nameEn, undefined);
  });
});

describe('translated categories and styles', () => {
  it('gives every category an English label', () => {
    if (!core) return notImplemented();
    for (const category of core.EXERCISE_CATEGORIES) {
      const label = core.categoryLabel(category, 'en');
      assert.ok(
        typeof label === 'string' && label.length > 0,
        `missing English label: ${category}`
      );
    }
    assert.equal(core.categoryLabel('Épaules', 'en'), 'Shoulders');
  });

  it('labels the unclassified category in English too', () => {
    if (!core) return notImplemented();
    assert.equal(core.categoryLabel(core.UNCLASSIFIED_CATEGORY, 'en'), 'Uncategorized');
  });

  it('keeps the French name as the label in French', () => {
    if (!core) return notImplemented();
    assert.equal(core.categoryLabel('Épaules', 'fr'), 'Épaules');
  });

  it('returns an unknown category untouched', () => {
    if (!core) return notImplemented();
    assert.equal(core.categoryLabel('Mystère', 'en'), 'Mystère');
  });

  it('gives every session style an English label', () => {
    if (!core) return notImplemented();
    for (const styleId of Object.keys(core.SESSION_STYLES)) {
      assert.ok(
        typeof core.styleLabel(styleId, 'en') === 'string' && core.styleLabel(styleId, 'en').length > 0,
        `missing English label: ${styleId}`
      );
    }
  });

  it('labels the upper body style in English', () => {
    if (!core) return notImplemented();
    assert.equal(core.styleLabel('upper', 'en'), 'Upper body');
  });

  it('keeps the French label in French', () => {
    if (!core) return notImplemented();
    assert.equal(core.styleLabel('upper', 'fr'), 'Haut du corps');
  });

  it('sorts exercise groups by their translated category label', () => {
    if (!core) return notImplemented();
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => 'id1');
    const groups = core.groupByCategory(bank, 'en');
    const labels = groups.map((g) => core.categoryLabel(g.category, 'en'));
    const sorted = [...labels].sort((a, b) => a.localeCompare(b, 'en'));
    assert.deepEqual(labels.filter((l) => l !== 'Uncategorized'), sorted.filter((l) => l !== 'Uncategorized'));
  });
});

describe('localized formatting', () => {
  it('formats a date in English when the language is English', () => {
    if (!core) return notImplemented();
    assert.ok(core.formatDate('2025-12-09', 'en').includes('Dec'));
  });

  it('formats a date in French when the language is French', () => {
    if (!core) return notImplemented();
    assert.ok(core.formatDate('2025-12-09', 'fr').includes('déc.'));
  });

  it('formats rest times the same way in both languages', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatRest(90), '1 min 30 s');
  });
});

describe('timer validation', () => {
  it('accepts a countdown config with duration and delayed start', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateTimerConfig({ mode: 'countdown', duration: 60, prepare: 10 }), []);
  });

  it('accepts a countdown without delayed start', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateTimerConfig({ mode: 'countdown', duration: 30 }), []);
  });

  it('rejects a countdown duration outside 5–600 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'countdown', duration: 4 }).includes('TIMER_DURATION'));
    assert.ok(core.validateTimerConfig({ mode: 'countdown', duration: 601 }).includes('TIMER_DURATION'));
    assert.ok(core.validateTimerConfig({ mode: 'countdown', duration: NaN }).includes('TIMER_DURATION'));
  });

  it('rejects a delayed start outside 0–30 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'countdown', duration: 60, prepare: -5 }).includes('TIMER_PREPARE'));
    assert.ok(core.validateTimerConfig({ mode: 'countdown', duration: 60, prepare: 31 }).includes('TIMER_PREPARE'));
  });

  it('accepts an interval config', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 4, prepare: 10 }), []);
  });

  it('rejects an interval work time outside 5–300 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 4, rest: 15, rounds: 3 }).includes('TIMER_WORK'));
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 301, rest: 15, rounds: 3 }).includes('TIMER_WORK'));
  });

  it('rejects a negative rest time', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 30, rest: -1, rounds: 3 }).includes('TIMER_REST'));
  });

  it('rejects a round count below 1', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 0 }).includes('TIMER_ROUNDS'));
  });

  it('accepts a rest between rounds of zero and up to 300 seconds', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 3, roundRest: 0 }), []);
    assert.deepEqual(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 3, roundRest: 300 }), []);
    assert.deepEqual(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 3 }), []);
  });

  it('rejects a rest between rounds outside 0–300 seconds', () => {
    if (!core) return notImplemented();
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 3, roundRest: -15 }).includes('TIMER_ROUND_REST'));
    assert.ok(core.validateTimerConfig({ mode: 'interval', work: 30, rest: 15, rounds: 3, roundRest: 301 }).includes('TIMER_ROUND_REST'));
  });

  it('accepts a stopwatch config without fields', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.validateTimerConfig({ mode: 'stopwatch' }), []);
  });
});

describe('timer: custom countdown', () => {
  const config = { mode: 'countdown', duration: 60, prepare: 0 };

  it('starts idle with the full duration remaining', () => {
    if (!core) return notImplemented();
    const timer = core.createTimer(config);
    assert.equal(timer.status, core.TIMER_STATUS.IDLE);
    assert.equal(timer.remaining, 60000);
    assert.equal(timer.phase, null);
  });

  it('counts down and reaches zero exactly', () => {
    if (!core) return notImplemented();
    const running = core.startTimer(core.createTimer(config), 0);
    assert.equal(running.status, core.TIMER_STATUS.RUNNING);
    assert.equal(running.remaining, 60000);
    const mid = core.tickTimer(running, 30000);
    assert.equal(mid.state.status, core.TIMER_STATUS.RUNNING);
    assert.equal(mid.state.remaining, 30000);
    assert.deepEqual(mid.events, []);
    const end = core.tickTimer(mid.state, 60000);
    assert.equal(end.state.status, core.TIMER_STATUS.FINISHED);
    assert.equal(end.state.remaining, 0);
    assert.ok(end.events.includes('finish'));
  });

  it('does not drift over a 60 second run', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    for (let now = 1000; now < 60000; now += 1000) {
      state = core.tickTimer(state, now).state;
      assert.equal(state.status, core.TIMER_STATUS.RUNNING);
      assert.equal(state.remaining, 60000 - now);
    }
    const end = core.tickTimer(state, 60000);
    assert.equal(end.state.status, core.TIMER_STATUS.FINISHED);
  });

  it('pauses and resumes from the frozen remaining time', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 20000).state;
    state = core.pauseTimer(state, 25000);
    assert.equal(state.status, core.TIMER_STATUS.PAUSED);
    assert.equal(state.remaining, 35000);
    const still = core.tickTimer(state, 100000);
    assert.equal(still.state.status, core.TIMER_STATUS.PAUSED);
    assert.equal(still.state.remaining, 35000);
    state = core.resumeTimer(state, 100000);
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    state = core.tickTimer(state, 110000).state;
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    assert.equal(state.remaining, 25000);
  });

  it('returns to idle with the full duration on reset', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 20000).state;
    state = core.resetTimer(state);
    assert.equal(state.status, core.TIMER_STATUS.IDLE);
    assert.equal(state.remaining, 60000);
    assert.equal(state.phase, null);
  });

  it('ignores start while already running or paused', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    const restarted = core.startTimer(state, 50000);
    assert.equal(restarted.remaining, 60000);
    state = core.pauseTimer(state, 10000);
    const resumedTwice = core.startTimer(state, 50000);
    assert.equal(resumedTwice.status, core.TIMER_STATUS.PAUSED);
  });
});

describe('timer: delayed start', () => {
  const config = { mode: 'countdown', duration: 30, prepare: 10 };

  it('runs a preparation countdown before the main timer', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    assert.equal(state.phase, core.TIMER_PHASES.PREPARE);
    assert.equal(state.remaining, 10000);
    state = core.tickTimer(state, 5000).state;
    assert.equal(state.phase, core.TIMER_PHASES.PREPARE);
    assert.equal(state.remaining, 5000);
    const prepared = core.tickTimer(state, 10000);
    assert.equal(prepared.state.phase, core.TIMER_PHASES.COUNTDOWN);
    assert.equal(prepared.state.remaining, 30000);
    assert.ok(prepared.events.includes('phaseEnd'));
    assert.ok(!prepared.events.includes('finish'));
    const end = core.tickTimer(prepared.state, 40000);
    assert.equal(end.state.status, core.TIMER_STATUS.FINISHED);
  });

  it('cancels the preparation and the main timer on reset', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 5000).state;
    state = core.resetTimer(state);
    assert.equal(state.status, core.TIMER_STATUS.IDLE);
    assert.equal(state.phase, null);
    const later = core.tickTimer(state, 20000);
    assert.equal(later.state.status, core.TIMER_STATUS.IDLE);
    assert.deepEqual(later.events, []);
  });
});

describe('timer: stopwatch with laps', () => {
  it('measures elapsed time while running', () => {
    if (!core) return notImplemented();
    const timer = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    assert.equal(core.timerElapsed(timer, 12500), 12500);
    assert.equal(core.timerElapsed(timer, 61250), 61250);
  });

  it('stops and resumes without losing time', () => {
    if (!core) return notImplemented();
    let timer = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    assert.equal(core.timerElapsed(timer, 8000), 8000);
    timer = core.pauseTimer(timer, 8000);
    assert.equal(timer.status, core.TIMER_STATUS.PAUSED);
    assert.equal(timer.elapsed, 8000);
    assert.equal(core.timerElapsed(timer, 50000), 8000);
    timer = core.resumeTimer(timer, 50000);
    assert.equal(core.timerElapsed(timer, 52000), 10000);
  });

  it('returns to zero and clears laps on reset', () => {
    if (!core) return notImplemented();
    let timer = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    timer = core.addLap(timer, 5000);
    timer = core.resetTimer(timer);
    assert.equal(timer.status, core.TIMER_STATUS.IDLE);
    assert.equal(core.timerElapsed(timer, 9000), 0);
    assert.deepEqual(timer.laps, []);
  });

  it('records laps with their split and total', () => {
    if (!core) return notImplemented();
    let timer = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    timer = core.addLap(timer, 10000);
    timer = core.addLap(timer, 25000);
    assert.deepEqual(core.lapSplits(timer), [
      { number: 1, split: 10000, total: 10000 },
      { number: 2, split: 15000, total: 25000 },
    ]);
  });

  it('ignores laps when the stopwatch is not running', () => {
    if (!core) return notImplemented();
    const idle = core.addLap(core.createTimer({ mode: 'stopwatch' }), 5000);
    assert.deepEqual(idle.laps, []);
    let timer = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    timer = core.pauseTimer(timer, 5000);
    timer = core.addLap(timer, 9000);
    assert.deepEqual(timer.laps, []);
  });
});

describe('timer: automatic interval sequences', () => {
  const config = { mode: 'interval', work: 30, rest: 15, rounds: 3, prepare: 0 };

  it('chains work and rest phases automatically across rounds', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 1);
    state = core.tickTimer(state, 30000).state;
    assert.equal(state.phase, core.TIMER_PHASES.REST);
    assert.equal(state.round, 1);
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    state = core.tickTimer(state, 45000).state;
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 2);
    state = core.tickTimer(state, 75000).state;
    assert.equal(state.phase, core.TIMER_PHASES.REST);
    assert.equal(state.round, 2);
    state = core.tickTimer(state, 90000).state;
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 3);
  });

  it('ends exactly after the last work phase with no trailing rest', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    for (let now = 1000; now < 120000; now += 1000) {
      state = core.tickTimer(state, now).state;
      assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    }
    const end = core.tickTimer(state, 120000);
    assert.equal(end.state.status, core.TIMER_STATUS.FINISHED);
    assert.equal(end.state.remaining, 0);
    assert.ok(end.events.includes('finish'));
    const after = core.tickTimer(end.state, 200000);
    assert.equal(after.state.status, core.TIMER_STATUS.FINISHED);
    assert.deepEqual(after.events, []);
  });

  it('keeps the drift within a second over the whole sequence', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 29500).state;
    assert.equal(state.remaining, 500);
    state = core.tickTimer(state, 30100).state;
    assert.equal(state.phase, core.TIMER_PHASES.REST);
    assert.equal(state.remaining, 14900);
  });

  it('pauses and resumes in the same phase', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 10000).state;
    state = core.pauseTimer(state, 12000);
    assert.equal(state.status, core.TIMER_STATUS.PAUSED);
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.remaining, 18000);
    state = core.resumeTimer(state, 50000);
    state = core.tickTimer(state, 60000).state;
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.remaining, 8000);
  });

  it('skips a zero-length rest phase', () => {
    if (!core) return notImplemented();
    const noRest = { mode: 'interval', work: 30, rest: 0, rounds: 2, prepare: 0 };
    let state = core.startTimer(core.createTimer(noRest), 0);
    const advanced = core.tickTimer(state, 30000);
    assert.equal(advanced.state.phase, core.TIMER_PHASES.WORK);
    assert.equal(advanced.state.round, 2);
    assert.equal(advanced.state.remaining, 30000);
  });

  it('runs the preparation countdown before the first work phase', () => {
    if (!core) return notImplemented();
    const delayed = { mode: 'interval', work: 30, rest: 15, rounds: 2, prepare: 10 };
    let state = core.startTimer(core.createTimer(delayed), 0);
    assert.equal(state.phase, core.TIMER_PHASES.PREPARE);
    state = core.tickTimer(state, 10000).state;
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 1);
    assert.equal(state.remaining, 30000);
  });

  it('inserts the rest between rounds after the rest between exercises', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, roundRest: 60, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 30000).state;
    assert.equal(state.phase, core.TIMER_PHASES.REST);
    assert.equal(state.round, 1);
    state = core.tickTimer(state, 45000).state;
    assert.equal(state.phase, core.TIMER_PHASES.ROUND_REST);
    assert.equal(state.remaining, 60000);
    state = core.tickTimer(state, 105000).state;
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 2);
    assert.equal(state.status, core.TIMER_STATUS.RUNNING);
  });

  it('ends exactly after the last work phase with no trailing round rest', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, roundRest: 60, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    for (let now = 1000; now < 135000; now += 1000) {
      state = core.tickTimer(state, now).state;
      assert.equal(state.status, core.TIMER_STATUS.RUNNING);
    }
    const end = core.tickTimer(state, 135000);
    assert.equal(end.state.status, core.TIMER_STATUS.FINISHED);
    assert.ok(end.events.includes('finish'));
    const after = core.tickTimer(end.state, 200000);
    assert.equal(after.state.status, core.TIMER_STATUS.FINISHED);
    assert.deepEqual(after.events, []);
  });

  it('skips the rest between rounds when it is zero', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, roundRest: 0, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 30000).state;
    assert.equal(state.phase, core.TIMER_PHASES.REST);
    state = core.tickTimer(state, 45000).state;
    assert.equal(state.phase, core.TIMER_PHASES.WORK);
    assert.equal(state.round, 2);
  });

  it('keeps the rest between rounds on reset', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, roundRest: 60, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 50000).state;
    state = core.resetTimer(state);
    assert.equal(state.roundRestTime, 60);
    assert.equal(state.status, core.TIMER_STATUS.IDLE);
  });

  it('returns to idle on reset', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 40000).state;
    state = core.resetTimer(state);
    assert.equal(state.status, core.TIMER_STATUS.IDLE);
    assert.equal(state.phase, null);
    assert.equal(state.round, 1);
    assert.equal(state.remaining, 30000);
  });
});

describe('timer: end-of-phase alert events', () => {
  it('emits a phaseEnd event each time a phase completes', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    const first = core.tickTimer(state, 30000);
    assert.deepEqual(first.events, ['phaseEnd']);
    const second = core.tickTimer(first.state, 45000);
    assert.deepEqual(second.events, ['phaseEnd']);
  });

  it('emits finish with the last phaseEnd when the sequence completes', () => {
    if (!core) return notImplemented();
    const config = { mode: 'interval', work: 30, rest: 15, rounds: 2, prepare: 0 };
    let state = core.startTimer(core.createTimer(config), 0);
    state = core.tickTimer(state, 30000).state;
    state = core.tickTimer(state, 45000).state;
    const end = core.tickTimer(state, 75000);
    assert.deepEqual(end.events, ['phaseEnd', 'finish']);
  });

  it('emits no events while a phase is running', () => {
    if (!core) return notImplemented();
    let state = core.startTimer(core.createTimer({ mode: 'countdown', duration: 60, prepare: 0 }), 0);
    const mid = core.tickTimer(state, 17000);
    assert.deepEqual(mid.events, []);
  });

  it('emits no events for idle, paused or stopwatch timers', () => {
    if (!core) return notImplemented();
    const idle = core.tickTimer(core.createTimer({ mode: 'countdown', duration: 60, prepare: 0 }), 60000);
    assert.deepEqual(idle.events, []);
    let paused = core.startTimer(core.createTimer({ mode: 'countdown', duration: 60, prepare: 0 }), 0);
    paused = core.pauseTimer(paused, 10000);
    assert.deepEqual(core.tickTimer(paused, 70000).events, []);
    const stopwatch = core.startTimer(core.createTimer({ mode: 'stopwatch' }), 0);
    assert.deepEqual(core.tickTimer(stopwatch, 60000).events, []);
  });
});

describe('timer display formatting', () => {
  it('formats remaining time as zero-padded MM:SS', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatClock(65000), '01:05');
    assert.equal(core.formatClock(60000), '01:00');
    assert.equal(core.formatClock(600000), '10:00');
    assert.equal(core.formatClock(0), '00:00');
  });

  it('rounds the remaining time up so it never shows zero too early', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatClock(400), '00:01');
  });

  it('formats stopwatch time with centiseconds', () => {
    if (!core) return notImplemented();
    assert.equal(core.formatStopwatch(125499), '02:05.49');
    assert.equal(core.formatStopwatch(0), '00:00.00');
    assert.equal(core.formatStopwatch(61234), '01:01.23');
  });
});


describe('themes', () => {
  const fakeStorage = () => {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
    };
  };

  const relativeLuminance = (hex) => {
    const value = hex.replace('#', '');
    const channels = [0, 2, 4]
      .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
      .map((channel) => (channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };

  const contrastRatio = (foreground, background) => {
    const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
  };

  const REQUIRED_VARIABLES = [
    '--bg',
    '--surface',
    '--surface-2',
    '--border',
    '--text',
    '--text-dim',
    '--accent',
    '--accent-dark',
    '--danger',
    '--radius',
    '--font',
  ];

  it('translates every theme option in both supported languages', () => {
    const options = [core.AUTO_THEME, ...Object.values(core.THEMES)];
    const labels = (lang) => options.map(theme => core.translate(lang, theme.labelKey));
    assert.deepEqual(labels('en'), ['Auto', 'Dark', 'Light', 'Paper', 'High Contrast', 'Aurora']);
    assert.deepEqual(labels('fr'), ['Auto', 'Nuit', 'Clair', 'Papier', 'Contraste', 'Aurore']);
  });

  it('offers exactly 5 themes, each with an id, a translation key and a theme color', () => {
    if (!core) return notImplemented();
    const themes = Object.values(core.THEMES);
    assert.equal(themes.length, 5);
    for (const theme of themes) {
      assert.equal(typeof theme.id, 'string');
      assert.equal(theme.labelKey, `themeSheet.${theme.id}`);
      assert.ok(/^#[0-9a-f]{6}$/i.test(theme.themeColor));
    }
  });

  it('keeps the current dark theme as the default on a fresh install', () => {
    if (!core) return notImplemented();
    assert.equal(core.DEFAULT_THEME_ID, 'nuit');
    assert.equal(core.resolveTheme('nuit').variables['--bg'], '#0f172a');
  });

  it('resolves each theme id to its own definition', () => {
    if (!core) return notImplemented();
    for (const [id, theme] of Object.entries(core.THEMES)) {
      assert.equal(core.resolveTheme(id), theme);
      assert.equal(core.resolveTheme(id).id, id);
    }
  });

  it('falls back to the default theme for an unknown or missing id', () => {
    if (!core) return notImplemented();
    assert.equal(core.resolveTheme('inexistant'), core.THEMES[core.DEFAULT_THEME_ID]);
    assert.equal(core.resolveTheme(undefined), core.THEMES[core.DEFAULT_THEME_ID]);
    assert.equal(core.resolveTheme(null), core.THEMES[core.DEFAULT_THEME_ID]);
  });

  it('defines every required variable in every theme', () => {
    if (!core) return notImplemented();
    for (const theme of Object.values(core.THEMES)) {
      for (const name of REQUIRED_VARIABLES) {
        assert.ok(theme.variables[name], `${theme.id} is missing ${name}`);
      }
    }
  });

  it('gives every theme its own font stack and radius', () => {
    if (!core) return notImplemented();
    const fonts = new Set(Object.values(core.THEMES).map((t) => t.variables['--font']));
    const radii = new Set(Object.values(core.THEMES).map((t) => t.variables['--radius']));
    assert.ok(fonts.size >= 3, 'themes should not all share the same font');
    assert.ok(radii.size >= 3, 'themes should not all share the same radius');
  });

  it('meets WCAG AA (4.5:1) for text and dim text on every background', () => {
    if (!core) return notImplemented();
    for (const theme of Object.values(core.THEMES)) {
      const v = theme.variables;
      for (const background of [v['--bg'], v['--surface'], v['--surface-2']]) {
        assert.ok(contrastRatio(v['--text'], background) >= 4.5, `${theme.id}: text on ${background}`);
        assert.ok(contrastRatio(v['--text-dim'], background) >= 4.5, `${theme.id}: dim text on ${background}`);
      }
    }
  });

  it('meets WCAG AA (4.5:1) for the accent as text and as primary button background', () => {
    if (!core) return notImplemented();
    for (const theme of Object.values(core.THEMES)) {
      const v = theme.variables;
      for (const background of [v['--bg'], v['--surface']]) {
        assert.ok(contrastRatio(v['--accent'], background) >= 4.5, `${theme.id}: accent on ${background}`);
      }
      assert.ok(contrastRatio(v['--bg'], v['--accent']) >= 4.5, `${theme.id}: primary button text`);
    }
  });

  it('meets WCAG AA (4.5:1) for the danger color on every background', () => {
    if (!core) return notImplemented();
    for (const theme of Object.values(core.THEMES)) {
      const v = theme.variables;
      for (const background of [v['--bg'], v['--surface']]) {
        assert.ok(contrastRatio(v['--danger'], background) >= 4.5, `${theme.id}: danger on ${background}`);
      }
    }
  });

  it('loads the default theme id when nothing is stored', () => {
    if (!core) return notImplemented();
    assert.equal(core.loadThemeId(fakeStorage(), 'sportlog.theme'), core.DEFAULT_THEME_ID);
  });

  it('loads the stored theme id', () => {
    if (!core) return notImplemented();
    const storage = fakeStorage();
    storage.setItem('sportlog.theme', JSON.stringify('papier'));
    assert.equal(core.loadThemeId(storage, 'sportlog.theme'), 'papier');
  });

  it('falls back to the default theme for an unknown or corrupted stored id', () => {
    if (!core) return notImplemented();
    const unknown = fakeStorage();
    unknown.setItem('sportlog.theme', JSON.stringify('inexistant'));
    assert.equal(core.loadThemeId(unknown, 'sportlog.theme'), core.DEFAULT_THEME_ID);
    const corrupted = fakeStorage();
    corrupted.setItem('sportlog.theme', 'not-json');
    assert.equal(core.loadThemeId(corrupted, 'sportlog.theme'), core.DEFAULT_THEME_ID);
  });

  it('saves the theme id as JSON and reads it back', () => {
    if (!core) return notImplemented();
    const storage = fakeStorage();
    core.saveThemeId(storage, 'sportlog.theme', 'aurore');
    assert.equal(storage.getItem('sportlog.theme'), JSON.stringify('aurore'));
    assert.equal(core.loadThemeId(storage, 'sportlog.theme'), 'aurore');
  });

  it('refuses to save an unknown theme id', () => {
    if (!core) return notImplemented();
    const storage = fakeStorage();
    assert.equal(core.saveThemeId(storage, 'sportlog.theme', 'inexistant'), false);
    assert.equal(storage.getItem('sportlog.theme'), null);
  });
});

describe('automatic theme following the system', () => {
  it('offers an Auto option alongside the 5 themes', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.AUTO_THEME, { id: 'auto', labelKey: 'themeSheet.auto' });
    assert.ok(!Object.prototype.hasOwnProperty.call(core.THEMES, 'auto'));
  });

  it('maps the light system scheme to the Clair theme', () => {
    if (!core) return notImplemented();
    assert.equal(core.resolveAutoTheme('light'), core.THEMES.clair);
  });

  it('maps the dark system scheme to the Nuit theme', () => {
    if (!core) return notImplemented();
    assert.equal(core.resolveAutoTheme('dark'), core.THEMES.nuit);
  });

  it('falls back to the default theme for an unknown system scheme', () => {
    if (!core) return notImplemented();
    assert.equal(core.resolveAutoTheme('inconnu'), core.THEMES[core.DEFAULT_THEME_ID]);
    assert.equal(core.resolveAutoTheme(undefined), core.THEMES[core.DEFAULT_THEME_ID]);
  });

  it('persists the auto choice like the other themes', () => {
    if (!core) return notImplemented();
    const map = new Map();
    const storage = {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
    };
    assert.equal(core.saveThemeId(storage, 'sportlog.theme', 'auto'), true);
    assert.equal(core.loadThemeId(storage, 'sportlog.theme'), 'auto');
  });
});


describe('equipment options', () => {
  it('exposes the fixed list of equipment options with unique ids and labels', () => {
    if (!core) return notImplemented();
    const ids = core.EQUIPMENT_OPTIONS.map((o) => o.id);
    assert.ok(ids.length >= 14, 'expected at least 14 equipment options');
    assert.equal(new Set(ids).size, ids.length);
    for (const { id, label, labelEn } of core.EQUIPMENT_OPTIONS) {
      assert.ok(id, 'missing id');
      assert.ok(label, `missing label for ${id}`);
      assert.ok(labelEn, `missing labelEn for ${id}`);
    }
  });

  it('lists the options sorted alphabetically', () => {
    if (!core) return notImplemented();
    const labels = core.EQUIPMENT_OPTIONS.map((o) => o.label);
    assert.deepEqual(labels, [...labels].sort((a, b) => a.localeCompare(b, 'fr')));
  });
});

describe('equipment of the default bank', () => {
  it('only tags default exercises with known equipment combinations', () => {
    if (!core) return notImplemented();
    const ids = new Set(core.EQUIPMENT_OPTIONS.map((o) => o.id));
    for (const { name, equipment } of core.DEFAULT_EXERCISES) {
      if (!equipment) continue;
      assert.ok(Array.isArray(equipment) && equipment.length > 0, `empty equipment for ${name}`);
      for (const combo of equipment) {
        assert.ok(Array.isArray(combo) && combo.length > 0, `empty combo for ${name}`);
        for (const id of combo) {
          assert.ok(ids.has(id), `unknown equipment "${id}" for ${name}`);
        }
      }
    }
  });

  it('keeps most default exercises doable with bodyweight only', () => {
    if (!core) return notImplemented();
    const tagged = core.DEFAULT_EXERCISES.filter((e) => e.equipment && e.equipment.length > 0);
    assert.ok(tagged.length > 40, 'expected a substantial tagged share');
    assert.ok(
      core.DEFAULT_EXERCISES.length - tagged.length >= 60,
      'expected at least 60 bodyweight exercises'
    );
  });

  it('keeps the generator working with no equipment for every style', () => {
    if (!core) return notImplemented();
    let n = 0;
    const bank = core.createExerciseBank(core.DEFAULT_EXERCISES, () => `id${++n}`);
    for (const styleId of Object.keys(core.SESSION_STYLES)) {
      const result = core.generateSessionExercises(bank, 8, styleId, () => 0.5, []);
      assert.equal(result.length, 8, `style ${styleId} could not fill a session without equipment`);
    }
  });
});

describe('filtering exercises by equipment', () => {
  const bank = [
    { id: '1', name: 'Squats', category: 'Quadriceps', equipment: [] },
    { id: '2', name: 'Pull-ups', category: 'Biceps', equipment: [['traction']] },
    {
      id: '3',
      name: 'Squats avec poids / kettlebell',
      category: 'Quadriceps',
      equipment: [['halteres'], ['kettlebell']],
    },
    { id: '4', name: 'Développé couché', category: 'Épaules', equipment: [['barre', 'banc']] },
    { id: '5', name: 'Exo maison', category: 'Non classé' },
  ];

  it('keeps bodyweight exercises when no equipment is available', () => {
    if (!core) return notImplemented();
    assert.deepEqual(core.filterExercisesByEquipment(bank, []).map((e) => e.id), ['1', '5']);
  });

  it('keeps a tagged exercise once its single item is available', () => {
    if (!core) return notImplemented();
    const result = core.filterExercisesByEquipment(bank, ['traction']);
    assert.ok(result.some((e) => e.id === '2'));
    assert.ok(!result.some((e) => e.id === '4'));
  });

  it('accepts an exercise when any of its combinations is covered', () => {
    if (!core) return notImplemented();
    assert.ok(core.filterExercisesByEquipment(bank, ['halteres']).some((e) => e.id === '3'));
    assert.ok(core.filterExercisesByEquipment(bank, ['kettlebell']).some((e) => e.id === '3'));
    assert.ok(!core.filterExercisesByEquipment(bank, ['barre']).some((e) => e.id === '3'));
  });

  it('requires every item of a multi-item combination', () => {
    if (!core) return notImplemented();
    assert.ok(!core.filterExercisesByEquipment(bank, ['barre']).some((e) => e.id === '4'));
    assert.ok(!core.filterExercisesByEquipment(bank, ['banc']).some((e) => e.id === '4'));
    assert.ok(core.filterExercisesByEquipment(bank, ['barre', 'banc']).some((e) => e.id === '4'));
  });

  it('does not mutate the bank', () => {
    if (!core) return notImplemented();
    core.filterExercisesByEquipment(bank, ['traction']);
    assert.equal(bank.length, 5);
  });
});

describe('generating a session with an equipment constraint', () => {
  const bank = [
    { id: 'p1', name: 'Pompes', category: 'Épaules' },
    { id: 'c1', name: 'Curl biceps élastique', category: 'Biceps', equipment: [['elastique']] },
    { id: 's1', name: 'Squats', category: 'Quadriceps' },
    { id: 'f1', name: 'Planche', category: 'Abdominaux / sangle abdominale' },
  ];

  it('never picks exercises whose equipment is missing', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper', () => 0.5, []);
    assert.ok(!result.some((e) => e.id === 'c1'));
  });

  it('picks equipment exercises once they are available', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 4, 'upper', () => 0.5, ['elastique']);
    assert.ok(result.some((e) => e.id === 'c1'));
  });

  it('still completes the session when the equipment pool is big enough', () => {
    if (!core) return notImplemented();
    const result = core.generateSessionExercises(bank, 3, 'upper', () => 0.5, ['elastique']);
    assert.equal(result.length, 3);
    assert.equal(new Set(result.map((e) => e.id)).size, 3);
  });
});

describe('migrating the exercise bank to equipment', () => {
  const defaults = [
    {
      name: 'Pull-ups',
      nameEn: 'Pull-ups',
      category: 'Avant-bras / Poigne',
      equipment: [['traction']],
    },
    { name: 'Planche', nameEn: 'Plank', category: 'Abdominaux / sangle abdominale' },
  ];

  it('fills the equipment of stored default exercises', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pull-ups', category: 'Avant-bras / Poigne' }];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.deepEqual(result[0].equipment, [['traction']]);
  });

  it('fills both the english name and the equipment of stored default exercises', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Pull-ups', category: 'Avant-bras / Poigne' }];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.equal(result[0].nameEn, 'Pull-ups');
    assert.deepEqual(result[0].equipment, [['traction']]);
  });

  it('gives bodyweight equipment to stored exercises without a default', () => {
    if (!core) return notImplemented();
    const bank = [{ id: 'a', name: 'Exo maison', category: 'Non classé' }];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.deepEqual(result[0].equipment, []);
  });

  it('keeps the equipment already stored on an exercise', () => {
    if (!core) return notImplemented();
    const bank = [
      { id: 'a', name: 'Pull-ups', category: 'Avant-bras / Poigne', equipment: [['halteres']] },
    ];
    const result = core.migrateExercises(bank, defaults, (i) => `n${i}`);
    assert.deepEqual(result[0].equipment, [['halteres']]);
  });
});
