const STORE_SESSIONS = 'sportlog.sessions';
const STORE_EXERCISES = 'sportlog.exercises';

const DEFAULT_EXERCISES = [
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

let sessions = load(STORE_SESSIONS, []);
let exercises = load(STORE_EXERCISES, []);
let editingId = null;
let pickerSelection = new Set();

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function exerciseById(id) {
  return exercises.find((e) => e.id === id);
}

function exerciseName(id) {
  const ex = exerciseById(id);
  return ex ? ex.name : '(supprimé)';
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatRest(seconds) {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s ? `${m} min ${s} s` : `${m} min`;
  }
  return `${seconds} s`;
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
  const sorted = [...sessions].sort((a, b) => (b.date === a.date ? b.number - a.number : b.date < a.date ? -1 : 1));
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
        <span class="card-date">${formatDate(s.date)}</span>
      </div>
      <div class="card-stats">
        <span class="stat"><b>${s.rounds}</b> tours</span>
        <span class="stat"><b>${s.duration}</b> min</span>
        <span class="stat"><b>${s.workTime}</b> s / ex.</span>
        <span class="stat">repos <b>${formatRest(s.restTime)}</b></span>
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
    input.addEventListener('change', () => {
      const name = input.value.trim();
      if (!name) {
        input.value = ex.name;
        return;
      }
      ex.name = name;
      save(STORE_EXERCISES, exercises);
      renderPicker();
      showToast('Exercice renommé');
    });
    const del = document.createElement('button');
    del.className = 'btn small danger';
    del.textContent = 'Supprimer';
    del.addEventListener('click', () => {
      exercises = exercises.filter((e) => e.id !== ex.id);
      pickerSelection.delete(ex.id);
      save(STORE_EXERCISES, exercises);
      renderExercises();
      renderPicker();
    });
    row.append(input, del);
    list.appendChild(row);
  }
}

function nextSessionNumber() {
  return sessions.reduce((max, s) => Math.max(max, s.number), 0) + 1;
}

function resetForm() {
  editingId = null;
  pickerSelection = new Set();
  document.getElementById('f-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('f-number').value = nextSessionNumber();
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
  if (!payload.date || Number.isNaN(payload.number) || payload.exercises.length === 0) {
    showToast('Date, numéro et au moins un exercice sont requis');
    return;
  }
  if (editingId) {
    const idx = sessions.findIndex((s) => s.id === editingId);
    if (idx !== -1) sessions[idx] = { id: editingId, ...payload };
    showToast('Séance modifiée');
  } else {
    sessions.push({ id: uid(), ...payload });
    showToast('Séance enregistrée');
  }
  save(STORE_SESSIONS, sessions);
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
    sessions = sessions.filter((s) => s.id !== deleteId);
    save(STORE_SESSIONS, sessions);
    renderSessions();
  }
});

document.getElementById('exercise-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const input = document.getElementById('f-ex-name');
  const name = input.value.trim();
  if (!name) return;
  if (exercises.some((e) => e.name.toLowerCase() === name.toLowerCase())) {
    showToast('Cet exercice existe déjà');
    return;
  }
  exercises.push({ id: uid(), name });
  exercises.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  save(STORE_EXERCISES, exercises);
  input.value = '';
  renderExercises();
  renderPicker();
  showToast('Exercice ajouté');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

if (exercises.length === 0 && localStorage.getItem(STORE_EXERCISES) === null) {
  exercises = DEFAULT_EXERCISES.map((name) => ({ id: uid(), name }));
  save(STORE_EXERCISES, exercises);
}

resetForm();
renderSessions();
