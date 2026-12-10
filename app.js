const STORE_SESSIONS = 'sportlog.sessions';
const STORE_EXERCISES = 'sportlog.exercises';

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
let editingId = null;
let pickerSelection = new Set();
let exerciseGroupState = new Map();
let pickerGroupState = new Map();
let currentTab = 'session';
let generatedSession = null;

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
  fab.classList.toggle('hidden', name === 'session');
  fab.setAttribute('aria-label', name === 'exercises' ? 'Nouvel exercice' : 'Nouvelle séance');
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
  const picked = core.generateSessionExercises(exercises, params.exerciseCount, params.style);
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
    const names = s.exercises.map(exerciseName);
    const half = Math.ceil(names.length / 2);
    const colA = `<b>${names.slice(0, half).join('</b><br><b>')}</b>`;
    const colB = `<b>${names.slice(half).join('</b><br><b>')}</b>`;
    card.innerHTML = `
      <div class="card-header">
        <span class="card-title">Séance #${s.number}</span>
        <span class="card-date">${core.formatDate(s.date)}</span>
      </div>
      <div class="card-stats">
        <span class="stat"><b>${s.rounds}</b> tours</span>
        <span class="stat"><b>${s.duration}</b> min</span>
        <span class="stat"><b>${s.workTime}</b> s / ex.</span>
        <span class="stat">repos <b>${core.formatRest(s.restTime)}</b></span>
      </div>
      <div class="card-exercises">${colA}${names.length > half ? '<br>' + colB : ''}</div>
      <div class="card-actions">
        <button class="btn small ghost-edit" data-edit="${s.id}">Modifier</button>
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

function buildChip(ex) {
  const label = document.createElement('label');
  label.className = 'chip' + (pickerSelection.has(ex.id) ? ' selected' : '');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = ex.id;
  const text = document.createElement('span');
  text.textContent = ex.name;
  label.append(input, text);
  input.addEventListener('change', (ev) => {
    if (ev.target.checked) pickerSelection.add(ex.id);
    else pickerSelection.delete(ex.id);
    label.classList.toggle('selected', ev.target.checked);
    document.getElementById('ex-count').textContent = pickerSelection.size;
  });
  return label;
}

function renderPicker() {
  const picker = document.getElementById('exercise-picker');
  const empty = document.getElementById('picker-empty');
  const noresult = document.getElementById('picker-noresult');
  const query = document.getElementById('picker-search').value;
  const visible = core.filterExercises(exercises, query);
  empty.classList.toggle('hidden', exercises.length > 0);
  noresult.classList.toggle('hidden', exercises.length === 0 || visible.length > 0);
  picker.innerHTML = '';
  for (const group of core.groupByCategory(visible)) {
    picker.appendChild(buildGroup(group, query, (body, list) => {
      for (const ex of list) body.appendChild(buildChip(ex));
    }, {
      overrides: pickerGroupState,
      defaultCollapsed: true,
      expandIf: (g) => g.exercises.some((e) => pickerSelection.has(e.id)),
    }));
  }
  document.getElementById('ex-count').textContent = pickerSelection.size;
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
    renderPicker();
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
      pickerSelection.delete(ex.id);
      storage.save(STORE_EXERCISES, exercises);
      renderExercises();
      renderPicker();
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

function resetForm() {
  editingId = null;
  pickerSelection = new Set();
  document.getElementById('f-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('f-number').value = core.nextSessionNumber(sessions);
  document.getElementById('f-rounds').value = '';
  document.getElementById('f-duration').value = '';
  document.getElementById('f-work').value = '';
  document.getElementById('f-rest').value = '';
  document.getElementById('sheet-title').textContent = 'Nouvelle séance';
  document.getElementById('picker-search').value = '';
  renderPicker();
}

function fillForm(session) {
  editingId = session.id;
  pickerSelection = new Set(session.exercises);
  document.getElementById('f-date').value = session.date;
  document.getElementById('f-number').value = session.number;
  document.getElementById('f-rounds').value = session.rounds;
  document.getElementById('f-duration').value = session.duration;
  document.getElementById('f-work').value = session.workTime;
  document.getElementById('f-rest').value = session.restTime;
  document.getElementById('sheet-title').textContent = 'Modifier la séance';
  renderPicker();
}

function openSessionSheet() {
  document.getElementById('session-overlay').classList.remove('hidden');
  document.getElementById('fab').classList.add('hidden');
  renderPicker();
}

function closeSessionSheet() {
  document.getElementById('session-overlay').classList.add('hidden');
  document.getElementById('fab').classList.remove('hidden');
  resetForm();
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

document.getElementById('fab').addEventListener('click', () => {
  if (currentTab === 'exercises') openExerciseSheet();
  else openSessionSheet();
});
document.getElementById('close-sheet').addEventListener('click', closeSessionSheet);
document.getElementById('session-overlay').addEventListener('click', (ev) => {
  if (ev.target === ev.currentTarget) closeSessionSheet();
});
document.getElementById('close-exercise-sheet').addEventListener('click', closeExerciseSheet);
document.getElementById('cancel-exercise').addEventListener('click', closeExerciseSheet);
document.getElementById('exercise-overlay').addEventListener('click', (ev) => {
  if (ev.target === ev.currentTarget) closeExerciseSheet();
});

document.getElementById('session-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const payload = {
    date: document.getElementById('f-date').value,
    number: parseInt(document.getElementById('f-number').value, 10),
    rounds: parseInt(document.getElementById('f-rounds').value, 10),
    duration: parseInt(document.getElementById('f-duration').value, 10),
    workTime: parseInt(document.getElementById('f-work').value, 10),
    restTime: parseInt(document.getElementById('f-rest').value, 10),
    exercises: exercises.filter((e) => pickerSelection.has(e.id)).map((e) => e.id),
  };
  const errors = core.validateSession(payload);
  if (errors.length > 0) {
    showToast(ERROR_MESSAGES[errors[0]] || 'Formulaire invalide');
    return;
  }
  if (editingId) {
    sessions = core.updateSession(sessions, editingId, payload);
    showToast('Séance modifiée');
  } else {
    sessions = core.addSession(sessions, payload, uid());
    showToast('Séance enregistrée');
  }
  storage.save(STORE_SESSIONS, sessions);
  resetForm();
  renderSessions();
  closeSessionSheet();
  switchTab('sessions');
});

document.getElementById('sessions-list').addEventListener('click', (ev) => {
  const editId = ev.target.dataset.edit;
  const deleteId = ev.target.dataset.delete;
  if (editId) {
    const session = sessions.find((s) => s.id === editId);
    if (session) {
      fillForm(session);
      openSessionSheet();
    }
  } else if (deleteId && confirm('Supprimer cette séance ?')) {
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
  renderPicker();
  closeExerciseSheet();
  showToast('Exercice ajouté');
});

document.getElementById('ex-search').addEventListener('input', renderExercises);
document.getElementById('picker-search').addEventListener('input', renderPicker);

document.getElementById('generator-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  generateSession(readGeneratorParams());
});

document.getElementById('gen-back').addEventListener('click', resetGeneratorView);

document.getElementById('gen-retry').addEventListener('click', () => {
  if (generatedSession) generateSession(generatedSession.params);
});

document.getElementById('gen-go').addEventListener('click', logGeneratedSession);

document.getElementById('restore-defaults').addEventListener('click', () => {
  exercises = core.mergeExerciseBank(exercises, core.DEFAULT_EXERCISES, uid);
  storage.save(STORE_EXERCISES, exercises);
  renderExercises();
  renderPicker();
  showToast('Exercices par défaut restaurés');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

populateCategorySelect(document.getElementById('f-ex-category'));
populateStyleSelect();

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

resetForm();
renderSessions();
