const core = (() => {
  const DEFAULT_EXERCISE_NAMES = [
    'Pompes',
    'Squats',
    'Burpees',
    'Mountain climbers',
    'Jumping jacks',
    'Planche',
    'Fentes',
    'Abdos crunch',
    'Dips sur chaise',
    'Gainage latéral',
    'Corde à sauter',
    'Tractions',
    'Rowing haltère',
    'Développé épaules',
    'Squat sauté',
    'Montées genoux',
    'Superman',
    'Chaise murale',
    'Hip thrust',
    'Sprint sur place',
  ];

  function validateSession(payload) {
    const errors = [];
    if (!payload.date) errors.push('MISSING_DATE');
    if (!Number.isInteger(payload.number) || payload.number < 1) errors.push('INVALID_NUMBER');
    if (!Number.isInteger(payload.rounds) || payload.rounds < 1) errors.push('INVALID_ROUNDS');
    if (!Number.isInteger(payload.duration) || payload.duration < 1) errors.push('INVALID_DURATION');
    if (!Number.isInteger(payload.workTime) || payload.workTime < 1) errors.push('INVALID_WORK');
    if (!Number.isInteger(payload.restTime) || payload.restTime < 0) errors.push('INVALID_REST');
    if (!Array.isArray(payload.exercises) || payload.exercises.length === 0) errors.push('NO_EXERCISES');
    return errors;
  }

  function nextSessionNumber(sessions) {
    return sessions.reduce((max, s) => Math.max(max, s.number), 0) + 1;
  }

  function addSession(sessions, payload, id) {
    return [...sessions, { id, ...payload }];
  }

  function updateSession(sessions, id, payload) {
    return sessions.map((s) => (s.id === id ? { id, ...payload } : s));
  }

  function deleteSession(sessions, id) {
    return sessions.filter((s) => s.id !== id);
  }

  function sortSessions(sessions) {
    return [...sessions].sort((a, b) =>
      a.date === b.date ? b.number - a.number : a.date < b.date ? 1 : -1
    );
  }

  function createExerciseBank(names, generateId) {
    return names.map((name) => ({ id: generateId(), name }));
  }

  function addExercise(exercises, name, generateId) {
    const trimmed = name.trim();
    if (!trimmed) return { exercises, error: 'EMPTY_NAME' };
    if (exercises.some((e) => e.name.toLowerCase() === trimmed.toLowerCase())) {
      return { exercises, error: 'DUPLICATE' };
    }
    const next = [...exercises, { id: generateId(), name: trimmed }];
    next.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return { exercises: next, error: null };
  }

  function renameExercise(exercises, id, name) {
    const trimmed = name.trim();
    if (!trimmed) return { exercises, error: 'EMPTY_NAME' };
    return {
      exercises: exercises.map((e) => (e.id === id ? { ...e, name: trimmed } : e)),
      error: null,
    };
  }

  function deleteExercise(exercises, id) {
    return exercises.filter((e) => e.id !== id);
  }

  function formatRest(seconds) {
    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const rest = seconds % 60;
      return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
    }
    return `${seconds} s`;
  }

  function formatDate(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function createStorage(storage) {
    return {
      load(key, fallback) {
        try {
          const raw = storage.getItem(key);
          if (raw === null) return fallback;
          const value = JSON.parse(raw);
          return Array.isArray(value) ? value : fallback;
        } catch {
          return fallback;
        }
      },
      save(key, value) {
        storage.setItem(key, JSON.stringify(value));
      },
      has(key) {
        return storage.getItem(key) !== null;
      },
    };
  }

  return {
    DEFAULT_EXERCISE_NAMES,
    validateSession,
    nextSessionNumber,
    addSession,
    updateSession,
    deleteSession,
    sortSessions,
    createExerciseBank,
    addExercise,
    renameExercise,
    deleteExercise,
    formatRest,
    formatDate,
    createStorage,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = core;
}
