const core = (() => {
  const EXERCISE_CATEGORIES = [
    'Abdominaux / sangle abdominale',
    'Adducteurs',
    'Avant-bras / Poigne',
    'Biceps',
    'Cardio / conditionnement',
    'Dos / dorsaux',
    'Épaules',
    'Fessiers',
    'Mobilité / récupération',
    'Pectoraux',
    'Quadriceps',
    'Trapèzes',
    'Triceps',
    'Complets / full body',
  ];

  const UNCLASSIFIED_CATEGORY = 'Non classé';

  const EQUIPMENT_OPTIONS = [
    { id: 'elastique', label: 'Élastique de résistance' },
    { id: 'halteres', label: 'Haltères' },
    { id: 'kettlebell', label: 'Kettlebell' },
    { id: 'barre', label: 'Barre + disques' },
    { id: 'traction', label: 'Barre de traction' },
    { id: 'paralleles', label: 'Barres parallèles' },
    { id: 'banc', label: 'Banc / box / step' },
    { id: 'corde', label: 'Corde à sauter' },
    { id: 'battle_rope', label: 'Battle rope' },
    { id: 'ballon', label: 'Slam ball / médecine ball' },
    { id: 'rameur', label: 'Rameur' },
    { id: 'velo', label: 'Vélo / elliptique' },
    { id: 'assault', label: 'Assault bike' },
    { id: 'tapis', label: 'Tapis de course' },
  ].sort((a, b) => a.label.localeCompare(b.label, 'fr'));

  const EQUIPMENT_IDS = new Set(EQUIPMENT_OPTIONS.map((option) => option.id));

  const SESSION_STYLES = {
    upper: {
      label: 'Haut du corps',
      categories: ['Épaules', 'Pectoraux', 'Dos / dorsaux', 'Biceps', 'Triceps', 'Trapèzes', 'Avant-bras / Poigne'],
    },
    lower: {
      label: 'Bas du corps',
      categories: ['Quadriceps', 'Adducteurs', 'Fessiers'],
    },
    core: {
      label: 'Core training',
      categories: ['Abdominaux / sangle abdominale'],
    },
    full: {
      label: 'Full body',
      categories: [
        'Abdominaux / sangle abdominale',
        'Adducteurs',
        'Avant-bras / Poigne',
        'Biceps',
        'Cardio / conditionnement',
        'Dos / dorsaux',
        'Épaules',
        'Fessiers',
        'Pectoraux',
        'Quadriceps',
        'Trapèzes',
        'Triceps',
        'Complets / full body',
      ],
    },
  };

  const GENERATOR_LIMITS = {
    exerciseCount: { min: 2, max: 30 },
    workTime: { min: 10, max: 45 },
    restTime: { min: 0, max: 30 },
    rounds: { min: 1, max: 10 },
    restBetweenRounds: { min: 0, max: 120 },
  };

  const GENERATOR_STEPS = {
    exerciseCount: 1,
    workTime: 5,
    restTime: 5,
    rounds: 1,
    restBetweenRounds: 15,
  };

  const GENERATOR_OPTIONS = Object.fromEntries(
    Object.entries(GENERATOR_LIMITS).map(([field, { min, max }]) => {
      const step = GENERATOR_STEPS[field];
      const options = [];
      for (let value = min; value <= max; value += step) options.push(value);
      return [field, options];
    })
  );

  const DEFAULT_EXERCISES = [
    { name: 'Bicycle crunches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Ciseaux abdominaux', category: 'Abdominaux / sangle abdominale' },
    { name: 'Crunches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Crunches rameur', category: 'Abdominaux / sangle abdominale', equipment: [['rameur']] },
    { name: 'Dead bugs', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage côté', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage simple', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage simple + déplacer poids gauche-droite', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage toucher épaules', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage toucher orteils', category: 'Abdominaux / sangle abdominale' },
    { name: 'Genou gauche coude droite + inverse', category: 'Abdominaux / sangle abdominale' },
    { name: 'Leg raises', category: 'Abdominaux / sangle abdominale' },
    { name: 'Levée de jambe', category: 'Abdominaux / sangle abdominale' },
    { name: 'Mountain climbers', category: 'Abdominaux / sangle abdominale' },
    { name: 'Mountain climber + pompe / à genou', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche avec saut', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche avion', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche / + coups de poings en avant', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche touche épaule', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche touche épaule et orteils', category: 'Abdominaux / sangle abdominale' },
    { name: 'Russian twists', category: 'Abdominaux / sangle abdominale' },
    { name: 'Sit-ups', category: 'Abdominaux / sangle abdominale' },
    { name: 'Shoulder taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Superman', category: 'Abdominaux / sangle abdominale' },
    { name: 'Touché épaule sur tapis / army', category: 'Abdominaux / sangle abdominale' },
    { name: 'V-ups', category: 'Abdominaux / sangle abdominale' },
    { name: 'Squats Malasana', category: 'Adducteurs' },
    { name: 'Squats sumo', category: 'Adducteurs' },
    { name: 'Pull-ups', category: 'Avant-bras / Poigne', equipment: [['traction']] },
    { name: 'Rowing', category: 'Avant-bras / Poigne', equipment: [['rameur']] },
    { name: 'Rowing inversé', category: 'Avant-bras / Poigne', equipment: [['traction']] },
    { name: 'Curl biceps barre supination', category: 'Avant-bras / Poigne', equipment: [['barre']] },
    { name: 'Curl biceps haltère', category: 'Avant-bras / Poigne', equipment: [['halteres']] },
    { name: 'Rowing unilatéral haltère / bûcheron', category: 'Avant-bras / Poigne', equipment: [['halteres']] },
    { name: 'Tirage corde infinie', category: 'Avant-bras / Poigne', equipment: [['elastique']] },
    { name: 'Tirage ski', category: 'Avant-bras / Poigne', equipment: [['rameur']] },
    { name: 'Curl biceps élastique', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Curl biceps marteau à l’élastique', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Curl unilatéral à l’élastique', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Maintien isométrique à 90°', category: 'Biceps', equipment: [['halteres'], ['elastique']] },
    { name: 'Tractions supination', category: 'Biceps', equipment: [['traction']] },
    { name: 'Assault bike', category: 'Cardio / conditionnement', equipment: [['assault']] },
    { name: 'Battle rope', category: 'Cardio / conditionnement', equipment: [['battle_rope']] },
    { name: 'Burpee walk', category: 'Cardio / conditionnement' },
    { name: 'Burpees', category: 'Cardio / conditionnement' },
    { name: 'Corde à sauter', category: 'Cardio / conditionnement', equipment: [['corde']] },
    { name: 'Jumping jacks', category: 'Cardio / conditionnement' },
    { name: 'Jumping jacks + squats', category: 'Cardio / conditionnement' },
    { name: 'Montées de genoux sur place', category: 'Cardio / conditionnement' },
    { name: 'Rameur', category: 'Cardio / conditionnement', equipment: [['rameur']] },
    { name: 'Sautiller sur place', category: 'Cardio / conditionnement' },
    { name: 'Shadow boxing', category: 'Cardio / conditionnement' },
    { name: 'Sprint sur place (tipping)', category: 'Cardio / conditionnement' },
    { name: 'Sprint tapis de course', category: 'Cardio / conditionnement', equipment: [['tapis']] },
    { name: 'Vélo', category: 'Cardio / conditionnement', equipment: [['velo']] },
    { name: 'Vélo elliptique', category: 'Cardio / conditionnement', equipment: [['velo']] },
    { name: 'Soulevé de terre', category: 'Dos / dorsaux', equipment: [['barre'], ['halteres']] },
    { name: 'Développé couché', category: 'Épaules', equipment: [['barre', 'banc']] },
    { name: 'Développé épaules à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Dips', category: 'Épaules', equipment: [['paralleles']] },
    { name: 'Dips banc', category: 'Épaules', equipment: [['banc']] },
    { name: 'Dips barres parallèles', category: 'Épaules', equipment: [['paralleles']] },
    { name: 'Élévations frontales', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Élévations frontales à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Élévations latérales', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Élévations latérales à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Face pull à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Gainage commando', category: 'Épaules' },
    { name: 'Handstand push-ups', category: 'Épaules' },
    { name: 'Oiseau', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Oiseau à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Oiseau buste penché', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Pike push-ups', category: 'Épaules' },
    { name: 'Pompes / à genou', category: 'Épaules' },
    { name: 'Pompes archers / à genou', category: 'Épaules' },
    { name: 'Pompes déclinées', category: 'Épaules' },
    { name: 'Pompes inclinées', category: 'Épaules' },
    { name: 'Pompes mains écartées', category: 'Épaules' },
    { name: 'Pompes serrées / losange', category: 'Épaules' },
    { name: 'Pompes spiderman', category: 'Épaules' },
    { name: 'Pompes toucher épaules', category: 'Épaules' },
    { name: 'Pompes rotation pointé ciel', category: 'Épaules' },
    { name: 'Rotation externe à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Shoulder press', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Slam balls', category: 'Épaules', equipment: [['ballon']] },
    { name: 'Snatch', category: 'Épaules', equipment: [['kettlebell'], ['barre']] },
    { name: 'Thrusters', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Y-raise à l’élastique', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Pigeon Good morning', category: 'Fessiers' },
    { name: 'Posture de la prière', category: 'Mobilité / récupération' },
    { name: 'Fentes alternées arrière', category: 'Quadriceps' },
    { name: 'Fentes alternées avant', category: 'Quadriceps' },
    { name: 'Fentes alternées côté + saut', category: 'Quadriceps' },
    { name: 'Fentes alternées en marchant', category: 'Quadriceps' },
    { name: 'Fentes alternées en marchant avec poids', category: 'Quadriceps', equipment: [['halteres']] },
    { name: 'Fentes alternées sautées', category: 'Quadriceps' },
    { name: 'Fentes bulgares sur banc', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Chaise', category: 'Quadriceps' },
    { name: 'Saut devant squat', category: 'Quadriceps' },
    { name: 'Saut sur box', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Squats', category: 'Quadriceps' },
    { name: 'Squats 1,2 jump', category: 'Quadriceps' },
    { name: 'Squats avec poids / kettlebell', category: 'Quadriceps', equipment: [['halteres'], ['kettlebell']] },
    { name: 'Squats sautés', category: 'Quadriceps' },
    { name: 'Squats touché sol entre jambes', category: 'Quadriceps' },
    { name: 'Squats wall ball', category: 'Quadriceps', equipment: [['ballon']] },
    { name: 'Step-ups', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Extension au-dessus de la tête à l’élastique', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Extension triceps unilatérale à l’élastique', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Kick-back à l’élastique', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Pompes diamant', category: 'Triceps' },
    { name: 'Pompes prise serrée', category: 'Triceps' },
    { name: 'Push-down à l’élastique', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Kettlebell swings', category: 'Complets / full body', equipment: [['kettlebell']] },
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

  function sortByName(list) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  function stripAccents(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function normalizeEquipment(equipment) {
    if (!Array.isArray(equipment)) return [];
    return equipment.filter(
      (combo) => Array.isArray(combo) && combo.length > 0 && combo.every((id) => EQUIPMENT_IDS.has(id))
    );
  }

  function isExerciseFeasible(exercise, available) {
    const combos = exercise.equipment || [];
    return combos.length === 0 || combos.some((combo) => combo.every((id) => available.includes(id)));
  }

  function filterExercisesByEquipment(exercises, available) {
    return exercises.filter((e) => isExerciseFeasible(e, available));
  }

  function normalizeExercises(exercises) {
    const known = [...EXERCISE_CATEGORIES, UNCLASSIFIED_CATEGORY];
    return exercises.map((e) => ({
      ...e,
      category: known.includes(e.category) ? e.category : UNCLASSIFIED_CATEGORY,
      equipment: normalizeEquipment(e.equipment),
    }));
  }

  function sameName(a, b) {
    return stripAccents(a.trim().toLowerCase()) === stripAccents(b.trim().toLowerCase());
  }

  function mergeExerciseBank(exercises, defaults, generateId) {
    const merged = [...exercises];
    for (const definition of defaults) {
      if (!merged.some((e) => sameName(e.name, definition.name))) {
        merged.push({
          id: generateId(),
          name: definition.name,
          category: definition.category,
          equipment: normalizeEquipment(definition.equipment),
        });
      }
    }
    return merged;
  }

  function migrateExercises(exercises, defaults, generateId) {
    const known = [...EXERCISE_CATEGORIES, UNCLASSIFIED_CATEGORY];
    const wasLegacy = !exercises.some((e) => known.includes(e.category));
    const enriched = exercises.map((e) => {
      if (e.equipment !== undefined) return e;
      const match = defaults.find((d) => sameName(d.name, e.name));
      return match ? { ...e, equipment: normalizeEquipment(match.equipment) } : e;
    });
    let migrated = normalizeExercises(enriched);
    if (wasLegacy) migrated = mergeExerciseBank(migrated, defaults, generateId);
    return migrated;
  }

  function groupByCategory(exercises) {
    const groups = new Map();
    for (const ex of exercises) {
      if (!groups.has(ex.category)) groups.set(ex.category, []);
      groups.get(ex.category).push(ex);
    }
    const categories = [...groups.keys()].sort((a, b) => {
      if (a === UNCLASSIFIED_CATEGORY) return 1;
      if (b === UNCLASSIFIED_CATEGORY) return -1;
      return a.localeCompare(b, 'fr');
    });
    return categories.map((category) => ({
      category,
      exercises: sortByName(groups.get(category)),
    }));
  }

  function filterExercises(exercises, query) {
    const needle = stripAccents(query.trim().toLowerCase());
    if (!needle) return [...exercises];
    return exercises.filter((e) => stripAccents(e.name.toLowerCase()).includes(needle));
  }

  function validateGeneratorParams(params) {
    const ERROR_CODES = {
      exerciseCount: 'GENERATOR_EXERCISE_COUNT',
      workTime: 'GENERATOR_WORK_TIME',
      restTime: 'GENERATOR_REST',
      rounds: 'GENERATOR_ROUNDS',
      restBetweenRounds: 'GENERATOR_ROUND_REST',
    };
    const errors = [];
    for (const [field, limits] of Object.entries(GENERATOR_LIMITS)) {
      const value = params[field];
      if (!Number.isInteger(value) || value < limits.min || value > limits.max) {
        errors.push(ERROR_CODES[field]);
      }
    }
    if (!SESSION_STYLES[params.style]) errors.push('GENERATOR_STYLE');
    return errors;
  }

  function shuffle(list, random) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  const EXERCISE_ORDER = [
    ['Cardio / conditionnement'],
    ['Complets / full body', 'Quadriceps', 'Adducteurs', 'Fessiers'],
    ['Épaules', 'Pectoraux', 'Dos / dorsaux', 'Trapèzes'],
    ['Biceps', 'Triceps', 'Avant-bras / Poigne'],
    ['Abdominaux / sangle abdominale'],
    ['Mobilité / récupération'],
  ];

  const MUSCLE_FAMILIES = {
    'Cardio / conditionnement': 'cardio',
    'Complets / full body': 'full',
    'Quadriceps': 'legs',
    'Adducteurs': 'legs',
    'Fessiers': 'legs',
    'Épaules': 'push',
    'Pectoraux': 'push',
    'Triceps': 'push',
    'Dos / dorsaux': 'pull',
    'Trapèzes': 'pull',
    'Biceps': 'pull',
    'Avant-bras / Poigne': 'pull',
    'Abdominaux / sangle abdominale': 'core',
  };

  const MAX_SAME_FAMILY_IN_A_ROW = 2;

  function categoryOrderRank(category) {
    const rank = EXERCISE_ORDER.findIndex((group) => group.includes(category));
    return rank === -1 ? EXERCISE_ORDER.length - 2 : rank;
  }

  function muscleFamilyOf(category) {
    return MUSCLE_FAMILIES[category] || category;
  }

  function orderSessionExercises(picked) {
    const ordered = picked
      .map((ex, index) => ({ ex, index }))
      .sort((a, b) =>
        categoryOrderRank(a.ex.category) - categoryOrderRank(b.ex.category) || a.index - b.index
      )
      .map((item) => item.ex);
    for (let i = MAX_SAME_FAMILY_IN_A_ROW; i < ordered.length; i++) {
      const family = muscleFamilyOf(ordered[i].category);
      if (family !== muscleFamilyOf(ordered[i - 1].category)) continue;
      if (family !== muscleFamilyOf(ordered[i - 2].category)) continue;
      let j = i + 1;
      while (j < ordered.length && muscleFamilyOf(ordered[j].category) === family) j++;
      if (j < ordered.length) [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
    return ordered;
  }

  function generateSessionExercises(exercises, count, styleId, random = Math.random, available = []) {
    const style = SESSION_STYLES[styleId];
    if (!style) return [];
    const feasible = filterExercisesByEquipment(exercises, available);
    const pool = feasible.filter((e) => style.categories.includes(e.category));
    const extras = feasible.filter((e) => !style.categories.includes(e.category));
    const picked = [];
    const chosen = new Set();
    const groups = shuffle(
      style.categories
        .map((category) => shuffle(pool.filter((e) => e.category === category), random))
        .filter((g) => g.length > 0),
      random
    );
    let exhausted = false;
    while (picked.length < count && !exhausted) {
      exhausted = true;
      for (const group of groups) {
        const next = group.find((e) => !chosen.has(e.id));
        if (next) {
          chosen.add(next.id);
          picked.push(next);
          exhausted = false;
          if (picked.length === count) break;
        }
      }
    }
    for (const ex of shuffle(extras, random)) {
      if (picked.length === count) break;
      if (!chosen.has(ex.id)) {
        chosen.add(ex.id);
        picked.push(ex);
      }
    }
    return orderSessionExercises(picked);
  }

  function estimateSessionDuration({ exerciseCount, workTime, restTime, rounds, restBetweenRounds }) {
    const totalSeconds = rounds * exerciseCount * (workTime + restTime) + (rounds - 1) * restBetweenRounds;
    return Math.max(1, Math.ceil(totalSeconds / 60));
  }

  function createExerciseBank(definitions, generateId) {
    return definitions.map((entry) => {
      const { name, category } = typeof entry === 'string' ? { name: entry } : entry;
      return {
        id: generateId(),
        name,
        category: category || UNCLASSIFIED_CATEGORY,
        equipment: normalizeEquipment(entry.equipment),
      };
    });
  }

  function addExercise(exercises, name, generateId, category) {
    const trimmed = name.trim();
    if (!trimmed) return { exercises, error: 'EMPTY_NAME' };
    if (exercises.some((e) => e.name.toLowerCase() === trimmed.toLowerCase())) {
      return { exercises, error: 'DUPLICATE' };
    }
    const next = [
      ...exercises,
      { id: generateId(), name: trimmed, category: category || UNCLASSIFIED_CATEGORY, equipment: [] },
    ];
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

  function setExerciseCategory(exercises, id, category) {
    return exercises.map((e) => (e.id === id ? { ...e, category } : e));
  }

  const PULL_TO_REFRESH = {
    THRESHOLD: 70,
    MAX: 120,
    RESISTANCE: 0.4,
  };

  function resistedPull(deltaY) {
    if (!Number.isFinite(deltaY) || deltaY <= 0) return 0;
    return Math.min(deltaY * PULL_TO_REFRESH.RESISTANCE, PULL_TO_REFRESH.MAX);
  }

  function shouldRefreshOnRelease(pull) {
    return pull >= PULL_TO_REFRESH.THRESHOLD;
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
    EXERCISE_CATEGORIES,
    UNCLASSIFIED_CATEGORY,
    EQUIPMENT_OPTIONS,
    DEFAULT_EXERCISES,
    SESSION_STYLES,
    GENERATOR_LIMITS,
    GENERATOR_OPTIONS,
    validateSession,
    nextSessionNumber,
    addSession,
    updateSession,
    deleteSession,
    sortSessions,
    normalizeExercises,
    migrateExercises,
    mergeExerciseBank,
    groupByCategory,
    filterExercises,
    filterExercisesByEquipment,
    validateGeneratorParams,
    generateSessionExercises,
    orderSessionExercises,
    muscleFamilyOf,
    estimateSessionDuration,
    createExerciseBank,
    addExercise,
    renameExercise,
    setExerciseCategory,
    deleteExercise,
    formatRest,
    formatDate,
    resistedPull,
    shouldRefreshOnRelease,
    createStorage,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = core;
}
