const STORE_SESSIONS = 'sportlog.sessions';
const STORE_EXERCISES = 'sportlog.exercises';
const STORE_THEME = 'sportlog.theme';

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
let exercises = core.migrateExercises(storedExercises, core.DEFAULT_EXERCISES, uid);
if (JSON.stringify(exercises) !== JSON.stringify(storedExercises)) {
  storage.save(STORE_EXERCISES, exercises);
}
let exerciseGroupState = new Map();
let currentTab = 'session';
let generatedSession = null;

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
  };
}

function renderGeneratedSession() {
  const { params, exercises: picked } = generatedSession;
  document.getElementById('generator-form').classList.add('hidden');
  document.getElementById('generator-result').classList.remove('hidden');
  document.getElementById('gen-style-label').textContent = core.styleLabel(params.style, lang);
  document.getElementById('gen-recap').innerHTML = `
    <span class="stat"><b>${picked.length}</b> ${t('stats.exercises')}</span>
    <span class="stat"><b>${params.rounds}</b> ${t('stats.rounds')}</span>
    <span class="stat"><b>${core.estimateSessionDuration(params)}</b> ${t('stats.min')}</span>
    <span class="stat"><b>${params.workTime}</b> ${t('stats.perEx')}</span>
    <span class="stat">${t('stats.rest')} <b>${core.formatRest(params.restTime)}</b></span>
    <span class="stat">${t('stats.restRounds')} <b>${core.formatRest(params.restBetweenRounds)}</b></span>`;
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
    name.textContent = core.exerciseLabel(ex, lang);
    const category = document.createElement('span');
    category.className = 'ex-category';
    category.textContent = core.categoryLabel(ex.category, lang);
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
    showToast(t(`errors.${errors[0]}`) || t('toast.invalidForm'));
    return;
  }
  const picked = core.generateSessionExercises(exercises, params.exerciseCount, params.style);
  if (picked.length === 0) {
    showToast(t('toast.emptyBank'));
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
    showToast(t(`errors.${errors[0]}`) || t('toast.invalidSession'));
    return;
  }
  sessions = core.addSession(sessions, payload, uid());
  storage.save(STORE_SESSIONS, sessions);
  renderSessions();
  resetGeneratorView();
  switchTab('sessions');
  showToast(t('toast.sessionSaved'));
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
        <h3 class="card-title">${t('sessions.title', { number: s.number })}</h3>
        <span class="card-date">${core.formatDate(s.date, lang)}</span>
      </div>
      <div class="card-stats">
        <span class="stat"><b>${s.rounds}</b> ${t('stats.rounds')}</span>
        <span class="stat"><b>${s.duration}</b> ${t('stats.min')}</span>
        <span class="stat"><b>${s.workTime}</b> ${t('stats.perEx')}</span>
        <span class="stat">${t('stats.rest')} <b>${core.formatRest(s.restTime)}</b></span>
      </div>
      <div class="card-exercises">
        <ul class="card-exercise-list">${items}</ul>
      </div>
      <div class="card-actions">
        <button class="btn small danger" data-delete="${s.id}">${t('sessions.delete')}</button>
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
    label.textContent = theme.label;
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
  const deleteId = ev.target.dataset.delete;
  if (deleteId && confirm(t('sessions.confirmDelete'))) {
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
}

function setLanguage(nextLang) {
  lang = nextLang;
  core.saveLanguage(localStorage, lang);
  applyTranslations();
  populateCategorySelect(document.getElementById('f-ex-category'));
  populateStyleSelect();
  buildSteppers();
  if (generatedSession) renderGeneratedSession();
  renderSessions();
  renderExercises();
  document.getElementById('lang-select').value = lang;
}

document.getElementById('lang-select').addEventListener('change', (ev) => setLanguage(ev.target.value));

applyTranslations();
populateCategorySelect(document.getElementById('f-ex-category'));
populateStyleSelect();
buildThemeOptions();
applyTheme(themeId);

buildSteppers();
document.getElementById('g-style').value = 'full';
document.getElementById('lang-select').value = lang;

if (exercises.length === 0 && !storage.has(STORE_EXERCISES)) {
  exercises = core.createExerciseBank(core.DEFAULT_EXERCISES, uid);
  storage.save(STORE_EXERCISES, exercises);
}

renderSessions();
