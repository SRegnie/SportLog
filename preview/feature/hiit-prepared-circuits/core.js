const core = (() => {
  const SUPPORTED_LANGUAGES = ['fr', 'en'];
  const DEFAULT_LANGUAGE = 'fr';
  const STORE_LANGUAGE = 'sportlog.lang';

  const CATEGORY_LABELS = {
    en: {
      'Abdominaux / sangle abdominale': 'Abs / core',
      'Adducteurs': 'Adductors',
      'Avant-bras / Poigne': 'Forearms / grip',
      'Biceps': 'Biceps',
      'Cardio / conditionnement': 'Cardio / conditioning',
      'Dos / dorsaux': 'Back / lats',
      'Épaules': 'Shoulders',
      'Fessiers': 'Glutes',
      'Mobilité / récupération': 'Mobility / recovery',
      'Pectoraux': 'Chest',
      'Quadriceps': 'Quadriceps',
      'Trapèzes': 'Traps',
      'Triceps': 'Triceps',
      'Complets / full body': 'Full body',
      'Non classé': 'Uncategorized',
    },
  };

  const TRANSLATIONS = {
    fr: {
      'app.subtitle': 'Circuit training',
      'settings.language': 'Langue',
      'tabs.session': 'Séance',
      'tabs.exercises': 'Exercices',
      'tabs.sessions': 'Historique',
      'form.styleLabel': 'Type de séance',
      'form.advanced': 'Réglages avancés',
      'form.equipment': 'Matériel',
      'form.equipmentNone': 'Aucun',
      'form.equipmentPreset.none': 'Aucun',
      'form.equipmentPreset.home': 'Maison',
      'form.equipmentPreset.gym': 'Salle de sport',
      'form.rounds': 'Nombre de tours',
      'form.count': 'Nombre d’exercices',
      'form.work': 'Travail (s)',
      'form.rest': 'Repos (s)',
      'form.roundRest': 'Repos entre les tours (s)',
      'form.generate': 'Prévisualiser la séance',
      'stepper.previous': 'Valeur précédente',
      'stepper.next': 'Valeur suivante',
      'recap.title': 'Ta séance',
      'recap.duration': 'Durée du circuit',
      'recap.durationNote': 'Hors échauffement et retour au calme',
      'recap.work': 'Travail par exercice',
      'recap.exerciseRest': 'Repos entre exercices',
      'recap.roundRest': 'Repos entre tours',
      'recap.sequence': 'Ordre des exercices',
      'recap.edit': 'Modifier',
      'recap.replace': 'Remplacer',
      'recap.adapt': 'Adapter',
      'recap.noAdaptations': 'Aucune variante compatible disponible.',
      'recap.regenerate': 'Régénérer',
      'prepared.save': 'Enregistrer pour plus tard',
      'prepared.title': 'Séances enregistrées',
      'prepared.summary': '#{number} · {style} · {count} ex. · {duration}',
      'prepared.open': 'Reprendre la séance',
      'prepared.remove': 'Retirer la séance préparée',
      'prepared.saved': 'Séance préparée enregistrée',
      'prepared.error': 'Enregistrement impossible. Réessayer.',
      'recap.log': 'Enregistrer comme réalisée',
      'runner.start': 'Démarrer la séance',
      'runner.exercise': 'Exercice {number}/{count}',
      'runner.next': 'À suivre',
      'runner.abandon': 'Abandonner',
      'runner.confirm': 'Abandonner cette séance sans l’enregistrer ?',
      'runner.done': 'Séance terminée',
      'feedback.more': 'Voir le commentaire',
      'feedback.add': 'Ajouter mon ressenti',
      'feedback.edit': 'Modifier mon ressenti',
      'feedback.skip': 'Passer',
      'feedback.hint': 'Tout est facultatif. De 1 (faible) à 5 (élevé). Appuyez à nouveau pour effacer une réponse.',
      'feedback.difficulty': 'Difficulté',
      'feedback.fatigue': 'Fatigue',
      'feedback.satisfaction': 'Satisfaction',
      'feedback.pain': 'Douleur',
      'feedback.yes': 'Oui',
      'feedback.no': 'Non',
      'feedback.zones': 'Zones douloureuses',
      'feedback.intensity': 'Intensité globale',
      'feedback.comment': 'Commentaire (1 000 caractères max.)',
      'feedback.invalid': 'Vérifiez vos réponses.',
      'feedback.neck': 'Cou',
      'feedback.shoulders': 'Épaules',
      'feedback.arms': 'Bras',
      'feedback.wristsHands': 'Poignets et mains',
      'feedback.back': 'Dos',
      'feedback.lowerBack': 'Bas du dos',
      'feedback.abdomen': 'Abdomen',
      'feedback.hipsGlutes': 'Hanches et fessiers',
      'feedback.thighs': 'Cuisses',
      'feedback.knees': 'Genoux',
      'feedback.calves': 'Mollets',
      'feedback.anklesFeet': 'Chevilles et pieds',
      'feedback.other': 'Autre',
      'runner.saveError': 'Enregistrement impossible. Réessayer.',
      'runner.retry': 'Réessayer',
      'recap.back': 'Revenir aux réglages de la séance',
      'recap.retry': 'Générer une nouvelle séance',
      'recap.go': 'Go 💪',
      'stats.exercises': 'exercices',
      'stats.rounds': 'tours',
      'stats.min': 'min',
      'stats.perEx': 's / ex.',
      'stats.rest': 'repos',
      'stats.restRounds': 'repos tours',
      'sessions.empty': 'Aucune séance enregistrée.',
      'sessions.title': 'Séance #{number}',
      'prepared.hiit': 'HIIT #{number}',
      'prepared.video': 'Tabata sans matériel · 12 min',
      'sessions.sourceSaved': 'Séance #{number}',
      'sessions.sourceRandom': 'Aléatoire',
      'sessions.exerciseDeleted': '(supprimé)',
      'sessions.delete': 'Supprimer',
      'sessions.confirmDelete': 'Supprimer cette séance ?',
      'exercises.empty': 'La banque d’exercices est vide.',
      'exercises.noresult': 'Aucun exercice ne correspond à la recherche.',
      'search.placeholder': 'Rechercher un exercice…',
      'search.aria': 'Rechercher un exercice',
      'fab.newExercise': 'Nouvel exercice',
      'sheet.title': 'Nouvel exercice',
      'sheet.close': 'Fermer',
      'sheet.name': 'Nom de l’exercice',
      'sheet.nameAria': 'Nom de l’exercice',
      'sheet.category': 'Catégorie',
      'sheet.categoryAria': 'Catégorie du nouvel exercice',
      'sheet.cancel': 'Annuler',
      'sheet.save': 'Enregistrer',
      'row.renameAria': 'Renommer l’exercice',
      'row.deleteAria': 'Supprimer l’exercice',
      'row.saveAria': 'Enregistrer le nouveau nom',
      'row.cancelAria': 'Annuler la modification',
      'toast.exerciseRenamed': 'Exercice renommé',
      'toast.exerciseAdded': 'Exercice ajouté',
      'toast.duplicate': 'Cet exercice existe déjà',
      'toast.emptyBank': 'La banque d’exercices est vide',
      'toast.nameRequired': 'Le nom de l’exercice est requis',
      'toast.editFailed': 'Modification impossible',
      'toast.invalidForm': 'Formulaire invalide',
      'toast.invalidSession': 'Séance invalide',
      'toast.sessionSaved': 'Séance enregistrée dans l’historique',
      'errors.MISSING_DATE': 'La date est requise',
      'errors.INVALID_NUMBER': 'Le numéro de séance doit être au moins 1',
      'errors.INVALID_ROUNDS': 'Le nombre de tours doit être au moins 1',
      'errors.INVALID_DURATION': 'La durée doit être au moins 1 minute',
      'errors.INVALID_WORK': 'Le temps d’exercice doit être au moins 1 seconde',
      'errors.INVALID_REST': 'Le temps de repos doit être 0 ou plus',
      'errors.NO_EXERCISES': 'Sélectionnez au moins un exercice',
      'errors.GENERATOR_EXERCISE_COUNT': 'Le nombre d’exercices doit être entre 2 et 30',
      'errors.GENERATOR_WORK_TIME': 'La durée d’exercice doit être entre 10 et 45 secondes',
      'errors.GENERATOR_REST': 'Le repos entre exercices doit être entre 0 et 30 secondes',
      'errors.GENERATOR_ROUNDS': 'Le nombre de tours doit être entre 1 et 10',
      'errors.GENERATOR_ROUND_REST': 'Le repos entre les tours doit être entre 0 et 120 secondes',
      'errors.GENERATOR_STYLE': 'Choisissez un style de séance',
      'aria.rounds': 'Nombre de tours',
      'aria.count': 'Nombre d’exercices',
      'aria.work': 'Temps de travail en secondes',
      'aria.rest': 'Repos en secondes',
      'aria.roundRest': 'Repos entre les tours en secondes',
      'aria.style': 'Type de séance',
      'aria.equipment': 'Matériel disponible',
      'tabs.timer': 'Minuteur',
      'timer.mode.countdown': 'Minuteur',
      'timer.mode.stopwatch': 'Chrono',
      'timer.mode.interval': 'Intervalles',
      'timer.duration': 'Durée (s)',
      'timer.prepare': 'Départ différé (s)',
      'timer.work': 'Travail (s)',
      'timer.rest': 'Repos (s)',
      'timer.roundRest': 'Repos entre les tours (s)',
      'timer.rounds': 'Tours',
      'timer.start': 'Démarrer',
      'timer.pause': 'Pause',
      'timer.resume': 'Reprendre',
      'timer.reset': 'Réinitialiser',
      'timer.lap': 'Tour',
      'timer.lapLabel': 'Tour {number}',
      'timer.phase.prepare': 'Préparation',
      'timer.phase.work': 'Travail',
      'timer.phase.rest': 'Repos',
      'timer.phase.roundRest': 'Repos entre les tours',
      'timer.phaseCount': 'Tour {round}/{rounds}',
      'timer.finished': 'Terminé !',
      'errors.TIMER_DURATION': 'La durée du minuteur doit être entre 5 et 600 secondes',
      'errors.TIMER_PREPARE': 'Le départ différé doit être entre 0 et 30 secondes',
      'errors.TIMER_WORK': 'Le temps de travail doit être entre 5 et 300 secondes',
      'errors.TIMER_REST': 'Le temps de repos doit être entre 0 et 120 secondes',
      'errors.TIMER_ROUND_REST': 'Le repos entre les tours doit être entre 0 et 300 secondes',
      'errors.TIMER_ROUNDS': 'Le nombre de tours doit être entre 1 et 20',
      'aria.timerDuration': 'Durée du minuteur en secondes',
      'aria.timerPrepare': 'Départ différé en secondes',
      'aria.timerWork': 'Temps de travail en secondes',
      'aria.theme': 'Choisir un thème',
      'themeSheet.title': 'Thème',
      'themeSheet.auto': 'Auto',
      'themeSheet.nuit': 'Nuit',
      'themeSheet.clair': 'Clair',
      'themeSheet.papier': 'Papier',
      'themeSheet.contraste': 'Contraste',
      'themeSheet.aurore': 'Aurore',
    },
    en: {
      'app.subtitle': 'Circuit training',
      'settings.language': 'Language',
      'tabs.session': 'Workout',
      'tabs.exercises': 'Exercises',
      'tabs.sessions': 'History',
      'form.styleLabel': 'Workout type',
      'form.advanced': 'Advanced settings',
      'form.equipment': 'Equipment',
      'form.equipmentNone': 'None',
      'form.equipmentPreset.none': 'None',
      'form.equipmentPreset.home': 'Home',
      'form.equipmentPreset.gym': 'Gym',
      'form.rounds': 'Rounds',
      'form.count': 'Number of exercises',
      'form.work': 'Work (s)',
      'form.rest': 'Rest (s)',
      'form.roundRest': 'Rest between rounds (s)',
      'form.generate': 'Review workout',
      'stepper.previous': 'Previous value',
      'stepper.next': 'Next value',
      'recap.title': 'Your workout',
      'recap.duration': 'Circuit duration',
      'recap.durationNote': 'Excludes warm-up and cool-down',
      'recap.work': 'Work per exercise',
      'recap.exerciseRest': 'Rest between exercises',
      'recap.roundRest': 'Rest between rounds',
      'recap.sequence': 'Exercise order',
      'recap.edit': 'Edit',
      'recap.replace': 'Replace',
      'recap.adapt': 'Adapt',
      'recap.noAdaptations': 'No compatible variation available.',
      'recap.regenerate': 'Regenerate',
      'prepared.save': 'Save for later',
      'prepared.title': 'Saved workouts',
      'prepared.summary': '#{number} · {style} · {count} ex. · {duration}',
      'prepared.open': 'Resume workout',
      'prepared.remove': 'Remove prepared workout',
      'prepared.saved': 'Prepared workout saved',
      'prepared.error': 'Unable to save. Try again.',
      'recap.log': 'Log as completed',
      'runner.start': 'Start workout',
      'runner.exercise': 'Exercise {number}/{count}',
      'runner.next': 'Up next',
      'runner.abandon': 'Abandon workout',
      'runner.confirm': 'Abandon this workout without logging it?',
      'runner.done': 'Workout complete',
      'feedback.more': 'View comment',
      'feedback.add': 'Add feedback',
      'feedback.edit': 'Edit feedback',
      'feedback.skip': 'Skip',
      'feedback.hint': 'All fields are optional. Rate from 1 (low) to 5 (high). Tap again to clear an answer.',
      'feedback.difficulty': 'Difficulty',
      'feedback.fatigue': 'Fatigue',
      'feedback.satisfaction': 'Satisfaction',
      'feedback.pain': 'Pain',
      'feedback.yes': 'Yes',
      'feedback.no': 'No',
      'feedback.zones': 'Pain areas',
      'feedback.intensity': 'Overall intensity',
      'feedback.comment': 'Comment (1,000 characters max.)',
      'feedback.invalid': 'Check your answers.',
      'feedback.neck': 'Neck',
      'feedback.shoulders': 'Shoulders',
      'feedback.arms': 'Arms',
      'feedback.wristsHands': 'Wrists and hands',
      'feedback.back': 'Back',
      'feedback.lowerBack': 'Lower back',
      'feedback.abdomen': 'Abdomen',
      'feedback.hipsGlutes': 'Hips and glutes',
      'feedback.thighs': 'Thighs',
      'feedback.knees': 'Knees',
      'feedback.calves': 'Calves',
      'feedback.anklesFeet': 'Ankles and feet',
      'feedback.other': 'Other',
      'runner.saveError': 'Unable to save. Try again.',
      'runner.retry': 'Try again',
      'recap.back': 'Back to workout settings',
      'recap.retry': 'Generate a new workout',
      'recap.go': 'Go 💪',
      'stats.exercises': 'exercises',
      'stats.rounds': 'rounds',
      'stats.min': 'min',
      'stats.perEx': 's / ex.',
      'stats.rest': 'rest',
      'stats.restRounds': 'rest between rounds',
      'sessions.empty': 'No workouts logged yet.',
      'sessions.title': 'Workout #{number}',
      'prepared.hiit': 'HIIT #{number}',
      'prepared.video': 'No-equipment Tabata · 12 min',
      'sessions.sourceSaved': 'Workout #{number}',
      'sessions.sourceRandom': 'Random',
      'sessions.exerciseDeleted': '(deleted)',
      'sessions.delete': 'Delete',
      'sessions.confirmDelete': 'Delete this workout?',
      'exercises.empty': 'The exercise bank is empty.',
      'exercises.noresult': 'No exercise matches your search.',
      'search.placeholder': 'Search an exercise…',
      'search.aria': 'Search an exercise',
      'fab.newExercise': 'New exercise',
      'sheet.title': 'New exercise',
      'sheet.close': 'Close',
      'sheet.name': 'Exercise name',
      'sheet.nameAria': 'Exercise name',
      'sheet.category': 'Category',
      'sheet.categoryAria': 'New exercise category',
      'sheet.cancel': 'Cancel',
      'sheet.save': 'Save',
      'row.renameAria': 'Rename exercise',
      'row.deleteAria': 'Delete exercise',
      'row.saveAria': 'Save the new name',
      'row.cancelAria': 'Cancel edit',
      'toast.exerciseRenamed': 'Exercise renamed',
      'toast.exerciseAdded': 'Exercise added',
      'toast.duplicate': 'This exercise already exists',
      'toast.emptyBank': 'The exercise bank is empty',
      'toast.nameRequired': 'Exercise name is required',
      'toast.editFailed': 'Edit failed',
      'toast.invalidForm': 'Invalid form',
      'toast.invalidSession': 'Invalid workout',
      'toast.sessionSaved': 'Workout saved to history',
      'errors.MISSING_DATE': 'The date is required',
      'errors.INVALID_NUMBER': 'The workout number must be at least 1',
      'errors.INVALID_ROUNDS': 'The number of rounds must be at least 1',
      'errors.INVALID_DURATION': 'The duration must be at least 1 minute',
      'errors.INVALID_WORK': 'The exercise time must be at least 1 second',
      'errors.INVALID_REST': 'The rest time must be 0 or more',
      'errors.NO_EXERCISES': 'Select at least one exercise',
      'errors.GENERATOR_EXERCISE_COUNT': 'The number of exercises must be between 2 and 30',
      'errors.GENERATOR_WORK_TIME': 'The exercise duration must be between 10 and 45 seconds',
      'errors.GENERATOR_REST': 'The rest between exercises must be between 0 and 30 seconds',
      'errors.GENERATOR_ROUNDS': 'The number of rounds must be between 1 and 10',
      'errors.GENERATOR_ROUND_REST': 'The rest between rounds must be between 0 and 120 seconds',
      'errors.GENERATOR_STYLE': 'Choose a workout style',
      'aria.rounds': 'Number of rounds',
      'aria.count': 'Number of exercises',
      'aria.work': 'Work time in seconds',
      'aria.rest': 'Rest in seconds',
      'aria.roundRest': 'Rest between rounds in seconds',
      'aria.style': 'Workout type',
      'aria.equipment': 'Available equipment',
      'tabs.timer': 'Timer',
      'timer.mode.countdown': 'Countdown',
      'timer.mode.stopwatch': 'Stopwatch',
      'timer.mode.interval': 'Intervals',
      'timer.duration': 'Duration (s)',
      'timer.prepare': 'Delayed start (s)',
      'timer.work': 'Work (s)',
      'timer.rest': 'Rest (s)',
      'timer.roundRest': 'Rest between rounds (s)',
      'timer.rounds': 'Rounds',
      'timer.start': 'Start',
      'timer.pause': 'Pause',
      'timer.resume': 'Resume',
      'timer.reset': 'Reset',
      'timer.lap': 'Lap',
      'timer.lapLabel': 'Lap {number}',
      'timer.phase.prepare': 'Get ready',
      'timer.phase.work': 'Work',
      'timer.phase.rest': 'Rest',
      'timer.phase.roundRest': 'Rest between rounds',
      'timer.phaseCount': 'Round {round}/{rounds}',
      'timer.finished': 'Finished!',
      'errors.TIMER_DURATION': 'The timer duration must be between 5 and 600 seconds',
      'errors.TIMER_PREPARE': 'The delayed start must be between 0 and 30 seconds',
      'errors.TIMER_WORK': 'The work time must be between 5 and 300 seconds',
      'errors.TIMER_REST': 'The rest time must be between 0 and 120 seconds',
      'errors.TIMER_ROUND_REST': 'The rest between rounds must be between 0 and 300 seconds',
      'errors.TIMER_ROUNDS': 'The number of rounds must be between 1 and 20',
      'aria.timerDuration': 'Timer duration in seconds',
      'aria.timerPrepare': 'Delayed start in seconds',
      'aria.timerWork': 'Work time in seconds',
      'aria.theme': 'Choose a theme',
      'themeSheet.title': 'Theme',
      'themeSheet.auto': 'Auto',
      'themeSheet.nuit': 'Dark',
      'themeSheet.clair': 'Light',
      'themeSheet.papier': 'Paper',
      'themeSheet.contraste': 'High Contrast',
      'themeSheet.aurore': 'Aurora',
    },
  };

  function translate(lang, key, vars) {
    const dictionaries = [TRANSLATIONS[lang], TRANSLATIONS[DEFAULT_LANGUAGE]];
    let text;
    for (const dict of dictionaries) {
      if (dict && key in dict) {
        text = dict[key];
        break;
      }
    }
    if (text === undefined) return key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }

  function loadLanguage(storage) {
    const stored = storage.getItem(STORE_LANGUAGE);
    return SUPPORTED_LANGUAGES.includes(stored) ? stored : DEFAULT_LANGUAGE;
  }

  function saveLanguage(storage, lang) {
    if (!SUPPORTED_LANGUAGES.includes(lang)) return;
    storage.setItem(STORE_LANGUAGE, lang);
  }

  function categoryLabel(category, lang) {
    if (lang === DEFAULT_LANGUAGE) return category;
    return (CATEGORY_LABELS[lang] && CATEGORY_LABELS[lang][category]) || category;
  }

  function exerciseLabel(exercise, lang) {
    if (lang === DEFAULT_LANGUAGE) return exercise.name;
    return exercise.nameEn || exercise.name;
  }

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
    { id: 'elastique', label: 'Élastique de résistance', labelEn: 'Resistance band' },
    { id: 'halteres', label: 'Haltères', labelEn: 'Dumbbells' },
    { id: 'kettlebell', label: 'Kettlebell', labelEn: 'Kettlebell' },
    { id: 'barre', label: 'Barre + disques', labelEn: 'Barbell + plates' },
    { id: 'traction', label: 'Barre de traction', labelEn: 'Pull-up bar' },
    { id: 'paralleles', label: 'Barres parallèles', labelEn: 'Parallel bars' },
    { id: 'banc', label: 'Banc / box / step', labelEn: 'Bench / box / step' },
    { id: 'corde', label: 'Corde à sauter', labelEn: 'Jump rope' },
    { id: 'battle_rope', label: 'Battle rope', labelEn: 'Battle rope' },
    { id: 'ballon', label: 'Slam ball / médecine ball', labelEn: 'Slam ball / medicine ball' },
    { id: 'rameur', label: 'Rameur', labelEn: 'Rowing machine' },
    { id: 'velo', label: 'Vélo / elliptique', labelEn: 'Bike / elliptical' },
    { id: 'assault', label: 'Assault bike', labelEn: 'Assault bike' },
    { id: 'tapis', label: 'Tapis de course', labelEn: 'Treadmill' },
  ].sort((a, b) => a.label.localeCompare(b.label, 'fr'));

  const EQUIPMENT_IDS = new Set(EQUIPMENT_OPTIONS.map((option) => option.id));

  const SESSION_STYLES = {
    upper: {
      label: 'Haut du corps',
      labelEn: 'Upper body',
      categories: ['Épaules', 'Pectoraux', 'Dos / dorsaux', 'Biceps', 'Triceps', 'Trapèzes', 'Avant-bras / Poigne'],
    },
    lower: {
      label: 'Bas du corps',
      labelEn: 'Lower body',
      categories: ['Quadriceps', 'Adducteurs', 'Fessiers'],
    },
    core: {
      label: 'Core training',
      labelEn: 'Core training',
      categories: ['Abdominaux / sangle abdominale'],
    },
    full: {
      label: 'Full body',
      labelEn: 'Full body',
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
    { name: 'Bicycle crunches', nameEn: 'Bicycle crunches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Ciseaux abdominaux', nameEn: 'Scissor kicks', category: 'Abdominaux / sangle abdominale' },
    { name: 'Crunches', nameEn: 'Crunches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Crunches rameur', nameEn: 'Rowing crunches', category: 'Abdominaux / sangle abdominale', equipment: [['rameur']] },
    { name: 'Dead bugs', nameEn: 'Dead bugs', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage côté', nameEn: 'Side plank', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage simple', nameEn: 'Plank', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage simple + déplacer poids gauche-droite', nameEn: 'Plank with side-to-side weight shifts', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage toucher épaules', nameEn: 'Plank shoulder taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Gainage toucher orteils', nameEn: 'Plank toe taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Genou gauche coude droite + inverse', nameEn: 'Opposite knee-to-elbow crunches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Leg raises', nameEn: 'Leg raises', category: 'Abdominaux / sangle abdominale' },
    { name: 'Levée de jambe', nameEn: 'Single leg raises', category: 'Abdominaux / sangle abdominale' },
    { name: 'Mountain climbers', nameEn: 'Mountain climbers', category: 'Abdominaux / sangle abdominale' },
    { name: 'Mountain climber + pompe / à genou', nameEn: 'Mountain climber + push-up / on knees', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche', nameEn: 'Plank', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche avec saut', nameEn: 'Plank jumps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche avion', nameEn: 'Airplane plank', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche / + coups de poings en avant', nameEn: 'Plank + straight punches', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche touche épaule', nameEn: 'Plank shoulder taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Planche touche épaule et orteils', nameEn: 'Plank shoulder and toe taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Russian twists', nameEn: 'Russian twists', category: 'Abdominaux / sangle abdominale' },
    { name: 'Sit-ups', nameEn: 'Sit-ups', category: 'Abdominaux / sangle abdominale' },
    { name: 'Shoulder taps', nameEn: 'Shoulder taps', category: 'Abdominaux / sangle abdominale' },
    { name: 'Superman', nameEn: 'Superman', category: 'Abdominaux / sangle abdominale' },
    { name: 'Touché épaule sur tapis / army', nameEn: 'Mat shoulder taps / army crawl', category: 'Abdominaux / sangle abdominale' },
    { name: 'V-ups', nameEn: 'V-ups', category: 'Abdominaux / sangle abdominale' },
    { name: 'Squats Malasana', nameEn: 'Malasana squats', category: 'Adducteurs' },
    { name: 'Squats sumo', nameEn: 'Sumo squats', category: 'Adducteurs' },
    { name: 'Pull-ups', nameEn: 'Pull-ups', category: 'Avant-bras / Poigne', equipment: [['traction']] },
    { name: 'Rowing', nameEn: 'Rows', category: 'Avant-bras / Poigne', equipment: [['rameur']] },
    { name: 'Rowing inversé', nameEn: 'Inverted rows', category: 'Avant-bras / Poigne', equipment: [['traction']] },
    { name: 'Curl biceps barre supination', nameEn: 'Supinated barbell curls', category: 'Avant-bras / Poigne', equipment: [['barre']] },
    { name: 'Curl biceps haltère', nameEn: 'Dumbbell biceps curls', category: 'Avant-bras / Poigne', equipment: [['halteres']] },
    { name: 'Rowing unilatéral haltère / bûcheron', nameEn: 'Single-arm dumbbell row / woodchoppers', category: 'Avant-bras / Poigne', equipment: [['halteres']] },
    { name: 'Tirage corde infinie', nameEn: 'Endless rope pulls', category: 'Avant-bras / Poigne', equipment: [['elastique']] },
    { name: 'Tirage ski', nameEn: 'Ski erg pulls', category: 'Avant-bras / Poigne', equipment: [['rameur']] },
    { name: 'Curl biceps élastique', nameEn: 'Band biceps curls', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Curl biceps marteau à l’élastique', nameEn: 'Band hammer curls', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Curl unilatéral à l’élastique', nameEn: 'Single-arm band curls', category: 'Biceps', equipment: [['elastique']] },
    { name: 'Maintien isométrique à 90°', nameEn: 'Isometric hold at 90°', category: 'Biceps', equipment: [['halteres'], ['elastique']] },
    { name: 'Tractions supination', nameEn: 'Chin-ups', category: 'Biceps', equipment: [['traction']] },
    { name: 'Assault bike', nameEn: 'Assault bike', category: 'Cardio / conditionnement', equipment: [['assault']] },
    { name: 'Battle rope', nameEn: 'Battle ropes', category: 'Cardio / conditionnement', equipment: [['battle_rope']] },
    { name: 'Burpee walk', nameEn: 'Burpee walk', category: 'Cardio / conditionnement' },
    { name: 'Burpees', nameEn: 'Burpees', category: 'Cardio / conditionnement' },
    { name: 'Corde à sauter', nameEn: 'Jump rope', category: 'Cardio / conditionnement', equipment: [['corde']] },
    { name: 'Jumping jacks', nameEn: 'Jumping jacks', category: 'Cardio / conditionnement' },
    { name: 'Jumping jacks + squats', nameEn: 'Jumping jacks + squats', category: 'Cardio / conditionnement' },
    { name: 'Montées de genoux sur place', nameEn: 'High knees', category: 'Cardio / conditionnement' },
    { name: 'Rameur', nameEn: 'Rowing machine', category: 'Cardio / conditionnement', equipment: [['rameur']] },
    { name: 'Sautiller sur place', nameEn: 'Hops in place', category: 'Cardio / conditionnement' },
    { name: 'Shadow boxing', nameEn: 'Shadow boxing', category: 'Cardio / conditionnement' },
    { name: 'Sprint sur place (tipping)', nameEn: 'Sprinting in place (tipping)', category: 'Cardio / conditionnement' },
    { name: 'Sprint tapis de course', nameEn: 'Treadmill sprints', category: 'Cardio / conditionnement', equipment: [['tapis']] },
    { name: 'Vélo', nameEn: 'Cycling', category: 'Cardio / conditionnement', equipment: [['velo']] },
    { name: 'Vélo elliptique', nameEn: 'Elliptical', category: 'Cardio / conditionnement', equipment: [['velo']] },
    { name: 'Soulevé de terre', nameEn: 'Deadlifts', category: 'Dos / dorsaux', equipment: [['barre'], ['halteres']] },
    { name: 'Développé couché', nameEn: 'Bench press', category: 'Épaules', equipment: [['barre', 'banc']] },
    { name: 'Développé épaules à l’élastique', nameEn: 'Band shoulder press', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Dips', nameEn: 'Dips', category: 'Épaules', equipment: [['paralleles']] },
    { name: 'Dips banc', nameEn: 'Bench dips', category: 'Épaules', equipment: [['banc']] },
    { name: 'Dips barres parallèles', nameEn: 'Parallel bar dips', category: 'Épaules', equipment: [['paralleles']] },
    { name: 'Élévations frontales', nameEn: 'Front raises', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Élévations frontales à l’élastique', nameEn: 'Band front raises', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Élévations latérales', nameEn: 'Lateral raises', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Élévations latérales à l’élastique', nameEn: 'Band lateral raises', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Face pull à l’élastique', nameEn: 'Band face pulls', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Gainage commando', nameEn: 'Commando plank', category: 'Épaules' },
    { name: 'Handstand push-ups', nameEn: 'Handstand push-ups', category: 'Épaules' },
    { name: 'Oiseau', nameEn: 'Reverse flys', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Oiseau à l’élastique', nameEn: 'Band reverse flys', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Oiseau buste penché', nameEn: 'Bent-over reverse flys', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Pike push-ups', nameEn: 'Pike push-ups', category: 'Épaules' },
    { name: 'Pompes / à genou', nameEn: 'Push-ups / on knees', category: 'Épaules' },
    { name: 'Pompes archers / à genou', nameEn: 'Archer push-ups / on knees', category: 'Épaules' },
    { name: 'Pompes déclinées', nameEn: 'Decline push-ups', category: 'Épaules' },
    { name: 'Pompes inclinées', nameEn: 'Incline push-ups', category: 'Épaules' },
    { name: 'Pompes mains écartées', nameEn: 'Wide push-ups', category: 'Épaules' },
    { name: 'Pompes serrées / losange', nameEn: 'Close-grip push-ups / diamond', category: 'Épaules' },
    { name: 'Pompes spiderman', nameEn: 'Spiderman push-ups', category: 'Épaules' },
    { name: 'Pompes toucher épaules', nameEn: 'Push-up shoulder taps', category: 'Épaules' },
    { name: 'Pompes rotation pointé ciel', nameEn: 'Push-up with rotation and sky reach', category: 'Épaules' },
    { name: 'Rotation externe à l’élastique', nameEn: 'Band external rotations', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Shoulder press', nameEn: 'Shoulder press', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Slam balls', nameEn: 'Ball slams', category: 'Épaules', equipment: [['ballon']] },
    { name: 'Snatch', nameEn: 'Snatch', category: 'Épaules', equipment: [['kettlebell'], ['barre']] },
    { name: 'Thrusters', nameEn: 'Thrusters', category: 'Épaules', equipment: [['halteres']] },
    { name: 'Y-raise à l’élastique', nameEn: 'Band Y-raises', category: 'Épaules', equipment: [['elastique']] },
    { name: 'Pigeon Good morning', nameEn: 'Pigeon good mornings', category: 'Fessiers' },
    { name: 'Posture de la prière', nameEn: 'Prayer pose', category: 'Mobilité / récupération' },
    { name: 'Fentes alternées arrière', nameEn: 'Alternating reverse lunges', category: 'Quadriceps' },
    { name: 'Fentes alternées avant', nameEn: 'Alternating forward lunges', category: 'Quadriceps' },
    { name: 'Fentes alternées côté + saut', nameEn: 'Alternating side lunges + jump', category: 'Quadriceps' },
    { name: 'Fentes alternées en marchant', nameEn: 'Alternating walking lunges', category: 'Quadriceps' },
    { name: 'Fentes alternées en marchant avec poids', nameEn: 'Weighted walking lunges', category: 'Quadriceps', equipment: [['halteres']] },
    { name: 'Fentes alternées sautées', nameEn: 'Alternating jump lunges', category: 'Quadriceps' },
    { name: 'Fentes bulgares sur banc', nameEn: 'Bulgarian split squats on a bench', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Chaise', nameEn: 'Wall sit', category: 'Quadriceps' },
    { name: 'Saut devant squat', nameEn: 'Squat with forward jump', category: 'Quadriceps' },
    { name: 'Saut sur box', nameEn: 'Box jumps', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Squats', nameEn: 'Squats', category: 'Quadriceps' },
    { name: 'Squats 1,2 jump', nameEn: 'Squats 1, 2 jump', category: 'Quadriceps' },
    { name: 'Squats avec poids / kettlebell', nameEn: 'Weighted squats / kettlebell', category: 'Quadriceps', equipment: [['halteres'], ['kettlebell']] },
    { name: 'Squats sautés', nameEn: 'Jump squats', category: 'Quadriceps' },
    { name: 'Squats touché sol entre jambes', nameEn: 'Squats touching the floor between the legs', category: 'Quadriceps' },
    { name: 'Squats wall ball', nameEn: 'Wall ball squats', category: 'Quadriceps', equipment: [['ballon']] },
    { name: 'Step-ups', nameEn: 'Step-ups', category: 'Quadriceps', equipment: [['banc']] },
    { name: 'Extension au-dessus de la tête à l’élastique', nameEn: 'Band overhead triceps extensions', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Extension triceps unilatérale à l’élastique', nameEn: 'Single-arm band triceps extensions', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Kick-back à l’élastique', nameEn: 'Band triceps kickbacks', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Pompes diamant', nameEn: 'Diamond push-ups', category: 'Triceps' },
    { name: 'Pompes prise serrée', nameEn: 'Close-grip push-ups', category: 'Triceps' },
    { name: 'Push-down à l’élastique', nameEn: 'Band pushdowns', category: 'Triceps', equipment: [['elastique']] },
    { name: 'Kettlebell swings', nameEn: 'Kettlebell swings', category: 'Complets / full body', equipment: [['kettlebell']] },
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

  const FEEDBACK_ZONES = ['neck', 'shoulders', 'arms', 'wristsHands', 'back', 'lowerBack', 'abdomen', 'hipsGlutes', 'thighs', 'knees', 'calves', 'anklesFeet', 'other'];
  const FEEDBACK_RATINGS = ['difficulty', 'fatigue', 'satisfaction'];
  const validRating = value => Number.isInteger(value) && value >= 1 && value <= 5;

  function normalizeSessionFeedback(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    const feedback = {};
    for (const key of FEEDBACK_RATINGS) {
      if (input[key] === undefined) continue;
      if (!validRating(input[key])) return null;
      feedback[key] = input[key];
    }
    if (input.pain !== undefined) {
      const pain = input.pain;
      if (!pain || typeof pain !== 'object' || Array.isArray(pain)) return null;
      if (pain.present !== undefined && typeof pain.present !== 'boolean') return null;
      if (pain.present !== undefined) feedback.pain = { present: pain.present };
      if (pain.present === true) {
        if (pain.zones !== undefined) {
          if (!Array.isArray(pain.zones) || pain.zones.some(zone => !FEEDBACK_ZONES.includes(zone))) return null;
          if (pain.zones.length) feedback.pain.zones = [...new Set(pain.zones)];
        }
        if (pain.intensity !== undefined) {
          if (!validRating(pain.intensity)) return null;
          feedback.pain.intensity = pain.intensity;
        }
      }
    }
    if (input.comment !== undefined) {
      if (typeof input.comment !== 'string' || input.comment.length > 1000) return null;
      if (input.comment.trim()) feedback.comment = input.comment.trim();
    }
    return feedback;
  }

  function saveSessionFeedback(sessions, id, input) {
    const feedback = normalizeSessionFeedback(input);
    if (!feedback) return { sessions, error: 'INVALID_FEEDBACK' };
    if (!sessions.some(session => session.id === id)) return { sessions, error: 'UNKNOWN_SESSION' };
    return {
      sessions: sessions.map(session => {
        if (session.id !== id) return session;
        const { feedback: previous, ...rest } = session;
        return Object.keys(feedback).length ? { ...rest, feedback } : rest;
      }),
      error: null,
    };
  }

  function deleteSession(sessions, id) {
    return sessions.filter((s) => s.id !== id);
  }

  function sortSessions(sessions) {
    return [...sessions].sort((a, b) =>
      a.date === b.date ? b.number - a.number : a.date < b.date ? 1 : -1
    );
  }

  function styleLabel(styleId, lang) {
    const style = SESSION_STYLES[styleId];
    if (!style) return '';
    if (lang === DEFAULT_LANGUAGE) return style.label;
    return style.labelEn || style.label;
  }

  function sortByName(list, lang = DEFAULT_LANGUAGE) {
    return [...list].sort((a, b) => exerciseLabel(a, lang).localeCompare(exerciseLabel(b, lang), lang));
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
        merged.push({ id: generateId(), name: definition.name, category: definition.category });
      }
    }
    return merged;
  }

  function migrateExercises(exercises, defaults, generateId) {
    const known = [...EXERCISE_CATEGORIES, UNCLASSIFIED_CATEGORY];
    const wasLegacy = !exercises.some((e) => known.includes(e.category));
    const enriched = exercises.map((e) => {
      const definition = e.nameEn ? undefined : defaults.find((d) => sameName(e.name, d.name));
      let next = definition ? { ...e, nameEn: definition.nameEn } : e;
      if (next.equipment === undefined) {
        const equipmentSource = definition || defaults.find((d) => sameName(next.name, d.name));
        next = equipmentSource
          ? { ...next, equipment: normalizeEquipment(equipmentSource.equipment) }
          : next;
      }
      return next;
    });
    let migrated = normalizeExercises(enriched);
    if (wasLegacy) migrated = mergeExerciseBank(migrated, defaults, generateId);
    return migrated;
  }

  function groupByCategory(exercises, lang = DEFAULT_LANGUAGE) {
    const groups = new Map();
    for (const ex of exercises) {
      if (!groups.has(ex.category)) groups.set(ex.category, []);
      groups.get(ex.category).push(ex);
    }
    const categories = [...groups.keys()].sort((a, b) => {
      if (a === UNCLASSIFIED_CATEGORY) return 1;
      if (b === UNCLASSIFIED_CATEGORY) return -1;
      return categoryLabel(a, lang).localeCompare(categoryLabel(b, lang), lang);
    });
    return categories.map((category) => ({
      category,
      exercises: sortByName(groups.get(category), lang),
    }));
  }

  function filterExercises(exercises, query, lang = DEFAULT_LANGUAGE) {
    const needle = stripAccents(query.trim().toLowerCase());
    if (!needle) return [...exercises];
    return exercises.filter((e) =>
      [e.name, e.nameEn].some((name) => name && stripAccents(name.toLowerCase()).includes(needle))
    );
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

  function exerciseAlternatives({ params, exercises }, bank) {
    const used = new Set(exercises.map(exercise => exercise.id));
    return filterExercisesByEquipment(bank, params.equipment || [])
      .filter(exercise => !used.has(exercise.id));
  }

  // Explicit catalog relationships; never infer adaptations from muscle groups.
  const EXERCISE_ADAPTATIONS = new Map([
    ['Saut sur box', ['Step-ups', 'Squats']],
    ['Squats sautés', ['Squats']],
    ['Squats 1,2 jump', ['Squats']],
    ['Saut devant squat', ['Squats']],
    ['Squats avec poids / kettlebell', ['Squats']],
    ['Squats wall ball', ['Squats']],
    ['Fentes alternées sautées', ['Fentes alternées arrière', 'Fentes alternées avant']],
    ['Fentes alternées en marchant avec poids', ['Fentes alternées en marchant']],
    ['Burpees', ['Burpee walk']],
    ['Jumping jacks', ['Shadow boxing']],
    ['Corde à sauter', ['Shadow boxing']],
    ['Sautiller sur place', ['Shadow boxing']],
    ['Sprint sur place (tipping)', ['Shadow boxing']],
    ['Planche avec saut', ['Planche']],
    ['Planche avion', ['Planche']],
    ['Planche touche épaule', ['Planche']],
    ['Planche touche épaule et orteils', ['Planche']],
    ['Gainage toucher épaules', ['Gainage simple']],
    ['Gainage toucher orteils', ['Gainage simple']],
    ['Gainage commando', ['Planche']],
    ['Mountain climber + pompe / à genou', ['Mountain climbers']],
    ['V-ups', ['Dead bugs']],
    ['Leg raises', ['Dead bugs']],
    ['Pompes archers / à genou', ['Pompes / à genou']],
    ['Pompes déclinées', ['Pompes / à genou']],
    ['Pompes spiderman', ['Pompes / à genou']],
    ['Pompes toucher épaules', ['Pompes / à genou']],
    ['Pompes diamant', ['Pompes / à genou']],
    ['Dips', ['Pompes / à genou']],
    ['Dips barres parallèles', ['Pompes / à genou']],
  ]);

  function exerciseAdaptations(session, bank, index) {
    if (!Number.isInteger(index) || !session.exercises[index]) return [];
    const source = session.exercises[index];
    const targets = EXERCISE_ADAPTATIONS.get(source.name) || [];
    const available = exerciseAlternatives(session, bank);
    return targets.map(name => available.find(exercise => sameName(exercise.name, name)))
      .filter(Boolean);
  }

  function adaptSessionExercise(session, bank, index, id) {
    if (!exerciseAdaptations(session, bank, index).some(exercise => exercise.id === id)) return session;
    return replaceSessionExercise(session, bank, index, id);
  }

  function replaceSessionExercise(session, bank, index, id) {
    if (!Number.isInteger(index) || !session.exercises[index]) return session;
    const replacement = exerciseAlternatives(session, bank).find(exercise => exercise.id === id);
    if (!replacement) return session;
    const exercises = [...session.exercises];
    exercises[index] = replacement;
    return { ...session, exercises };
  }

  const HIIT_CIRCUITS = {
    1: [
      ["Rameur", "Rowing machine", "Cardio / conditionnement"],
      ["Squats, squats sautés", "Squats / jump squats", "Quadriceps"],
      ["Touché épaule sur tapis / army / burpees", "Shoulder taps on mat / commando plank / burpees", "Complets / full body"],
      ["Mountain climbers face / genou coude", "Mountain climbers straight / knee to elbow", "Abdominaux / sangle abdominale"],
      ["Rowing haltère droite", "Right dumbbell row", "Dos / dorsaux"],
      ["Fentes / fentes sautées", "Lunges / jump lunges", "Quadriceps"],
      ["Rowing haltère gauche", "Left dumbbell row", "Dos / dorsaux"],
      ["Curl biceps élastique + côté", "Band biceps curl + side raise", "Biceps"],
      ["Dips sur banc", "Bench dips", "Triceps"],
    ],
    2: [
      ["Jumping jack squat", "Squat jacks", "Cardio / conditionnement"],
      ["Pompes / Planche army", "Push-ups / commando plank", "Pectoraux"],
      ["Chaise", "Wall sit", "Quadriceps"],
      ["Curl biceps élastique + côté", "Band biceps curl + side raise", "Biceps"],
      ["Dips sur banc / sur poignées", "Bench dips / dips on handles", "Triceps"],
      ["Russian twist / Sit up / Mountain climbers", "Russian twists / sit-ups / mountain climbers", "Abdominaux / sangle abdominale"],
      ["Corde à sauter / Sprint sur place", "Jump rope / sprint in place", "Cardio / conditionnement"],
      ["Gainage planche ou dos", "Plank or reverse plank", "Abdominaux / sangle abdominale"],
    ],
    4: [
      ["Rameur", "Rowing machine", "Cardio / conditionnement"],
      ["Sautiller sur place jambes largeur d'épaule", "Hop in place with feet shoulder-width apart", "Cardio / conditionnement"],
      ["Planche touche épaule droite gauche pompe / army", "Plank with alternating shoulder taps and push-up / commando plank", "Complets / full body"],
      ["Saut devant squat et reviens vite", "Jump forward, squat and return quickly", "Quadriceps"],
      ["Abdos sol / Mountain climbers", "Floor abs / mountain climbers", "Abdominaux / sangle abdominale"],
      ["Fentes / Fentes sautées", "Lunges / jump lunges", "Quadriceps"],
      ["Curl biceps", "Biceps curls", "Biceps"],
      ["Burpees / Dips banc", "Burpees / bench dips", "Complets / full body"],
    ],
    5: [
      ["Burpees", "Burpees", "Complets / full body"],
      ["Saut devant squat et reviens vite", "Jump forward, squat and return quickly", "Quadriceps"],
      ["Pompes ?", "Push-ups?", "Pectoraux"],
      ["Superman", "Superman", "Dos / dorsaux"],
      ["Fentes / fentes sautées", "Lunges / jump lunges", "Quadriceps"],
      ["Pas chassé avec élastique (3 à gauche, 3 à droite)", "Banded side steps (3 left, 3 right)", "Fessiers"],
      ["Montées de genou sur place", "High knees in place", "Cardio / conditionnement"],
      ["Montée genou droit bras et inversement avec petites haltères", "Alternate knee and opposite arm raises with light dumbbells", "Cardio / conditionnement"],
    ],
    6: [
      ["Corde à sauter / Shadow boxing", "Jump rope / shadow boxing", "Cardio / conditionnement"],
      ["Talons fesses / + cercles épaules", "Butt kicks / add shoulder circles", "Cardio / conditionnement"],
      ["Montée de genou", "High knees", "Cardio / conditionnement"],
      ["Planche / + touche épaule", "Plank / add shoulder taps", "Abdominaux / sangle abdominale"],
      ["Hip thrust avec maintien", "Hip thrust with hold", "Fessiers"],
      ["Équilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Épaules", "Shoulders", "Épaules"],
      ["Curl biceps avec élastique", "Band biceps curls", "Biceps"],
    ],
    7: [
      ["Jumping jacks", "Jumping jacks", "Cardio / conditionnement"],
      ["Fentes avant", "Forward lunges", "Quadriceps"],
      ["Planche / Planche touché épaule / Burpee walk", "Plank / shoulder taps / burpee walk", "Complets / full body"],
      ["Mountain climbers / Ouverture jambe vers extérieur à 4 pattes", "Mountain climbers / quadruped hip abduction", "Abdominaux / sangle abdominale"],
      ["Levé de bassin au sol / Gainage dos", "Glute bridge / reverse plank", "Fessiers"],
      ["Equilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Epaules", "Shoulders", "Épaules"],
      ["Dips sur banc", "Bench dips", "Triceps"],
    ],
    8: [
      ["Jumping jacks", "Jumping jacks", "Cardio / conditionnement"],
      ["Pompes genou / rapprochées", "Knee push-ups / close-grip push-ups", "Pectoraux"],
      ["Équilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Saut devant squat et reviens vite", "Jump forward, squat and return quickly", "Quadriceps"],
      ["Levé de jambes / planche dos", "Leg raises / reverse plank", "Abdominaux / sangle abdominale"],
      ["Épaules touche mains au-dessus tête", "Overhead hand taps", "Épaules"],
      ["Curl biceps alternés", "Alternating biceps curls", "Biceps"],
      ["Rowing haltère droite", "Right dumbbell row", "Dos / dorsaux"],
      ["Rowing haltère gauche", "Left dumbbell row", "Dos / dorsaux"],
    ],
    9: [
      ["Jumping jacks", "Jumping jacks", "Cardio / conditionnement"],
      ["Squats", "Squats", "Quadriceps"],
      ["Planche", "Plank", "Abdominaux / sangle abdominale"],
      ["Mountain Climbers", "Mountain climbers", "Cardio / conditionnement"],
      ["Hip thrust", "Hip thrust", "Fessiers"],
      ["Équilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Épaules", "Shoulders", "Épaules"],
      ["Pompes rapprochées triceps", "Close-grip triceps push-ups", "Triceps"],
    ],
    10: [
      ["Jumping jacks", "Jumping jacks", "Cardio / conditionnement"],
      ["Pompes genou / rapprochées", "Knee push-ups / close-grip push-ups", "Pectoraux"],
      ["Équilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Squats ou Fentes", "Squats or lunges", "Quadriceps"],
      ["Planche", "Plank", "Abdominaux / sangle abdominale"],
      ["Levé de jambes / planche dos", "Leg raises / reverse plank", "Abdominaux / sangle abdominale"],
      ["Épaules", "Shoulders", "Épaules"],
      ["Dips sur banc", "Bench dips", "Triceps"],
    ],
    11: [
      ["Tirage horizontal largeur d’épaules", "Shoulder-width horizontal row", "Dos / dorsaux"],
      ["Montée bras écartées largeur d’épaules", "Shoulder-width arm raises", "Épaules"],
      ["Tirage horizontal largeur d’épaules au-dessus de la tête", "Overhead shoulder-width horizontal pull", "Dos / dorsaux"],
      ["Montée bras touche au-dessus de la tête", "Arm raises with overhead hand tap", "Épaules"],
      ["Équilibre sur un pied", "Single-leg balance", "Complets / full body"],
      ["Extension vers l’extérieur sur un pied (alterner 2 côtés)", "Single-leg outward extension (alternate sides)", "Épaules"],
      ["Planche dynamique vers avant", "Forward rocking plank", "Abdominaux / sangle abdominale"],
      ["Hip thrust", "Hip thrust", "Fessiers"],
    ],
    12: [
      ["Jumping jack", "Jumping jack", "Cardio / conditionnement"],
      ["Épaules", "Shoulders", "Épaules"],
      ["Fentes", "Lunges", "Quadriceps"],
      ["Planche / Côté", "Plank / side plank", "Abdominaux / sangle abdominale"],
      ["Pompes / Planche army", "Push-ups / commando plank", "Pectoraux"],
      ["Russian twist / Sit up / Mountain climbers", "Russian twists / sit-ups / mountain climbers", "Abdominaux / sangle abdominale"],
      ["Curl biceps élastique + côté", "Band biceps curl + side raise", "Biceps"],
      ["Dips sur banc / sur poignées", "Bench dips / dips on handles", "Triceps"],
    ],
  };

  function hiitPresets() {
    const circuits = Object.entries(HIIT_CIRCUITS).map(([key, rows]) => {
      const id = 'hiit-' + key;
      const exercises = rows.map(([name, nameEn, category], index) => ({
        id: id + '-' + index, name, nameEn, category,
      }));
      return {
        id, number: Number(key), preset: true, exercises,
        params: {
          style: 'full', equipment: [], exerciseCount: exercises.length,
          rounds: 3, workTime: 25, restTime: 10, restBetweenRounds: 60,
        },
      };
    });
    circuits.push({ id: 'hiit-3', number: 3, preset: true, video: 'https://youtu.be/ttkq49P_7ds' });
    return circuits.sort((a, b) => a.number - b.number);
  }

  function copyPreparedSession({ params, exercises }) {
    return JSON.parse(JSON.stringify({ params, exercises }));
  }

  function numberPreparedSessions(saved) {
    let next = nextSessionNumber(saved.filter(item => Number.isSafeInteger(item.number) && item.number > 0));
    return saved.map(item => Number.isSafeInteger(item.number) && item.number > 0
      ? item
      : { ...item, number: next++ });
  }

  function savePreparedSession(saved, session, id, history = []) {
    const numbered = numberPreparedSessions(saved);
    const usedNumbers = history.filter(entry => entry.source?.type === 'saved' &&
      Number.isSafeInteger(entry.source.number)).map(entry => entry.source);
    return [...numbered, { id, number: nextSessionNumber([...numbered, ...usedNumbers]), ...copyPreparedSession(session) }];
  }

  function restorePreparedSession(saved, id) {
    const session = numberPreparedSessions(saved).find(item => item.id === id);
    if (!session || session.video) return null;
    const type = session.preset ? 'hiit' : 'saved';
    return { ...copyPreparedSession(session), source: { type, id: session.id, number: session.number } };
  }

  function removePreparedSession(saved, id) {
    return numberPreparedSessions(saved).filter(item => item.id !== id);
  }

  function summarizeGeneratedSession(params, exercises) {
    const { rounds, workTime, restTime, restBetweenRounds } = params;
    const exerciseCount = exercises.length;
    const workSeconds = rounds * exerciseCount * workTime;
    const exerciseRestSeconds = rounds * Math.max(0, exerciseCount - 1) * restTime;
    const roundRestSeconds = exerciseCount > 0 ? Math.max(0, rounds - 1) * restBetweenRounds : 0;
    return {
      exercises: [...exercises], exerciseCount, rounds, workTime, restTime, restBetweenRounds,
      workSeconds, exerciseRestSeconds, roundRestSeconds,
      totalSeconds: workSeconds + exerciseRestSeconds + roundRestSeconds,
    };
  }

  function estimateSessionDuration({ exerciseCount, workTime, restTime, rounds, restBetweenRounds }) {
    const totalSeconds = rounds * exerciseCount * (workTime + restTime) + (rounds - 1) * restBetweenRounds;
    return Math.max(1, Math.ceil(totalSeconds / 60));
  }

  function createExerciseBank(definitions, generateId) {
    return definitions.map((entry) => {
      const { name, nameEn, category } = typeof entry === 'string' ? { name: entry } : entry;
      const exercise = {
        id: generateId(),
        name,
        category: category || UNCLASSIFIED_CATEGORY,
        equipment: normalizeEquipment(entry.equipment),
      };
      if (nameEn) exercise.nameEn = nameEn;
      return exercise;
    });
  }

  function addExercise(exercises, name, generateId, category, lang = DEFAULT_LANGUAGE) {
    const trimmed = name.trim();
    if (!trimmed) return { exercises, error: 'EMPTY_NAME' };
    if (exercises.some((e) => [e.name, e.nameEn].some((n) => n && n.toLowerCase() === trimmed.toLowerCase()))) {
      return { exercises, error: 'DUPLICATE' };
    }
    const next = [
      ...exercises,
      { id: generateId(), name: trimmed, category: category || UNCLASSIFIED_CATEGORY, equipment: [] },
    ];
    next.sort((a, b) => exerciseLabel(a, lang).localeCompare(exerciseLabel(b, lang), lang));
    return { exercises: next, error: null };
  }

  function renameExercise(exercises, id, name) {
    const trimmed = name.trim();
    if (!trimmed) return { exercises, error: 'EMPTY_NAME' };
    return {
      exercises: exercises.map((e) => {
        if (e.id !== id) return e;
        const renamed = { ...e, name: trimmed };
        delete renamed.nameEn;
        return renamed;
      }),
      error: null,
    };
  }

  function deleteExercise(exercises, id) {
    return exercises.filter((e) => e.id !== id);
  }

  function setExerciseCategory(exercises, id, category) {
    return exercises.map((e) => (e.id === id ? { ...e, category } : e));
  }

  const THEMES = {
    nuit: {
      id: 'nuit',
      labelKey: 'themeSheet.nuit',
      themeColor: '#0f172a',
      variables: {
        '--bg': '#0f172a',
        '--surface': '#1e293b',
        '--surface-2': '#273449',
        '--border': '#334155',
        '--text': '#f1f5f9',
        '--text-dim': '#94a3b8',
        '--accent': '#22d3ee',
        '--accent-dark': '#0891b2',
        '--danger': '#f87171',
        '--radius': '12px',
        '--font': '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      },
    },
    clair: {
      id: 'clair',
      labelKey: 'themeSheet.clair',
      themeColor: '#f8fafc',
      variables: {
        '--bg': '#f8fafc',
        '--surface': '#ffffff',
        '--surface-2': '#e2e8f0',
        '--border': '#cbd5e1',
        '--text': '#0f172a',
        '--text-dim': '#475569',
        '--accent': '#0e7490',
        '--accent-dark': '#155e75',
        '--danger': '#dc2626',
        '--radius': '12px',
        '--font': 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      },
    },
    papier: {
      id: 'papier',
      labelKey: 'themeSheet.papier',
      themeColor: '#f5efe4',
      variables: {
        '--bg': '#f5efe4',
        '--surface': '#fdfbf6',
        '--surface-2': '#e9e0cf',
        '--border': '#d6c9ae',
        '--text': '#3b2f24',
        '--text-dim': '#6b5a48',
        '--accent': '#a04806',
        '--accent-dark': '#92400e',
        '--danger': '#b91c1c',
        '--radius': '6px',
        '--font': 'Georgia, "Times New Roman", serif',
      },
    },
    contraste: {
      id: 'contraste',
      labelKey: 'themeSheet.contraste',
      themeColor: '#000000',
      variables: {
        '--bg': '#000000',
        '--surface': '#111111',
        '--surface-2': '#1f1f1f',
        '--border': '#4a4a4a',
        '--text': '#ffffff',
        '--text-dim': '#c7c7c7',
        '--accent': '#39ff14',
        '--accent-dark': '#2ecc0f',
        '--danger': '#ff6b6b',
        '--radius': '2px',
        '--font': 'Verdana, Geneva, Tahoma, sans-serif',
      },
    },
    aurore: {
      id: 'aurore',
      labelKey: 'themeSheet.aurore',
      themeColor: '#17122b',
      variables: {
        '--bg': '#17122b',
        '--surface': '#241c42',
        '--surface-2': '#2f2655',
        '--border': '#443a6e',
        '--text': '#f3f0ff',
        '--text-dim': '#b3a9d9',
        '--accent': '#c084fc',
        '--accent-dark': '#a855f7',
        '--danger': '#fb7185',
        '--radius': '16px',
        '--font': '"Trebuchet MS", "Segoe UI", Tahoma, sans-serif',
      },
    },
  };

  const DEFAULT_THEME_ID = 'nuit';

  const AUTO_THEME = { id: 'auto', labelKey: 'themeSheet.auto' };

  const AUTO_SCHEME_THEMES = {
    light: 'clair',
    dark: 'nuit',
  };

  function resolveTheme(id) {
    return THEMES[id] || THEMES[DEFAULT_THEME_ID];
  }

  function resolveAutoTheme(scheme) {
    return resolveTheme(AUTO_SCHEME_THEMES[scheme]);
  }

  function isKnownThemeId(id) {
    return id === AUTO_THEME.id || Boolean(THEMES[id]);
  }

  function loadThemeId(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (raw === null) return DEFAULT_THEME_ID;
      const id = JSON.parse(raw);
      return isKnownThemeId(id) ? id : DEFAULT_THEME_ID;
    } catch {
      return DEFAULT_THEME_ID;
    }
  }

  function saveThemeId(storage, key, id) {
    if (!isKnownThemeId(id)) return false;
    storage.setItem(key, JSON.stringify(id));
    return true;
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

  const TIMER_PHASES = {
    PREPARE: 'prepare',
    COUNTDOWN: 'countdown',
    WORK: 'work',
    REST: 'rest',
    ROUND_REST: 'roundRest',
  };

  const TIMER_STATUS = {
    IDLE: 'idle',
    RUNNING: 'running',
    PAUSED: 'paused',
    FINISHED: 'finished',
  };

  const TIMER_LIMITS = {
    duration: { min: 5, max: 600 },
    prepare: { min: 0, max: 30 },
    work: { min: 5, max: 300 },
    rest: { min: 0, max: 120 },
    roundRest: { min: 0, max: 300 },
    rounds: { min: 1, max: 20 },
  };

  const TIMER_STEPS = {
    duration: 5,
    prepare: 5,
    work: 5,
    rest: 5,
    roundRest: 15,
    rounds: 1,
  };

  const TIMER_ERROR_CODES = {
    duration: 'TIMER_DURATION',
    prepare: 'TIMER_PREPARE',
    work: 'TIMER_WORK',
    rest: 'TIMER_REST',
    roundRest: 'TIMER_ROUND_REST',
    rounds: 'TIMER_ROUNDS',
  };

  function validateTimerConfig(config) {
    const errors = [];
    const check = (field, value) => {
      const limits = TIMER_LIMITS[field];
      if (!Number.isInteger(value) || value < limits.min || value > limits.max) {
        errors.push(TIMER_ERROR_CODES[field]);
      }
    };
    if (config.mode === 'countdown') {
      check('duration', config.duration);
      check('prepare', config.prepare || 0);
    } else if (config.mode === 'interval') {
      check('work', config.work);
      check('rest', config.rest);
      check('roundRest', config.roundRest || 0);
      check('rounds', config.rounds);
      check('prepare', config.prepare || 0);
    }
    return errors;
  }

  function createTimer(config) {
    const state = {
      mode: config.mode,
      status: TIMER_STATUS.IDLE,
      prepareTime: config.prepare || 0,
      phase: null,
      remaining: 0,
      phaseEndAt: null,
    };
    if (config.mode === 'countdown') {
      state.duration = config.duration;
      state.remaining = config.duration * 1000;
    } else if (config.mode === 'stopwatch') {
      state.elapsed = 0;
      state.startedAt = null;
      state.laps = [];
    } else if (config.mode === 'interval') {
      state.workTime = config.work;
      state.restTime = config.rest;
      state.roundRestTime = config.roundRest || 0;
      state.rounds = config.rounds;
      state.round = 1;
      state.remaining = config.work * 1000;
    }
    return state;
  }

  function createSessionTimer(params, exercises, source = { type: 'random' }) {
    return {
      ...createTimer({ mode: 'interval', work: params.workTime, rest: params.restTime,
        roundRest: params.restBetweenRounds, rounds: params.rounds }),
      mode: 'session',
      source: { ...source },
      exercises: [...exercises],
      exerciseIndex: 0,
    };
  }

  function nextSessionPhase(state) {
    const { phase, round, exerciseIndex, exercises, rounds } = state;
    if (phase === TIMER_PHASES.ROUND_REST) {
      return { phase: TIMER_PHASES.WORK, round: round + 1, exerciseIndex: 0 };
    }
    if (phase === TIMER_PHASES.REST) {
      return { phase: TIMER_PHASES.WORK, round, exerciseIndex: exerciseIndex + 1 };
    }
    if (exerciseIndex + 1 < exercises.length) {
      return state.restTime > 0
        ? { phase: TIMER_PHASES.REST, round, exerciseIndex }
        : { phase: TIMER_PHASES.WORK, round, exerciseIndex: exerciseIndex + 1 };
    }
    if (round === rounds) return null;
    return state.roundRestTime > 0
      ? { phase: TIMER_PHASES.ROUND_REST, round, exerciseIndex }
      : { phase: TIMER_PHASES.WORK, round: round + 1, exerciseIndex: 0 };
  }

  function abandonSessionTimer(state) {
    return { ...state, status: 'abandoned', phase: null, remaining: 0, phaseEndAt: null };
  }

  function recordCompletedSession(sessions, state, id, date) {
    if (state.mode !== 'session' || state.status !== TIMER_STATUS.FINISHED ||
        sessions.some(session => session.id === id)) return sessions;
    const summary = summarizeGeneratedSession({
      rounds: state.rounds, workTime: state.workTime, restTime: state.restTime,
      restBetweenRounds: state.roundRestTime,
    }, state.exercises);
    const payload = {
      date, number: nextSessionNumber(sessions), rounds: state.rounds,
      duration: Math.max(1, Math.ceil(summary.totalSeconds / 60)),
      workTime: state.workTime, restTime: state.restTime,
      exercises: state.exercises.map(exercise => exercise.id),
      source: { ...(state.source || { type: 'random' }) },
    };
    return validateSession(payload).length ? sessions : addSession(sessions, payload, id);
  }

  function sessionSourceLabel(session, lang) {
    const source = session.source;
    if (source?.type === 'hiit' && Number.isSafeInteger(source.number)) {
      return translate(lang, 'prepared.hiit', { number: source.number });
    }
    if (source?.type === 'saved' && Number.isSafeInteger(source.number) && source.number > 0) {
      return translate(lang, 'sessions.sourceSaved', { number: source.number });
    }
    return source?.type === 'random' ? translate(lang, 'sessions.sourceRandom') : '';
  }

  function timerMainPhase(state) {
    return state.mode === 'countdown' ? TIMER_PHASES.COUNTDOWN : TIMER_PHASES.WORK;
  }

  function timerPhaseDuration(state, phase) {
    if (phase === TIMER_PHASES.PREPARE) return state.prepareTime;
    if (phase === TIMER_PHASES.COUNTDOWN) return state.duration;
    if (phase === TIMER_PHASES.WORK) return state.workTime;
    if (phase === TIMER_PHASES.REST) return state.restTime;
    if (phase === TIMER_PHASES.ROUND_REST) return state.roundRestTime;
    return 0;
  }

  function nextIntervalPhase(state, phase, round) {
    if (phase === TIMER_PHASES.PREPARE) return { phase: TIMER_PHASES.WORK, round: 1 };
    if (phase === TIMER_PHASES.WORK) {
      return round < state.rounds ? { phase: TIMER_PHASES.REST, round } : null;
    }
    if (phase === TIMER_PHASES.REST) {
      if (state.roundRestTime > 0) return { phase: TIMER_PHASES.ROUND_REST, round };
      return { phase: TIMER_PHASES.WORK, round: round + 1 };
    }
    if (phase === TIMER_PHASES.ROUND_REST) return { phase: TIMER_PHASES.WORK, round: round + 1 };
    return null;
  }

  function timerNextPhase(state) {
    if (state.mode === 'session') return nextSessionPhase(state);
    let next;
    if (state.mode === 'countdown') {
      next = state.phase === TIMER_PHASES.PREPARE
        ? { phase: TIMER_PHASES.COUNTDOWN, round: 1 }
        : null;
    } else {
      next = nextIntervalPhase(state, state.phase, state.round);
    }
    while (next && timerPhaseDuration(state, next.phase) === 0) {
      next = nextIntervalPhase(state, next.phase, next.round);
    }
    return next;
  }

  function startTimer(state, now) {
    if (state.status !== TIMER_STATUS.IDLE) return state;
    if (state.mode === 'stopwatch') {
      return { ...state, status: TIMER_STATUS.RUNNING, startedAt: now };
    }
    const phase = state.prepareTime > 0 ? TIMER_PHASES.PREPARE : timerMainPhase(state);
    const remaining = timerPhaseDuration(state, phase) * 1000;
    return {
      ...state,
      status: TIMER_STATUS.RUNNING,
      phase,
      round: 1,
      remaining,
      phaseEndAt: now + remaining,
    };
  }

  function pauseTimer(state, now) {
    if (state.status !== TIMER_STATUS.RUNNING) return state;
    if (state.mode === 'stopwatch') {
      return { ...state, status: TIMER_STATUS.PAUSED, elapsed: timerElapsed(state, now), startedAt: null };
    }
    return { ...state, status: TIMER_STATUS.PAUSED, remaining: Math.max(0, state.phaseEndAt - now), phaseEndAt: null };
  }

  function resumeTimer(state, now) {
    if (state.status !== TIMER_STATUS.PAUSED) return state;
    if (state.mode === 'stopwatch') {
      return { ...state, status: TIMER_STATUS.RUNNING, startedAt: now };
    }
    return { ...state, status: TIMER_STATUS.RUNNING, phaseEndAt: now + state.remaining };
  }

  function resetTimer(state) {
    const config = { mode: state.mode, prepare: state.prepareTime };
    if (state.mode === 'countdown') config.duration = state.duration;
    if (state.mode === 'interval') {
      config.work = state.workTime;
      config.rest = state.restTime;
      config.roundRest = state.roundRestTime;
      config.rounds = state.rounds;
    }
    return createTimer(config);
  }

  function timerElapsed(state, now) {
    if (state.mode !== 'stopwatch' || state.status === TIMER_STATUS.IDLE) return 0;
    if (state.status === TIMER_STATUS.RUNNING) return state.elapsed + (now - state.startedAt);
    return state.elapsed;
  }

  function tickTimer(state, now) {
    if (state.status !== TIMER_STATUS.RUNNING || state.mode === 'stopwatch') {
      return { state, events: [] };
    }
    const events = [];
    let next = state;
    while (next.status === TIMER_STATUS.RUNNING && now >= next.phaseEndAt) {
      events.push('phaseEnd');
      const advanced = timerNextPhase(next);
      if (!advanced) {
        next = { ...next, status: TIMER_STATUS.FINISHED, phase: null, remaining: 0, phaseEndAt: null };
        events.push('finish');
        break;
      }
      next = {
        ...next,
        ...advanced,
        phaseEndAt: next.phaseEndAt + timerPhaseDuration(next, advanced.phase) * 1000,
      };
    }
    if (next.status === TIMER_STATUS.RUNNING) {
      next = { ...next, remaining: next.phaseEndAt - now };
    }
    return { state: next, events };
  }

  function addLap(state, now) {
    if (state.mode !== 'stopwatch' || state.status !== TIMER_STATUS.RUNNING) return state;
    return { ...state, laps: [...state.laps, timerElapsed(state, now)] };
  }

  function lapSplits(state) {
    return (state.laps || []).map((total, index) => ({
      number: index + 1,
      split: total - (state.laps[index - 1] || 0),
      total,
    }));
  }

  function formatClock(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  function formatStopwatch(ms) {
    const centiseconds = Math.max(0, Math.floor(ms / 10));
    const totalSeconds = Math.floor(centiseconds / 100);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const cs = centiseconds % 100;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  function formatRest(seconds) {
    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const rest = seconds % 60;
      return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
    }
    return `${seconds} s`;
  }

  function formatDate(iso, lang = DEFAULT_LANGUAGE) {
    const [year, month, day] = iso.split('-').map(Number);
    const locale = lang === 'en' ? 'en-GB' : 'fr-FR';
    return new Date(year, month - 1, day).toLocaleDateString(locale, {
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
    SUPPORTED_LANGUAGES,
    DEFAULT_LANGUAGE,
    STORE_LANGUAGE,
    TRANSLATIONS,
    translate,
    loadLanguage,
    saveLanguage,
    categoryLabel,
    exerciseLabel,
    styleLabel,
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
    FEEDBACK_ZONES,
    FEEDBACK_RATINGS,
    saveSessionFeedback,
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
    exerciseAlternatives,
    exerciseAdaptations,
    adaptSessionExercise,
    replaceSessionExercise,
    orderSessionExercises,
    muscleFamilyOf,
    hiitPresets,
    numberPreparedSessions,
    savePreparedSession,
    restorePreparedSession,
    removePreparedSession,
    summarizeGeneratedSession,
    estimateSessionDuration,
    createExerciseBank,
    addExercise,
    renameExercise,
    setExerciseCategory,
    deleteExercise,
    formatRest,
    formatDate,
    formatClock,
    formatStopwatch,
    TIMER_PHASES,
    TIMER_STATUS,
    TIMER_LIMITS,
    TIMER_STEPS,
    validateTimerConfig,
    createTimer,
    createSessionTimer,
    abandonSessionTimer,
    recordCompletedSession,
    sessionSourceLabel,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    timerElapsed,
    tickTimer,
    addLap,
    lapSplits,
    THEMES,
    DEFAULT_THEME_ID,
    AUTO_THEME,
    resolveTheme,
    resolveAutoTheme,
    loadThemeId,
    saveThemeId,
    resistedPull,
    shouldRefreshOnRelease,
    createStorage,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = core;
}
