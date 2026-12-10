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
};

const storage = core.createStorage(localStorage);
let sessions = storage.load(STORE_SESSIONS, []);
let exercises = storage.load(STORE_EXERCISES, []);
let editingId = null;
let pickerSelection = new Set();

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function exerciseName(id) {
  const ex = exercises.find((e) => e.id === id);
  return ex ? ex.name : '(supprimé)';
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2200);
}

function switchTab(name) {
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${name}`));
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

function renderPicker() {
  const picker = document.getElementById('exercise-picker');
  const empty = document.getElementById('picker-empty');
  empty.classList.toggle('hidden', exercises.length > 0);
  picker.innerHTML = '';
  for (const ex of exercises) {
    const label = document.createElement('label');
    label.className = 'chip' + (pickerSelection.has(ex.id) ? ' selected' : '');
    label.innerHTML = `<input type="checkbox" value="${ex.id}"><span>${ex.name}</span>`;
    label.querySelector('input').addEventListener('change', (ev) => {
      if (ev.target.checked) pickerSelection.add(ex.id);
      else pickerSelection.delete(ex.id);
      label.classList.toggle('selected', ev.target.checked);
      document.getElementById('ex-count').textContent = pickerSelection.size;
    });
    picker.appendChild(label);
  }
  document.getElementById('ex-count').textContent = pickerSelection.size;
}

function renderExercises() {
  const list = document.getElementById('exercise-list');
  const empty = document.getElementById('exercises-empty');
  empty.classList.toggle('hidden', exercises.length > 0);
  list.innerHTML = '';
  for (const ex of exercises) {
    const row = document.createElement('div');
    row.className = 'list-item';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = ex.name;
    input.maxLength = 60;
    input.setAttribute('aria-label', 'Nom de l’exercice');
    const previousName = ex.name;
    input.addEventListener('change', () => {
      const result = core.renameExercise(exercises, ex.id, input.value);
      if (result.error) {
        input.value = previousName;
        return;
      }
      exercises = result.exercises;
      storage.save(STORE_EXERCISES, exercises);
      renderExercises();
      renderPicker();
      showToast('Exercice renommé');
    });
    const del = document.createElement('button');
    del.className = 'btn small danger';
    del.textContent = 'Supprimer';
    del.addEventListener('click', () => {
      exercises = core.deleteExercise(exercises, ex.id);
      pickerSelection.delete(ex.id);
      storage.save(STORE_EXERCISES, exercises);
      renderExercises();
      renderPicker();
    });
    row.append(input, del);
    list.appendChild(row);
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

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    switchTab(tab.dataset.tab);
    if (tab.dataset.tab === 'exercises') renderExercises();
  });
});

document.getElementById('fab').addEventListener('click', openSessionSheet);
document.getElementById('close-sheet').addEventListener('click', closeSessionSheet);
document.getElementById('session-overlay').addEventListener('click', (ev) => {
  if (ev.target === ev.currentTarget) closeSessionSheet();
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
  const result = core.addExercise(exercises, input.value, uid);
  if (result.error) {
    showToast('Cet exercice existe déjà');
    return;
  }
  exercises = result.exercises;
  storage.save(STORE_EXERCISES, exercises);
  input.value = '';
  renderExercises();
  renderPicker();
  showToast('Exercice ajouté');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

if (exercises.length === 0 && !storage.has(STORE_EXERCISES)) {
  exercises = core.createExerciseBank(core.DEFAULT_EXERCISE_NAMES, uid);
  storage.save(STORE_EXERCISES, exercises);
}

resetForm();
renderSessions();
