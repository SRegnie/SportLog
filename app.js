const STORE_SESSIONS = 'sportlog.sessions';
const STORE_PREPARED = 'sportlog.preparedSessions';
const STORE_EXERCISES = 'sportlog.exercises';
const STORE_THEME = 'sportlog.theme';
const STORE_EQUIPMENT = 'sportlog.equipment';

const storage = core.createStorage(localStorage);
let lang = core.loadLanguage(localStorage);
const t = (key, vars) => core.translate(lang, key, vars);

function applyTranslations() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
}
const storedExercises = storage.load(STORE_EXERCISES, []);
let sessions = storage.load(STORE_SESSIONS, []);
const storedPreparedSessions = storage.load(STORE_PREPARED, []);
let preparedSessions = core.numberPreparedSessions(storedPreparedSessions);
let exercises = core.migrateExercises(storedExercises, core.DEFAULT_EXERCISES, uid);
if (JSON.stringify(exercises) !== JSON.stringify(storedExercises)) {
  storage.save(STORE_EXERCISES, exercises);
}
let exerciseGroupState = new Map();
let currentTab = 'session';
let generatedSession = null;

const EQUIPMENT_IDS = new Set(core.EQUIPMENT_OPTIONS.map((option) => option.id));
let selectedEquipment = storage.load(STORE_EQUIPMENT, []).filter((id) => EQUIPMENT_IDS.has(id));

function canonicalEquipment(selection) {
  return core.EQUIPMENT_OPTIONS.map((option) => option.id).filter((id) => selection.includes(id));
}

function equipmentLabel(option) {
  return lang === 'en' ? option.labelEn : option.label;
}

const EQUIPMENT_PRESETS = {
  none: [],
  home: ['elastique', 'halteres', 'kettlebell', 'traction', 'banc', 'corde'],
  gym: core.EQUIPMENT_OPTIONS.map((option) => option.id),
};

function matchingPreset(selection) {
  for (const [id, preset] of Object.entries(EQUIPMENT_PRESETS)) {
    if (preset.length === selection.length && preset.every((item) => selection.includes(item))) {
      return id;
    }
  }
  return null;
}

function applyEquipmentPreset(id) {
  selectedEquipment = canonicalEquipment(EQUIPMENT_PRESETS[id] || []);
  storage.save(STORE_EQUIPMENT, selectedEquipment);
  buildEquipmentSelect();
  updateEquipmentSummary();
}

function buildEquipmentSelect() {
  const list = document.getElementById('g-equipment');
  list.innerHTML = '';
  const presets = document.createElement('div');
  presets.className = 'equipment-presets';
  const active = matchingPreset(selectedEquipment);
  for (const id of Object.keys(EQUIPMENT_PRESETS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn small ghost';
    button.dataset.preset = id;
    button.textContent = t(`form.equipmentPreset.${id}`);
    button.setAttribute('aria-pressed', String(active === id));
    presets.appendChild(button);
  }
  list.appendChild(presets);
  const options = [...core.EQUIPMENT_OPTIONS].sort((a, b) =>
    equipmentLabel(a).localeCompare(equipmentLabel(b), lang)
  );
  for (const option of options) {
    const row = document.createElement('label');
    row.className = 'equipment-row';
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
      syncEquipmentPresetState();
    });
    const text = document.createElement('span');
    text.textContent = equipmentLabel(option);
    row.append(input, text);
    list.appendChild(row);
  }
}

function syncEquipmentPresetState() {
  const active = matchingPreset(selectedEquipment);
  for (const button of document.querySelectorAll('#g-equipment [data-preset]')) {
    button.setAttribute('aria-pressed', String(button.dataset.preset === active));
  }
}

function equipmentSummaryText() {
  if (selectedEquipment.length === 0) return t('form.equipmentNone');
  const labels = core.EQUIPMENT_OPTIONS
    .filter((option) => selectedEquipment.includes(option.id))
    .map(equipmentLabel);
  if (labels.length <= 2) return labels.join(', ');
  return `${labels[0]}, ${labels[1]} +${labels.length - 2}`;
}

function updateEquipmentSummary() {
  document.getElementById('g-eq-value').textContent = equipmentSummaryText();
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function exerciseName(id) {
  const ex = exercises.find((e) => e.id === id);
  return ex ? core.exerciseLabel(ex, lang) : t('sessions.exerciseDeleted');
}

function sortedCategoryOptions() {
  const categories = [...core.EXERCISE_CATEGORIES].sort((a, b) =>
    core.categoryLabel(a, lang).localeCompare(core.categoryLabel(b, lang), lang)
  );
  return [...categories, core.UNCLASSIFIED_CATEGORY];
}

function populateCategorySelect(select) {
  const current = select.value;
  select.innerHTML = '';
  for (const category of sortedCategoryOptions()) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = core.categoryLabel(category, lang);
    select.appendChild(option);
  }
  if (current) select.value = current;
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
  const current = select.value;
  select.innerHTML = '';
  const ids = Object.keys(core.SESSION_STYLES)
    .sort((a, b) => core.styleLabel(a, lang).localeCompare(core.styleLabel(b, lang), lang));
  for (const id of ids) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = core.styleLabel(id, lang);
    select.appendChild(option);
  }
  if (current) select.value = current;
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
  minus.setAttribute('aria-label', t('stepper.previous'));

  const value = document.createElement('span');
  value.className = 'stepper-value';

  const plus = document.createElement('button');
  plus.type = 'button';
  plus.className = 'stepper-btn';
  plus.textContent = '+';
  plus.setAttribute('aria-label', t('stepper.next'));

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

function applyGeneratorParams(params) {
  const fields = ['exerciseCount', 'workTime', 'restTime', 'rounds', 'restBetweenRounds'];
  STEPPER_FIELDS.forEach(([elementId, options], index) => {
    buildStepper(elementId, options, params[fields[index]]);
  });
  document.getElementById('g-style').value = params.style;
  selectedEquipment = canonicalEquipment(params.equipment);
  storage.save(STORE_EQUIPMENT, selectedEquipment);
  buildEquipmentSelect();
  updateEquipmentSummary();
}

function renderGeneratedSession(focusIndex) {
  const { params } = generatedSession;
  const summary = core.summarizeGeneratedSession(params, generatedSession.exercises);
  const alternatives = core.exerciseAlternatives(generatedSession, exercises)
    .map(exercise => ({ id: exercise.id, label: core.exerciseLabel(exercise, lang) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  document.getElementById('prepared-section').classList.add('hidden');
  document.getElementById('generator-form').classList.add('hidden');
  document.getElementById('generator-result').classList.remove('hidden');
  document.getElementById('gen-style-label').textContent = core.styleLabel(params.style, lang);
  document.getElementById('gen-duration').textContent = core.formatRest(summary.totalSeconds);
  document.getElementById('gen-recap').innerHTML = `
    <div><dt>${t('stats.exercises')}</dt><dd>${summary.exerciseCount}</dd></div>
    <div><dt>${t('stats.rounds')}</dt><dd>${summary.rounds}</dd></div>
    <div><dt>${t('recap.work')}</dt><dd>${core.formatRest(summary.workTime)}</dd></div>
    <div><dt>${t('recap.exerciseRest')}</dt><dd>${core.formatRest(summary.restTime)}</dd></div>
    <div><dt>${t('recap.roundRest')}</dt><dd>${core.formatRest(summary.restBetweenRounds)}</dd></div>`;
  const list = document.getElementById('gen-exercise-list');
  list.innerHTML = '';
  summary.exercises.forEach((ex, index) => {
    const row = document.createElement('li');
    row.className = 'generated-exercise';
    const order = document.createElement('span');
    order.className = 'ex-order';
    order.textContent = `${index + 1}.`;
    const name = document.createElement('span');
    name.className = 'ex-name';
    name.textContent = core.exerciseLabel(ex, lang);
    const category = document.createElement('span');
    category.className = 'ex-category';
    category.textContent = core.categoryLabel(ex.category, lang);
    row.append(order, name, category);
    list.appendChild(row);
    const button = document.getElementById('replace-action').content.firstElementChild.cloneNode(true);
    button.title = `${t('recap.adapt')} / ${t('recap.replace')} — ${name.textContent}`;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => showReplacements(index, button.title, alternatives));
    row.appendChild(button);
  });
  list.children[focusIndex]?.querySelector('button')?.focus();
}

function showReplacements(index, title, alternatives) {
  const dialog = document.getElementById('replacement-dialog');
  document.getElementById('replacement-title').textContent = title;
  const options = document.getElementById('replacement-options');
  options.replaceChildren();
  const adaptations = core.exerciseAdaptations(generatedSession, exercises, index);
  const adaptationIds = new Set(adaptations.map(exercise => exercise.id));
  const addHeading = (key) => {
    const heading = document.createElement('h3');
    heading.textContent = t(key);
    options.appendChild(heading);
  };
  const addOption = (id, label, replace) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.textContent = label;
    option.addEventListener('click', () => {
      dialog.close();
      generatedSession = replace(generatedSession, exercises, index, id);
      renderGeneratedSession(index);
    });
    options.appendChild(option);
  };

  addHeading('recap.adapt');
  if (!adaptations.length) {
    const empty = document.createElement('p');
    empty.textContent = t('recap.noAdaptations');
    options.appendChild(empty);
  }
  for (const exercise of adaptations) {
    addOption(exercise.id, core.exerciseLabel(exercise, lang), core.adaptSessionExercise);
  }
  const otherAlternatives = alternatives.filter(({ id }) => !adaptationIds.has(id));
  if (otherAlternatives.length) {
    addHeading('recap.replace');
    for (const { id, label } of otherAlternatives) {
      addOption(id, label, core.replaceSessionExercise);
    }
  }
  dialog.showModal();
  options.scrollTop = 0;
}

function persistPreparedSessions(updated) {
  try {
    storage.save(STORE_PREPARED, updated);
  } catch {
    showToast(t('prepared.error'));
    return false;
  }
  preparedSessions = updated;
  return true;
}

function saveGeneratedForLater() {
  if (!generatedSession || sessionTimer) return;
  if (!persistPreparedSessions(core.savePreparedSession(preparedSessions, generatedSession, uid(), sessions))) return;
  resetGeneratorView();
  document.querySelector('#prepared-list details:last-child summary')?.focus();
  showToast(t('prepared.saved'));
}

function addCircuitSettings(detail, params, refresh) {
  const fields = { rounds: 'form.rounds', workTime: 'form.work', restTime: 'form.rest', restBetweenRounds: 'form.roundRest' };
  const settings = document.createElement('div');
  settings.className = 'circuit-settings';
  for (const [field, key] of Object.entries(fields)) {
    const label = document.createElement('label');
    label.textContent = t(key);
    const select = document.createElement('select');
    for (const value of core.GENERATOR_OPTIONS[field]) {
      select.add(new Option(String(value), String(value)));
    }
    select.value = String(params[field]);
    select.addEventListener('change', () => {
      params[field] = Number(select.value);
      refresh();
    });
    label.append(select);
    settings.append(label);
  }
  detail.append(settings);
}

function renderPreparedSessions() {
  const section = document.getElementById('prepared-section');
  const list = document.getElementById('prepared-list');
  section.classList.toggle('hidden', !!generatedSession || !!sessionTimer);
  list.replaceChildren();
  const presets = core.hiitPresets();
  for (const item of [...presets, ...preparedSessions]) {
    const preset = presets.includes(item);
    const card = document.createElement('details');
    card.className = 'card saved-workout';
    const title = document.createElement('summary');
    const label = document.createElement('span');
    const refresh = () => {
      const summary = core.summarizeGeneratedSession(item.params, item.exercises);
      label.textContent = t('prepared.summary', {
        number: item.number,
        style: core.styleLabel(item.params.style, lang),
        count: summary.exerciseCount,
        duration: core.formatRest(summary.totalSeconds),
      });
      if (preset) label.textContent = 'HIIT ' + label.textContent;
    };
    if (item.video) {
      label.textContent = t('prepared.hiit', { number: item.number }) + ' · ' + t('prepared.video');
      title.append(label);
      const link = document.createElement('a');
      link.className = 'btn recap-secondary';
      link.href = item.video;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'YouTube · ' + t('prepared.video');
      card.append(title, link);
      list.append(card);
      continue;
    }
    refresh();
    title.append(label);
    const detail = document.createElement('div');
    detail.className = 'saved-workout-detail';
    const sequence = document.createElement('ol');
    for (const exercise of item.exercises) {
      const row = document.createElement('li');
      row.textContent = core.exerciseLabel(exercise, lang);
      sequence.appendChild(row);
    }
    const actions = document.createElement('div');
    actions.className = 'recap-actions';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'btn recap-secondary';
    open.textContent = t('prepared.open');
    open.addEventListener('click', () => {
      if (sessionTimer) return;
      const restored = core.restorePreparedSession(preset ? presets : preparedSessions, item.id);
      if (!restored) return;
      if (preset) restored.params.equipment = [...selectedEquipment];
      else applyGeneratorParams(restored.params);
      generatedSession = restored;
      renderGeneratedSession();
      document.getElementById('gen-go').focus();
    });
    actions.append(open);
    if (!preset) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn recap-secondary';
      remove.textContent = t('prepared.remove');
      remove.addEventListener('click', () => {
        if (!persistPreparedSessions(core.removePreparedSession(preparedSessions, item.id))) return;
        renderPreparedSessions();
        (list.querySelector('summary') || document.getElementById('g-style')).focus();
      });
      actions.append(remove);
    }
    detail.append(sequence);
    if (preset) addCircuitSettings(detail, item.params, refresh);
    card.append(title, detail, actions);
    list.appendChild(card);
  }
}

function resetGeneratorView() {
  generatedSession = null;
  document.getElementById('generator-form').classList.remove('hidden');
  document.getElementById('generator-result').classList.add('hidden');
  renderPreparedSessions();
}

function generateSession(params) {
  const errors = core.validateGeneratorParams(params);
  if (errors.length > 0) {
    showToast(t(`errors.${errors[0]}`) || t('toast.invalidForm'));
    return;
  }
  const picked = core.generateSessionExercises(exercises, params.exerciseCount, params.style, Math.random, params.equipment);
  if (picked.length === 0) {
    showToast(t('toast.emptyBank'));
    return;
  }
  generatedSession = { params, exercises: picked };
  renderGeneratedSession();
}

let sessionTimer = null;
let sessionRunId = null;
let sessionTicker = null;

function stopSessionTicker() {
  clearInterval(sessionTicker);
  sessionTicker = null;
}

function renderSessionRunner() {
  const state = sessionTimer;
  if (!state) return;
  const finished = state.status === core.TIMER_STATUS.FINISHED;
  const paused = state.status === core.TIMER_STATUS.PAUSED;
  const exercise = state.exercises[state.exerciseIndex];
  const nextIndex = state.exerciseIndex + 1;
  const next = nextIndex < state.exercises.length
    ? state.exercises[nextIndex]
    : state.round < state.rounds ? state.exercises[0] : null;
  document.getElementById('session-runner-phase').textContent = finished
    ? t('runner.done') : t(`timer.phase.${state.phase}`);
  document.getElementById('session-runner-round').textContent = t('timer.phaseCount', { round: state.round, rounds: state.rounds });
  document.getElementById('session-runner-exercise').textContent = finished ? '' : core.exerciseLabel(exercise, lang);
  document.getElementById('session-runner-position').textContent = finished ? '' : t('runner.exercise', { number: state.exerciseIndex + 1, count: state.exercises.length });
  document.getElementById('session-runner-clock').textContent = core.formatClock(state.remaining);
  document.getElementById('session-runner-next').textContent = !finished && next ? `${t('runner.next')}: ${core.exerciseLabel(next, lang)}` : '';
  const control = document.getElementById('session-runner-control');
  control.textContent = finished ? t('runner.retry') : t(paused ? 'timer.resume' : 'timer.pause');
  document.getElementById('session-runner-abandon').classList.toggle('hidden', finished);
  document.getElementById('session-runner-save-error').classList.toggle('hidden', !finished);
  document.getElementById('session-runner').dataset.phase = finished ? 'finished' : state.phase;
}

function saveCompletedSession() {
  const updated = core.recordCompletedSession(sessions, sessionTimer, sessionRunId, new Date().toISOString().slice(0, 10));
  if (updated === sessions) return sessions.some(session => session.id === sessionRunId);
  try {
    storage.save(STORE_SESSIONS, updated);
  } catch {
    return false;
  }
  sessions = updated;
  return true;
}

function finishSessionRunner() {
  if (!saveCompletedSession()) {
    renderSessionRunner();
    return;
  }
  const session = sessions.find(item => item.id === sessionRunId);
  closeSessionRunner();
  openFeedback(session, true);
}

function tickSessionRunner(now = Date.now()) {
  const previous = sessionTimer;
  const result = core.tickTimer(previous, now);
  sessionTimer = result.state;
  playTimerEvents(result.events, previous.phase, previous.remaining, sessionTimer, 'session-runner-clock');
  if (result.events.includes('finish')) {
    stopSessionTicker();
    finishSessionRunner();
  } else {
    renderSessionRunner();
  }
}

function startSessionTicker() {
  stopSessionTicker();
  sessionTicker = setInterval(tickSessionRunner, 200);
}

function startGeneratedSession() {
  if (!generatedSession || sessionTimer) return;
  if (timerState && timerState.status === core.TIMER_STATUS.RUNNING) {
    timerState = core.pauseTimer(timerState, Date.now());
    stopTimerTicker();
    renderTimer();
  }
  const { params, exercises } = generatedSession;
  sessionRunId = uid();
  sessionTimer = core.startTimer(core.createSessionTimer(params, exercises, generatedSession.source), Date.now());
  document.getElementById('generator-result').classList.add('hidden');
  document.getElementById('session-runner').classList.remove('hidden');
  renderSessionRunner();
  startSessionTicker();
  playWhistle();
}

function closeSessionRunner() {
  stopSessionTicker();
  sessionTimer = null;
  sessionRunId = null;
  document.getElementById('session-runner').classList.add('hidden');
  resetGeneratorView();
}

function controlSessionRunner() {
  if (!sessionTimer) return;
  const now = Date.now();
  if (sessionTimer.status === core.TIMER_STATUS.FINISHED) {
    finishSessionRunner();
    return;
  }
  if (sessionTimer.status === core.TIMER_STATUS.RUNNING) {
    tickSessionRunner(now);
    if (sessionTimer?.status === core.TIMER_STATUS.RUNNING) {
      sessionTimer = core.pauseTimer(sessionTimer, now);
      stopSessionTicker();
    }
  } else if (sessionTimer.status === core.TIMER_STATUS.PAUSED) {
    sessionTimer = core.resumeTimer(sessionTimer, now);
    startSessionTicker();
  }
  renderSessionRunner();
}

function abandonGeneratedSession() {
  if (!sessionTimer || !window.confirm(t('runner.confirm'))) return;
  sessionTimer = core.abandonSessionTimer(sessionTimer);
  closeSessionRunner();
}

const feedbackForm = document.getElementById('feedback');
const feedbackError = document.getElementById('feedback-error');
const feedbackDetails = document.getElementById('feedback-details');
const feedbackComment = document.getElementById('feedback-comment');
const feedbackDismiss = document.getElementById('feedback-dismiss');
const feedbackDrafts = new Map();
let feedbackId = null;

function addFeedbackScale(parent, key, values) {
  const group = document.createElement('fieldset');
  group.id = 'scale-' + key;
  const legend = document.createElement('legend');
  legend.dataset.i18n = 'feedback.' + key;
  const choices = document.createElement('div');
  choices.className = 'choices';
  for (const value of values) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = String(value);
    if (key === 'pain') button.dataset.i18n = value ? 'feedback.yes' : 'feedback.no';
    else button.textContent = value;
    button.addEventListener('click', () => {
      setFeedbackScale(key, selectedFeedback(key) === button.value ? undefined : value);
    });
    choices.append(button);
  }
  group.append(legend, choices);
  parent.append(group);
}

function selectedFeedback(key) {
  return document.querySelector('#scale-' + key + ' [aria-pressed="true"]')?.value;
}

function setFeedbackScale(key, value) {
  for (const button of document.querySelectorAll('#scale-' + key + ' button')) {
    button.setAttribute('aria-pressed', String(button.value === String(value)));
  }
  if (key === 'pain') feedbackDetails.hidden = value !== true;
}

function buildFeedbackForm() {
  const ratings = document.getElementById('feedback-ratings');
  const scale = [1, 2, 3, 4, 5];
  for (const key of core.FEEDBACK_RATINGS) addFeedbackScale(ratings, key, scale);
  addFeedbackScale(ratings, 'pain', [true, false]);
  addFeedbackScale(feedbackDetails, 'intensity', scale);
  for (const zone of core.FEEDBACK_ZONES) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = zone;
    const name = document.createElement('span');
    name.dataset.i18n = 'feedback.' + zone;
    label.append(input, name);
    document.getElementById('feedback-zones').append(label);
  }
  feedbackForm.addEventListener('submit', submitFeedback);
  feedbackDismiss.addEventListener('click', closeFeedback);
}

function readFeedback() {
  const input = { comment: feedbackComment.value };
  for (const key of core.FEEDBACK_RATINGS) {
    const value = selectedFeedback(key);
    if (value) input[key] = Number(value);
  }
  const answer = selectedFeedback('pain');
  if (answer !== undefined) input.pain = { present: answer === 'true' };
  if (input.pain?.present) {
    input.pain.zones = Array.from(feedbackDetails.querySelectorAll('input:checked'), box => box.value);
    const intensity = selectedFeedback('intensity');
    if (intensity) input.pain.intensity = Number(intensity);
  }
  return input;
}

function openFeedback(session, completed = false) {
  // A guided workout may finish while another history entry is being edited.
  if (feedbackId !== null) feedbackDrafts.set(feedbackId, readFeedback());
  feedbackId = session.id;
  document.getElementById('sessions-empty').classList.add('hidden');
  document.getElementById('feedback-number').textContent = '#' + session.number;
  const data = feedbackDrafts.get(feedbackId) || session.feedback || {};
  for (const key of core.FEEDBACK_RATINGS) setFeedbackScale(key, data[key]);
  setFeedbackScale('pain', data.pain?.present);
  setFeedbackScale('intensity', data.pain?.intensity);
  for (const box of feedbackDetails.querySelectorAll('input')) {
    box.checked = data.pain?.zones?.includes(box.value) || false;
  }
  feedbackComment.value = data.comment || '';
  feedbackError.hidden = true;
  const title = document.getElementById('feedback-title');
  title.dataset.i18n = completed ? 'runner.done' : session.feedback ? 'feedback.edit' : 'feedback.add';
  feedbackDismiss.dataset.i18n = completed ? 'feedback.skip' : 'sheet.cancel';
  title.textContent = t(title.dataset.i18n);
  feedbackDismiss.textContent = t(feedbackDismiss.dataset.i18n);
  feedbackForm.classList.remove('hidden');
  document.getElementById('sessions-list').classList.add('hidden');
  switchTab('sessions');
  title.focus();
  title.scrollIntoView({ block: 'center' });
}

function closeFeedback() {
  feedbackForm.classList.add('hidden');
  document.getElementById('sessions-list').classList.remove('hidden');
  renderSessions();
  const action = document.querySelector('[data-feedback="' + CSS.escape(feedbackId) + '"]');
  action?.focus();
  action?.scrollIntoView({ block: 'center' });
  feedbackDrafts.delete(feedbackId);
  feedbackId = null;
}

function showFeedbackError(key) {
  feedbackError.dataset.i18n = key;
  feedbackError.textContent = t(key);
  feedbackError.hidden = false;
}

function submitFeedback(event) {
  event.preventDefault();
  const result = core.saveSessionFeedback(sessions, feedbackId, readFeedback());
  if (result.error) return showFeedbackError('feedback.invalid');
  try {
    storage.save(STORE_SESSIONS, result.sessions);
  } catch {
    return showFeedbackError('runner.saveError');
  }
  sessions = result.sessions;
  closeFeedback();
}

buildFeedbackForm();

function renderSessions() {
  const list = document.getElementById('sessions-list');
  const empty = document.getElementById('sessions-empty');
  const sorted = core.sortSessions(sessions);
  empty.classList.toggle('hidden', sorted.length > 0);
  list.innerHTML = '';
  for (const s of sorted) {
    const card = document.createElement('article');
    card.className = 'card';
    const sourceLabel = core.sessionSourceLabel(s, lang);
    const items = s.exercises.map(exerciseName)
      .map((name) => `<li>${name}</li>`)
      .join('');
    card.innerHTML = `
      <div class="card-header">
        <h3 class="card-title">${core.formatDate(s.date, lang)}</h3>
        <span class="card-number" aria-label="${t('sessions.title', { number: s.number })}">#${s.number}</span>
      </div>
      <div class="card-stats">
        ${sourceLabel ? `<span class="stat"><b>${sourceLabel}</b></span>` : ''}
        <span class="stat"><b>${s.rounds}</b> ${t('stats.rounds')}</span>
        <span class="stat"><b>${s.duration}</b> ${t('stats.min')}</span>
        <span class="stat"><b>${s.workTime}</b> ${t('stats.perEx')}</span>
        <span class="stat">${t('stats.rest')} <b>${core.formatRest(s.restTime)}</b></span>
      </div>
      <div class="card-exercises">
        <ul class="card-exercise-list">${items}</ul>
      </div>
      ${feedbackSummary(s.feedback)}
      <div class="card-actions">
        <button class="btn small feedback-action" data-feedback="${s.id}">${t(s.feedback ? 'feedback.edit' : 'feedback.add')}</button>
        <button class="btn small danger" data-delete="${s.id}">${t('sessions.delete')}</button>
      </div>`;
    list.appendChild(card);
  }
}

function feedbackSummary(data) {
  if (!data) return '';
  const label = key => t('feedback.' + key);
  const stat = (key, value) => `<span class="stat">${label(key)} <b>${value}</b></span>`;
  const ratings = core.FEEDBACK_RATINGS.filter(key => data[key])
    .map(key => stat(key, data[key] + '/5'));
  if (data.pain) {
    const { present, intensity } = data.pain;
    const answer = label(present ? 'yes' : 'no');
    ratings.push(stat('pain', intensity ? answer + ' ' + intensity + '/5' : answer));
  }
  const lines = [];
  if (ratings.length) lines.push('<div class="feedback-stats">' + ratings.join('') + '</div>');
  if (data.pain?.zones?.length) lines.push('<p class="stat">' + data.pain.zones.map(label).join(', ') + '</p>');
  if (data.comment) {
    const safe = data.comment.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const paragraph = '<p>' + safe + '</p>';
    lines.push(data.comment.length > 140
      ? '<details><summary>' + label('more') + '</summary>' + paragraph + '</details>'
      : paragraph);
  }
  return '<div class="feedback-summary">' + lines.join('') + '</div>';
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
  title.textContent = core.categoryLabel(group.category, lang);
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
      showToast(result.error === 'EMPTY_NAME' ? t('toast.nameRequired') : t('toast.editFailed'));
      return false;
    }
    exercises = result.exercises;
    ex = exercises.find((e) => e.id === ex.id);
    storage.save(STORE_EXERCISES, exercises);
    renderExercises();
    showToast(t('toast.exerciseRenamed'));
    return true;
  };

  const renderEdit = () => {
    row.innerHTML = '';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = ex.name;
    input.maxLength = 60;
    input.setAttribute('aria-label', t('sheet.nameAria'));
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn icon confirm';
    save.setAttribute('aria-label', t('row.saveAria'));
    save.innerHTML = ICONS.check;
    save.addEventListener('click', () => {
      if (saveName(input)) renderDisplay();
    });
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn icon';
    cancel.setAttribute('aria-label', t('row.cancelAria'));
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
    name.textContent = core.exerciseLabel(ex, lang);
    name.setAttribute('aria-label', t('row.renameAria'));
    name.addEventListener('click', renderEdit);
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn icon danger';
    del.setAttribute('aria-label', t('row.deleteAria'));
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

let timerMode = 'countdown';
let timerState = null;
let timerTicker = null;
let timerAudio = null;

function timerOptions(field) {
  const { min, max } = core.TIMER_LIMITS[field];
  const options = [];
  for (let value = min; value <= max; value += core.TIMER_STEPS[field]) options.push(value);
  return options;
}

const TIMER_STEPPER_FIELDS = [
  ['t-duration', 'duration', 60],
  ['t-prepare', 'prepare', 10],
  ['t-work', 'work', 30],
  ['t-rest', 'rest', 15],
  ['t-rounds', 'rounds', 4],
  ['t-round-rest', 'roundRest', 60],
  ['t-interval-prepare', 'prepare', 10],
];

function buildTimerSteppers() {
  for (const [id, field, fallback] of TIMER_STEPPER_FIELDS) {
    const root = document.getElementById(id);
    const current = root._getValue ? root._getValue() : fallback;
    buildStepper(id, timerOptions(field), current);
  }
}

function currentTimerConfig() {
  if (timerMode === 'countdown') {
    return {
      mode: 'countdown',
      duration: document.getElementById('t-duration')._getValue(),
      prepare: document.getElementById('t-prepare')._getValue(),
    };
  }
  if (timerMode === 'interval') {
    return {
      mode: 'interval',
      work: document.getElementById('t-work')._getValue(),
      rest: document.getElementById('t-rest')._getValue(),
      roundRest: document.getElementById('t-round-rest')._getValue(),
      rounds: document.getElementById('t-rounds')._getValue(),
      prepare: document.getElementById('t-interval-prepare')._getValue(),
    };
  }
  return { mode: 'stopwatch' };
}

function stopTimerTicker() {
  if (timerTicker === null) return;
  clearInterval(timerTicker);
  timerTicker = null;
}

function startTimerTicker() {
  stopTimerTicker();
  const period = timerState.mode === 'stopwatch' ? 50 : 200;
  timerTicker = setInterval(() => {
    const previousPhase = timerState.phase;
    const previousRemaining = timerState.remaining;
    const result = core.tickTimer(timerState, Date.now());
    timerState = result.state;
    playTimerEvents(result.events, previousPhase, previousRemaining);
    renderTimer();
    if (timerState.status === core.TIMER_STATUS.FINISHED) stopTimerTicker();
  }, period);
}

function audioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  timerAudio = timerAudio || new Ctx();
  if (timerAudio.state === 'suspended') timerAudio.resume();
  return timerAudio;
}

function playBellStrike(ctx, at, scale) {
  const partials = [
    [1, 1, 2.4],
    [2.01, 0.6, 1.8],
    [2.94, 0.42, 1.2],
    [4.07, 0.26, 0.8],
    [5.43, 0.16, 0.5],
  ];
  for (const [ratio, amp, decay] of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 640 * ratio;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(0.22 * amp * scale, at + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + decay + 0.05);
  }
}

function playFinishBell() {
  const ctx = audioContext();
  if (!ctx) return;
  const at = ctx.currentTime;
  playBellStrike(ctx, at, 1);
  playBellStrike(ctx, at + 0.45, 0.85);
}

let whistleNoise = null;

function whistleNoiseBuffer(ctx) {
  if (whistleNoise) return whistleNoise;
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  whistleNoise = buffer;
  return buffer;
}

function playWhistle() {
  const ctx = audioContext();
  if (!ctx) return;
  const at = ctx.currentTime;
  const duration = 0.85;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, at);
  master.gain.exponentialRampToValueAtTime(0.5, at + 0.015);
  master.gain.setValueAtTime(0.5, at + duration - 0.07);
  master.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  master.connect(ctx.destination);

  const trill = ctx.createOscillator();
  trill.type = 'sine';
  trill.frequency.value = 34;
  const trillDepth = ctx.createGain();
  trillDepth.gain.value = 0.18;

  const carrier = ctx.createOscillator();
  carrier.type = 'square';
  carrier.frequency.setValueAtTime(2300, at);
  carrier.frequency.linearRampToValueAtTime(2500, at + duration);
  const wobble = ctx.createGain();
  wobble.gain.value = 140;
  trill.connect(wobble);
  wobble.connect(carrier.frequency);

  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  toneFilter.frequency.value = 6500;
  const tone = ctx.createGain();
  tone.gain.value = 0.22;
  trillDepth.connect(tone.gain);
  carrier.connect(toneFilter);
  toneFilter.connect(tone);
  tone.connect(master);

  const noise = ctx.createBufferSource();
  noise.buffer = whistleNoiseBuffer(ctx);
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 2500;
  noiseFilter.Q.value = 1.2;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.1;
  trillDepth.connect(noiseGain.gain);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);

  carrier.start(at);
  carrier.stop(at + duration);
  trill.start(at);
  trill.stop(at + duration);
  noise.start(at);
  noise.stop(at + duration);
}

function playWoodBlock() {
  const ctx = audioContext();
  if (!ctx) return;
  const at = ctx.currentTime;
  for (const [frequency, amp, decay] of [[880, 0.25, 0.1], [420, 0.2, 0.07]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, at);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.7, at + decay);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(amp, at + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + decay + 0.05);
  }
}

function playCountdownTick() {
  const ctx = audioContext();
  if (!ctx) return;
  const at = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 1250;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(0.12, at + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + 0.12);
}

function flashTimerDisplay(displayId = 'timer-display') {
  const display = document.getElementById(displayId);
  display.classList.add('flash');
  setTimeout(() => display.classList.remove('flash'), 500);
}

function playTimerEvents(events, previousPhase, previousRemaining, state = timerState, displayId = 'timer-display') {
  if (events.includes('finish')) {
    playFinishBell();
    if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
    flashTimerDisplay(displayId);
    return;
  }
  if (events.includes('phaseEnd')) {
    if (previousPhase === core.TIMER_PHASES.PREPARE) playWhistle();
    else playWoodBlock();
    if (navigator.vibrate) navigator.vibrate(150);
    flashTimerDisplay(displayId);
    return;
  }
  if (state.status !== core.TIMER_STATUS.RUNNING) return;
  for (const second of [3, 2, 1]) {
    if (previousRemaining > second * 1000 && state.remaining <= second * 1000) playCountdownTick();
  }
}

function renderTimerPhase() {
  const phaseEl = document.getElementById('timer-phase');
  if (timerState.status === core.TIMER_STATUS.FINISHED) {
    phaseEl.textContent = t('timer.finished');
    return;
  }
  if (!timerState.phase || timerState.phase === core.TIMER_PHASES.COUNTDOWN) {
    phaseEl.textContent = '';
    return;
  }
  let label = t(`timer.phase.${timerState.phase}`);
  if (timerState.mode === 'interval') {
    label += ` · ${t('timer.phaseCount', { round: timerState.round, rounds: timerState.rounds })}`;
  }
  phaseEl.textContent = label;
}

function renderTimerLaps() {
  const lapsEl = document.getElementById('timer-laps');
  const laps = timerState && timerState.laps ? core.lapSplits(timerState) : [];
  lapsEl.classList.toggle('hidden', laps.length === 0);
  lapsEl.innerHTML = '';
  for (const lap of [...laps].reverse()) {
    const li = document.createElement('li');
    const label = document.createElement('span');
    label.className = 'lap-label';
    label.textContent = t('timer.lapLabel', { number: lap.number });
    const split = document.createElement('span');
    split.className = 'lap-split';
    split.textContent = core.formatStopwatch(lap.split);
    const total = document.createElement('span');
    total.className = 'lap-total';
    total.textContent = core.formatStopwatch(lap.total);
    li.append(label, split, total);
    lapsEl.appendChild(li);
  }
}

function renderTimer() {
  const setup = document.getElementById('timer-setup');
  const run = document.getElementById('timer-run');
  const startBtn = document.getElementById('timer-start');
  const lapBtn = document.getElementById('timer-lap');
  const displayEl = document.getElementById('timer-display');
  const phaseEl = document.getElementById('timer-phase');
  const status = timerState ? timerState.status : core.TIMER_STATUS.IDLE;
  const idle = status === core.TIMER_STATUS.IDLE;
  const minimal = timerMode !== 'stopwatch' && idle;

  setup.classList.toggle('hidden', timerMode === 'stopwatch' || !idle);
  document.getElementById('timer-countdown-fields').classList.toggle('hidden', timerMode !== 'countdown');
  document.getElementById('timer-interval-fields').classList.toggle('hidden', timerMode !== 'interval');
  run.classList.remove('hidden');
  run.classList.toggle('minimal', minimal);
  run.classList.remove('phase-prepare', 'phase-work', 'phase-rest');
  const phase = timerState && timerState.phase;
  if (!idle && phase) {
    run.classList.add(phase === core.TIMER_PHASES.REST || phase === core.TIMER_PHASES.ROUND_REST
      ? 'phase-rest'
      : `phase-${phase}`);
  }

  if (timerMode === 'stopwatch') {
    displayEl.textContent = core.formatStopwatch(timerState ? core.timerElapsed(timerState, Date.now()) : 0);
    phaseEl.textContent = '';
  } else if (idle) {
    const config = currentTimerConfig();
    displayEl.textContent = core.formatClock((timerMode === 'countdown' ? config.duration : config.work) * 1000);
    phaseEl.textContent = '';
  } else {
    displayEl.textContent = core.formatClock(timerState.remaining);
    renderTimerPhase();
  }

  startBtn.textContent = status === core.TIMER_STATUS.RUNNING
    ? t('timer.pause')
    : status === core.TIMER_STATUS.PAUSED
      ? t('timer.resume')
      : t('timer.start');
  lapBtn.classList.toggle('hidden', !(timerMode === 'stopwatch' && (status === core.TIMER_STATUS.RUNNING || status === core.TIMER_STATUS.PAUSED)));
  renderTimerLaps();
}

function handleTimerStart() {
  if (sessionTimer && sessionTimer.status !== core.TIMER_STATUS.FINISHED) {
    switchTab('session');
    return;
  }
  const now = Date.now();
  if (!timerState || timerState.status === core.TIMER_STATUS.IDLE || timerState.status === core.TIMER_STATUS.FINISHED) {
    const config = currentTimerConfig();
    const errors = core.validateTimerConfig(config);
    if (errors.length > 0) {
      showToast(t(`errors.${errors[0]}`));
      return;
    }
    timerState = core.startTimer(core.createTimer(config), now);
    if (timerState.phase === core.TIMER_PHASES.WORK || timerState.phase === core.TIMER_PHASES.COUNTDOWN) playWhistle();
    startTimerTicker();
  } else if (timerState.status === core.TIMER_STATUS.RUNNING) {
    timerState = core.pauseTimer(timerState, now);
    stopTimerTicker();
  } else if (timerState.status === core.TIMER_STATUS.PAUSED) {
    timerState = core.resumeTimer(timerState, now);
    startTimerTicker();
  }
  renderTimer();
}

function handleTimerReset() {
  if (timerState && timerState.status !== core.TIMER_STATUS.IDLE) {
    timerState = core.resetTimer(timerState);
  }
  stopTimerTicker();
  renderTimer();
}

function handleTimerModeSwitch(button) {
  if (button.dataset.timerMode === timerMode) return;
  timerMode = button.dataset.timerMode;
  document.querySelectorAll('.timer-mode').forEach((b) => b.classList.toggle('active', b === button));
  if (timerState && timerState.status !== core.TIMER_STATUS.IDLE) stopTimerTicker();
  timerState = null;
  renderTimer();
}

let themeId = core.loadThemeId(localStorage, STORE_THEME);

const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

function selectedTheme(id) {
  return id === core.AUTO_THEME.id
    ? core.resolveAutoTheme(colorSchemeQuery.matches ? 'dark' : 'light')
    : core.resolveTheme(id);
}

function applyTheme(id) {
  themeId = id;
  const theme = selectedTheme(id);
  const root = document.documentElement;
  for (const [name, value] of Object.entries(theme.variables)) {
    root.style.setProperty(name, value);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.themeColor);
  document.querySelectorAll('.theme-option').forEach((option) => {
    option.setAttribute('aria-checked', String(option.dataset.theme === themeId));
  });
}

function buildThemeOptions() {
  const list = document.getElementById('theme-list');
  list.innerHTML = '';
  const options = [core.AUTO_THEME, ...Object.values(core.THEMES)];
  for (const theme of options) {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'theme-option';
    option.dataset.theme = theme.id;
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', String(theme.id === themeId));
    const label = document.createElement('span');
    label.className = 'theme-label';
    label.dataset.i18n = theme.labelKey;
    label.textContent = t(theme.labelKey);
    const swatches = document.createElement('span');
    swatches.className = 'theme-swatch';
    swatches.setAttribute('aria-hidden', 'true');
    const swatchThemes = theme.id === core.AUTO_THEME.id
      ? [core.resolveAutoTheme('light'), core.resolveAutoTheme('dark')]
      : [theme];
    for (const swatchTheme of swatchThemes) {
      for (const name of ['--bg', '--accent']) {
        const dot = document.createElement('span');
        dot.style.background = swatchTheme.variables[name];
        swatches.appendChild(dot);
      }
    }
    option.append(label, swatches);
    option.addEventListener('click', () => {
      if (theme.id !== themeId && core.saveThemeId(localStorage, STORE_THEME, theme.id)) {
        applyTheme(theme.id);
      }
      closeThemeSheet();
    });
    list.appendChild(option);
  }
}

colorSchemeQuery.addEventListener('change', () => {
  if (themeId === core.AUTO_THEME.id) applyTheme(core.AUTO_THEME.id);
});

function openThemeSheet() {
  document.getElementById('theme-overlay').classList.remove('hidden');
}

function closeThemeSheet() {
  document.getElementById('theme-overlay').classList.add('hidden');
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
  if (ev.target.dataset.feedback) {
    openFeedback(sessions.find(session => session.id === ev.target.dataset.feedback));
    return;
  }
  const deleteId = ev.target.dataset.delete;
  if (deleteId && confirm(t('sessions.confirmDelete'))) {
    feedbackDrafts.delete(deleteId);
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
    showToast(t('toast.duplicate'));
    return;
  }
  exercises = result.exercises;
  storage.save(STORE_EXERCISES, exercises);
  exerciseGroupState.set(category, false);
  renderExercises();
  closeExerciseSheet();
  showToast(t('toast.exerciseAdded'));
});

document.getElementById('ex-search').addEventListener('input', renderExercises);

document.getElementById('theme-button').addEventListener('click', openThemeSheet);
document.getElementById('close-theme-sheet').addEventListener('click', closeThemeSheet);
document.getElementById('theme-overlay').addEventListener('click', (ev) => {
  if (ev.target === ev.currentTarget) closeThemeSheet();
});


document.getElementById('generator-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  generateSession(readGeneratorParams());
});

document.getElementById('gen-back').addEventListener('click', resetGeneratorView);

document.getElementById('gen-retry').addEventListener('click', () => {
  if (generatedSession) generateSession(generatedSession.params);
});

document.getElementById('gen-save').addEventListener('click', saveGeneratedForLater);
document.getElementById('gen-go').addEventListener('click', startGeneratedSession);
document.getElementById('session-runner-control').addEventListener('click', controlSessionRunner);
document.getElementById('session-runner-abandon').addEventListener('click', abandonGeneratedSession);

document.getElementById('timer-start').addEventListener('click', handleTimerStart);
document.getElementById('timer-reset').addEventListener('click', handleTimerReset);
document.getElementById('timer-lap').addEventListener('click', () => {
  if (!timerState) return;
  timerState = core.addLap(timerState, Date.now());
  renderTimer();
});
document.querySelectorAll('.timer-mode').forEach((button) => {
  button.addEventListener('click', () => handleTimerModeSwitch(button));
});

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

const STEPPER_FIELDS = [
  ['g-count', core.GENERATOR_OPTIONS.exerciseCount, 8],
  ['g-work', core.GENERATOR_OPTIONS.workTime, 30],
  ['g-rest', core.GENERATOR_OPTIONS.restTime, 15],
  ['g-rounds', core.GENERATOR_OPTIONS.rounds, 4],
  ['g-round-rest', core.GENERATOR_OPTIONS.restBetweenRounds, 60],
];

function buildSteppers() {
  for (const [id, options, fallback] of STEPPER_FIELDS) {
    const root = document.getElementById(id);
    const current = root._getValue ? root._getValue() : fallback;
    buildStepper(id, options, current);
  }
  buildTimerSteppers();
}

function syncLangPicker() {
  document.getElementById('lang-button').dataset.lang = lang;
  document.querySelectorAll('.lang-option').forEach((option) => {
    option.setAttribute('aria-selected', String(option.dataset.lang === lang));
  });
}

function closeLangMenu() {
  document.getElementById('lang-menu').classList.add('hidden');
  document.getElementById('lang-button').setAttribute('aria-expanded', 'false');
}

function setLanguage(nextLang) {
  lang = nextLang;
  core.saveLanguage(localStorage, lang);
  applyTranslations();
  populateCategorySelect(document.getElementById('f-ex-category'));
  populateStyleSelect();
  buildEquipmentSelect();
  buildSteppers();
  if (sessionTimer) renderSessionRunner();
  else if (generatedSession) renderGeneratedSession();
  renderSessions();
  renderPreparedSessions();
  renderExercises();
  renderTimer();
  syncLangPicker();
  updateEquipmentSummary();
}

document.querySelectorAll('.lang-option').forEach((option) => {
  option.addEventListener('click', () => {
    closeLangMenu();
    if (option.dataset.lang !== lang) setLanguage(option.dataset.lang);
  });
});

document.getElementById('lang-button').addEventListener('click', () => {
  const menu = document.getElementById('lang-menu');
  const isHidden = menu.classList.toggle('hidden');
  document.getElementById('lang-button').setAttribute('aria-expanded', String(!isHidden));
});

document.addEventListener('click', (ev) => {
  if (!ev.target.closest('.lang-picker')) closeLangMenu();
});

applyTranslations();
populateCategorySelect(document.getElementById('f-ex-category'));
populateStyleSelect();
buildThemeOptions();
applyTheme(themeId);

document.addEventListener('click', (ev) => {
  const picker = document.getElementById('g-eq-picker');
  if (picker && picker.open && !picker.contains(ev.target)) picker.open = false;
  const presetButton = ev.target.closest('#g-equipment [data-preset]');
  if (presetButton) applyEquipmentPreset(presetButton.dataset.preset);
});

buildEquipmentSelect();
updateEquipmentSummary();

buildSteppers();
document.getElementById('g-style').value = 'full';
syncLangPicker();
renderTimer();

if (exercises.length === 0 && !storage.has(STORE_EXERCISES)) {
  exercises = core.createExerciseBank(core.DEFAULT_EXERCISES, uid);
  storage.save(STORE_EXERCISES, exercises);
}

renderSessions();

renderPreparedSessions();
