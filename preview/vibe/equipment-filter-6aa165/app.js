const STORE_SESSIONS = 'sportlog.sessions';
const STORE_EXERCISES = 'sportlog.exercises';
const STORE_EQUIPMENT = 'sportlog.equipment';

const ERROR_MESSAGES = {
  MISSING_DATE: 'La date est requise',
  INVALID_NUMBER: 'Le numéro de séance doit être au moins 1',
  INVALID_ROUNDS: 'Le nombre de tours doit être au moins 1',
  INVALID_DURATION: 'La durée doit être au moins 1 minute',
  INVALID_WORK: 'Le temps d’exercice doit être au moins 1 seconde',
  INVALID_REST: 'Le temps de repos doit être 0 ou plus',
  NO_EXERCISES: 'Sélectionnez au moins un exercice',
  GENERATOR_EXERCISE_COUNT: 'Le nombre d’exercices doit être entre 2 et 30',
  GENERATOR_WORK_TIME: 'La durée d’exercice doit être entre 10 et 45 secondes',
  GENERATOR_REST: 'Le repos entre exercices doit être entre 0 et 30 secondes',
  GENERATOR_ROUNDS: 'Le nombre de tours doit être entre 1 et 10',
  GENERATOR_ROUND_REST: 'Le repos entre les tours doit être entre 0 et 120 secondes',
  GENERATOR_STYLE: 'Choisissez un style de séance',
};

const storage = core.createStorage(localStorage);
const storedExercises = storage.load(STORE_EXERCISES, []);
let sessions = storage.load(STORE_SESSIONS, []);
let exercises = core.migrateExercises(storedExercises, core.DEFAULT_EXERCISES, uid);
if (JSON.stringify(exercises) !== JSON.stringify(storedExercises)) {
  storage.save(STORE_EXERCISES, exercises);
}
let exerciseGroupState = new Map();
let currentTab = 'session';
let generatedSession = null;

const EQUIPMENT_IDS = new Set(core.EQUIPMENT_OPTIONS.map((option) => option.id));
let selectedEquipment = storage
  .load(STORE_EQUIPMENT, [])
  .filter((id) => EQUIPMENT_IDS.has(id));

function canonicalEquipment(selection) {
  return core.EQUIPMENT_OPTIONS.map((option) => option.id).filter((id) => selection.includes(id));
}

const EQUIPMENT_PRESETS = {
  none: [],
  maison: ['elastique', 'halteres', 'kettlebell', 'traction', 'banc', 'corde'],
  salle: core.EQUIPMENT_OPTIONS.map((option) => option.id),
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function exerciseName(id) {
  const ex = exercises.find((e) => e.id === id);
  return ex ? ex.name : '(supprimé)';
}

function sortedCategoryOptions() {
  const categories = [...core.EXERCISE_CATEGORIES].sort((a, b) => a.localeCompare(b, 'fr'));
  return [...categories, core.UNCLASSIFIED_CATEGORY];
}

function populateCategorySelect(select) {
  select.innerHTML = '';
  for (const category of sortedCategoryOptions()) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2200);
}

function switchTab(name) {
  currentTab = name;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${name}`));
  const fab = document.getElementById('fab');
  fab.classList.toggle('hidden', name !== 'exercises');
}

function populateStyleSelect() {
  const select = document.getElementById('g-style');
  select.innerHTML = '';
  const entries = Object.entries(core.SESSION_STYLES)
    .sort(([, a], [, b]) => a.label.localeCompare(b.label, 'fr'));
  for (const [id, style] of entries) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = style.label;
    select.appendChild(option);
  }
}

function buildEquipmentSelector() {
  const row = document.getElementById('g-equipment');
  row.innerHTML = '';
  for (const option of core.EQUIPMENT_OPTIONS) {
    const chip = document.createElement('label');
    chip.className = 'chip';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.equipment = option.id;
    input.checked = selectedEquipment.includes(option.id);
    input.addEventListener('change', () => {
      selectedEquipment = canonicalEquipment(
        input.checked ? [...selectedEquipment, option.id] : selectedEquipment.filter((id) => id !== option.id)
      );
      storage.save(STORE_EQUIPMENT, selectedEquipment);
      updateEquipmentSummary();
    });
    const text = document.createElement('span');
    text.textContent = option.label;
    chip.append(input, text);
    row.appendChild(chip);
  }
}

function matchesPreset(selection) {
  return Object.values(EQUIPMENT_PRESETS).some(
    (preset) => preset.length === selection.length && preset.every((id) => selection.includes(id))
  );
}

function updateEquipmentSummary() {
  const count = selectedEquipment.length;
  document.getElementById('g-equipment-label').textContent = count
    ? `Matériel disponible (${count})`
    : 'Matériel disponible';
}

function setEquipmentExpanded(expanded) {
  document.getElementById('g-equipment').classList.toggle('hidden', !expanded);
  const toggle = document.getElementById('g-eq-toggle');
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.textContent = expanded ? 'Réduire' : 'Personnaliser';
}

function syncEquipmentInputs() {
  for (const input of document.querySelectorAll('#g-equipment input[type="checkbox"]')) {
    input.checked = selectedEquipment.includes(input.dataset.equipment);
  }
}

function applyEquipmentPreset(preset) {
  selectedEquipment = canonicalEquipment(EQUIPMENT_PRESETS[preset] || []);
  storage.save(STORE_EQUIPMENT, selectedEquipment);
  syncEquipmentInputs();
  updateEquipmentSummary();
  setEquipmentExpanded(false);
}

function buildStepper(id, options, initial) {
  const root = document.getElementById(id);
  root.innerHTML = '';
  let index = options.indexOf(initial);
  if (index < 0) index = 0;

  const minus = document.createElement('button');
  minus.type = 'button';
  minus.className = 'stepper-btn';
  minus.textContent = '−';
  minus.setAttribute('aria-label', 'Valeur précédente');

  const value = document.createElement('span');
  value.className = 'stepper-value';

  const plus = document.createElement('button');
  plus.type = 'button';
  plus.className = 'stepper-btn';
  plus.textContent = '+';
  plus.setAttribute('aria-label', 'Valeur suivante');

  const render = () => {
    value.textContent = options[index];
    minus.disabled = index === 0;
    plus.disabled = index === options.length - 1;
  };

  minus.addEventListener('click', () => {
    if (index > 0) {
      index--;
      render();
    }
  });
  plus.addEventListener('click', () => {
    if (index < options.length - 1) {
      index++;
      render();
    }
  });

  root.append(minus, value, plus);
  render();
  root._getValue = () => options[index];
}

function readGeneratorParams() {
  return {
    exerciseCount: document.getElementById('g-count')._getValue(),
    workTime: document.getElementById('g-work')._getValue(),
    restTime: document.getElementById('g-rest')._getValue(),
    rounds: document.getElementById('g-rounds')._getValue(),
    restBetweenRounds: document.getElementById('g-round-rest')._getValue(),
    style: document.getElementById('g-style').value,
    equipment: [...selectedEquipment],
  };
}

function renderGeneratedSession() {
  const { params, exercises: picked } = generatedSession;
  document.getElementById('generator-form').classList.add('hidden');
  document.getElementById('generator-result').classList.remove('hidden');
  document.getElementById('gen-style-label').textContent = core.SESSION_STYLES[params.style].label;
  document.getElementById('gen-recap').innerHTML = `
    <span class="stat"><b>${picked.length}</b> exercices</span>
    <span class="stat"><b>${params.rounds}</b> tours</span>
    <span class="stat"><b>${core.estimateSessionDuration(params)}</b> min</span>
    <span class="stat"><b>${params.workTime}</b> s / ex.</span>
    <span class="stat">repos <b>${core.formatRest(params.restTime)}</b></span>
    <span class="stat">repos tours <b>${core.formatRest(params.restBetweenRounds)}</b></span>`;
  const list = document.getElementById('gen-exercise-list');
  list.innerHTML = '';
  picked.forEach((ex, index) => {
    const row = document.createElement('div');
    row.className = 'generated-exercise';
    const order = document.createElement('span');
    order.className = 'ex-order';
    order.textContent = `${index + 1}.`;
    const name = document.createElement('span');
    name.className = 'ex-name';
    name.textContent = ex.name;
    const category = document.createElement('span');
    category.className = 'ex-category';
    category.textContent = ex.category;
    row.append(order, name, category);
    list.appendChild(row);
  });
}

function resetGeneratorView() {
  generatedSession = null;
  document.getElementById('generator-form').classList.remove('hidden');
  document.getElementById('generator-result').classList.add('hidden');
}

function generateSession(params) {
  const errors = core.validateGeneratorParams(params);
  if (errors.length > 0) {
    showToast(ERROR_MESSAGES[errors[0]] || 'Formulaire invalide');
    return;
  }
  const picked = core.generateSessionExercises(exercises, params.exerciseCount, params.style, Math.random, params.equipment);
  if (picked.length === 0) {
    showToast('La banque d’exercices est vide');
    return;
  }
  generatedSession = { params, exercises: picked };
  renderGeneratedSession();
}

function logGeneratedSession() {
  if (!generatedSession) return;
  const { params, exercises: picked } = generatedSession;
  const payload = {
    date: new Date().toISOString().slice(0, 10),
    number: core.nextSessionNumber(sessions),
    rounds: params.rounds,
    duration: core.estimateSessionDuration(params),
    workTime: params.workTime,
    restTime: params.restTime,
    exercises: picked.map((e) => e.id),
  };
  const errors = core.validateSession(payload);
  if (errors.length > 0) {
    showToast(ERROR_MESSAGES[errors[0]] || 'Séance invalide');
    return;
  }
  sessions = core.addSession(sessions, payload, uid());
  storage.save(STORE_SESSIONS, sessions);
  renderSessions();
  resetGeneratorView();
  switchTab('sessions');
  showToast('Séance enregistrée dans l’historique');
}

function renderSessions() {
  const list = document.getElementById('sessions-list');
  const empty = document.getElementById('sessions-empty');
  const sorted = core.sortSessions(sessions);
  empty.classList.toggle('hidden', sorted.length > 0);
  list.innerHTML = '';
  for (const s of sorted) {
    const card = document.createElement('article');
    card.className = 'card';
    const items = s.exercises.map(exerciseName)
      .map((name) => `<li>${name}</li>`)
      .join('');
    card.innerHTML = `
      <div class="card-header">
        <h3 class="card-title">Séance #${s.number}</h3>
        <span class="card-date">${core.formatDate(s.date)}</span>
      </div>
      <div class="card-stats">
        <span class="stat"><b>${s.rounds}</b> tours</span>
        <span class="stat"><b>${s.duration}</b> min</span>
        <span class="stat"><b>${s.workTime}</b> s / ex.</span>
        <span class="stat">repos <b>${core.formatRest(s.restTime)}</b></span>
      </div>
      <div class="card-exercises">
        <ul class="card-exercise-list">${items}</ul>
      </div>
      <div class="card-actions">
        <button class="btn small danger" data-delete="${s.id}">Supprimer</button>
      </div>`;
    list.appendChild(card);
  }
}

function buildGroup(group, query, renderItems, groupState) {
  const section = document.createElement('div');
  section.className = 'group';
  const collapsed = !query
    && (groupState.overrides.has(group.category)
      ? groupState.overrides.get(group.category)
      : groupState.defaultCollapsed && !(groupState.expandIf && groupState.expandIf(group)));
  const header = document.createElement('button');
  header.type = 'button';
  header.className = 'group-header';
  header.setAttribute('aria-expanded', String(!collapsed));
  const chevron = document.createElement('span');
  chevron.className = 'chevron';
  chevron.textContent = '▸';
  const title = document.createElement('span');
  title.className = 'group-title';
  title.textContent = group.category;
  const count = document.createElement('span');
  count.className = 'group-count';
  count.textContent = group.exercises.length;
  header.append(chevron, title, count);
  const body = document.createElement('div');
  body.className = 'group-body';
  body.classList.toggle('hidden', collapsed);
  header.addEventListener('click', () => {
    const isCollapsed = body.classList.toggle('hidden');
    header.setAttribute('aria-expanded', String(!isCollapsed));
    groupState.overrides.set(group.category, isCollapsed);
  });
  renderItems(body, group.exercises);
  section.append(header, body);
  return section;
}

const ICONS = {
  trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>',
};

function buildExerciseRow(exercise) {
  const row = document.createElement('div');
  row.className = 'list-item';
  let ex = exercise;

  const saveName = (input) => {
    const result = core.renameExercise(exercises, ex.id, input.value);
    if (result.error) {
      showToast(result.error === 'EMPTY_NAME' ? 'Le nom de l’exercice est requis' : 'Modification impossible');
      return false;
    }
    exercises = result.exercises;
    ex = exercises.find((e) => e.id === ex.id);
    storage.save(STORE_EXERCISES, exercises);
    renderExercises();
    showToast('Exercice renommé');
    return true;
  };

  const renderEdit = () => {
    row.innerHTML = '';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = ex.name;
    input.maxLength = 60;
    input.setAttribute('aria-label', 'Nom de l’exercice');
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn icon confirm';
    save.setAttribute('aria-label', 'Enregistrer le nouveau nom');
    save.innerHTML = ICONS.check;
    save.addEventListener('click', () => {
      if (saveName(input)) renderDisplay();
    });
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn icon';
    cancel.setAttribute('aria-label', 'Annuler la modification');
    cancel.innerHTML = ICONS.close;
    cancel.addEventListener('click', renderDisplay);
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        if (saveName(input)) renderDisplay();
      } else if (ev.key === 'Escape') {
        renderDisplay();
      }
    });
    row.append(input, save, cancel);
    input.focus();
    input.select();
  };

  const renderDisplay = () => {
    row.innerHTML = '';
    const name = document.createElement('button');
    name.type = 'button';
    name.className = 'exercise-name';
    name.textContent = ex.name;
    name.setAttribute('aria-label', 'Renommer l’exercice');
    name.addEventListener('click', renderEdit);
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn icon danger';
    del.setAttribute('aria-label', 'Supprimer l’exercice');
    del.innerHTML = ICONS.trash;
    del.addEventListener('click', () => {
      exercises = core.deleteExercise(exercises, ex.id);
      storage.save(STORE_EXERCISES, exercises);
      renderExercises();
    });
    row.append(name, del);
  };

  renderDisplay();
  return row;
}

function renderExercises() {
  const list = document.getElementById('exercise-list');
  const empty = document.getElementById('exercises-empty');
  const noresult = document.getElementById('exercises-noresult');
  const query = document.getElementById('ex-search').value;
  const visible = core.filterExercises(exercises, query);
  empty.classList.toggle('hidden', exercises.length > 0);
  noresult.classList.toggle('hidden', exercises.length === 0 || visible.length > 0);
  list.innerHTML = '';
  for (const group of core.groupByCategory(visible)) {
    list.appendChild(buildGroup(group, query, (body, exercisesInCategory) => {
      for (const ex of exercisesInCategory) body.appendChild(buildExerciseRow(ex));
    }, { overrides: exerciseGroupState, defaultCollapsed: true }));
  }
}

function openExerciseSheet() {
  document.getElementById('f-ex-name').value = '';
  document.getElementById('f-ex-category').value = core.UNCLASSIFIED_CATEGORY;
  document.getElementById('exercise-overlay').classList.remove('hidden');
  document.getElementById('fab').classList.add('hidden');
  document.getElementById('f-ex-name').focus();
}

function closeExerciseSheet() {
  document.getElementById('exercise-overlay').classList.add('hidden');
  document.getElementById('fab').classList.remove('hidden');
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    switchTab(tab.dataset.tab);
    if (tab.dataset.tab === 'exercises') renderExercises();
  });
});

document.getElementById('fab').addEventListener('click', openExerciseSheet);
document.getElementById('close-exercise-sheet').addEventListener('click', closeExerciseSheet);
document.getElementById('cancel-exercise').addEventListener('click', closeExerciseSheet);
document.getElementById('exercise-overlay').addEventListener('click', (ev) => {
  if (ev.target === ev.currentTarget) closeExerciseSheet();
});

document.getElementById('sessions-list').addEventListener('click', (ev) => {
  const deleteId = ev.target.dataset.delete;
  if (deleteId && confirm('Supprimer cette séance ?')) {
    sessions = core.deleteSession(sessions, deleteId);
    storage.save(STORE_SESSIONS, sessions);
    renderSessions();
  }
});

document.getElementById('exercise-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const input = document.getElementById('f-ex-name');
  const category = document.getElementById('f-ex-category').value;
  const result = core.addExercise(exercises, input.value, uid, category);
  if (result.error) {
    showToast('Cet exercice existe déjà');
    return;
  }
  exercises = result.exercises;
  storage.save(STORE_EXERCISES, exercises);
  exerciseGroupState.set(category, false);
  renderExercises();
  closeExerciseSheet();
  showToast('Exercice ajouté');
});

document.getElementById('ex-search').addEventListener('input', renderExercises);

document.getElementById('generator-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  generateSession(readGeneratorParams());
});

document.getElementById('gen-back').addEventListener('click', resetGeneratorView);

document.getElementById('gen-retry').addEventListener('click', () => {
  if (generatedSession) generateSession(generatedSession.params);
});

document.getElementById('gen-go').addEventListener('click', logGeneratedSession);

const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

if (isStandalone) {
  const pullIndicator = document.getElementById('pull-indicator');
  let pullStartY = null;
  let pullDistance = 0;
  let pullRefreshing = false;

  const resetPull = () => {
    pullStartY = null;
    pullDistance = 0;
    pullIndicator.style.transform = '';
    pullIndicator.classList.remove('visible', 'armed');
  };

  document.addEventListener('touchstart', (ev) => {
    if (pullRefreshing || ev.touches.length !== 1) return;
    if (window.scrollY > 0) return;
    if (ev.target.closest('.overlay')) return;
    pullStartY = ev.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (ev) => {
    if (pullStartY === null || pullRefreshing) return;
    pullDistance = core.resistedPull(ev.touches[0].clientY - pullStartY);
    if (pullDistance > 0) {
      ev.preventDefault();
      pullIndicator.style.transform = `translateY(${pullDistance}px)`;
      pullIndicator.classList.add('visible');
      pullIndicator.classList.toggle('armed', core.shouldRefreshOnRelease(pullDistance));
    } else {
      resetPull();
    }
  }, { passive: false });

  document.addEventListener('touchend', () => {
    if (pullStartY === null) return;
    if (core.shouldRefreshOnRelease(pullDistance)) {
      pullRefreshing = true;
      pullIndicator.classList.add('refreshing');
      pullIndicator.classList.remove('armed');
      window.location.reload();
      return;
    }
    resetPull();
  });

  document.addEventListener('touchcancel', resetPull);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

populateCategorySelect(document.getElementById('f-ex-category'));
populateStyleSelect();

document.getElementById('g-eq-presets').addEventListener('click', (ev) => {
  const preset = ev.target.dataset.preset;
  if (preset) applyEquipmentPreset(preset);
});

document.getElementById('g-eq-toggle').addEventListener('click', () => {
  const row = document.getElementById('g-equipment');
  setEquipmentExpanded(row.classList.contains('hidden'));
});

buildEquipmentSelector();
updateEquipmentSummary();
setEquipmentExpanded(!matchesPreset(selectedEquipment));

buildStepper('g-count', core.GENERATOR_OPTIONS.exerciseCount, 8);
buildStepper('g-work', core.GENERATOR_OPTIONS.workTime, 30);
buildStepper('g-rest', core.GENERATOR_OPTIONS.restTime, 15);
buildStepper('g-rounds', core.GENERATOR_OPTIONS.rounds, 4);
buildStepper('g-round-rest', core.GENERATOR_OPTIONS.restBetweenRounds, 60);
document.getElementById('g-style').value = 'full';

if (exercises.length === 0 && !storage.has(STORE_EXERCISES)) {
  exercises = core.createExerciseBank(core.DEFAULT_EXERCISES, uid);
  storage.save(STORE_EXERCISES, exercises);
}

renderSessions();
