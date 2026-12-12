# SportLog

A small mobile app (PWA) to log your **circuit training** workouts: date, session number, exercises picked from an exercise bank, duration, number of rounds, work time and rest time.

All data stays on your phone (browser local storage). No account, no server.

## Features

- **HIIT presets**: expand HIIT #1–12 in saved workouts. Adjust rounds, effort, exercise rest and round rest before opening a circuit (defaults 3 × 25 s, 10 s rest, 60 s between rounds). Save a personal copy to retain changes. #3 links to a 12-minute YouTube Tabata and requires a connection. The built-in library is independent of local saves and history numbers.

- **Séance**: a simple, clean generator screen. Set the number of exercises (2–30), exercise duration (10–45 s), rest between exercises (0–30 s), number of rounds (1–10) and rest between rounds (0–120 s), pick a style (haut du corps, bas du corps, core training, full body) and press « Crée ma séance ». The workout is drawn from the exercise bank's matching categories and ordered like a coach would: cardio first to warm up, then the big compound lifts (legs, full body), then the upper body (shoulders before the arms), with the abs kept together on the floor at the end; no more than two consecutive exercises of the same muscle family. It is shown on a recap screen (parameters plus each exercise with its category), with icon buttons to go back to the settings or redraw, and a start button for the guided workout.
- **Exercises**: a categorized bank of 115+ pre-filled exercises (14 categories) you can rename, recategorize, delete or extend. Exercises are grouped by category, sorted A to Z, with quick search (ignores case and accents) and collapsible category sections, both in the Exercises tab and in the session form's exercise picker. On the Exercises tab the **+** button opens a bottom sheet to add an exercise (name + category). A legacy uncategorized bank is upgraded on load (defaults merged in, extras kept under « Non classé »), and a « Restaurer les exercices par défaut » button re-adds any missing default at any time.
- **Historique**: completed guided workouts are logged before optional feedback. Rate difficulty, fatigue and satisfaction, record pain areas and intensity, or leave a comment (up to 1,000 characters). Skip and return later, edit from history, or save an empty form to remove feedback. Unsaved answers survive tab and language changes until reload.
- **Minuteur**: a dedicated Timer tab with three modes. **Countdown**: a custom duration (5–600 s, beyond the session form's fixed ranges) with an optional delayed start (0–30 s) to get into position first. **Stopwatch**: continuous elapsed time with lap recording (split and total per lap). **Intervals**: work/rest/rounds sequences (work 5–300 s, rest 0–120 s, 1–20 rounds) that chain phases automatically and end exactly after the last work phase. Every phase completion fires a sound, a vibration and a visual flash, all generated on-device so alerts work offline. Timers are timestamp-driven, so they stay within ±1 s over a 60 s run.
- **Language**: French (default) or English, chosen with the language picker next to the theme button in the header and persisted like the other settings. Every displayed string is translated — tab labels, forms, messages, the 14 categories, the session styles, the timer labels and the 115+ pre-filled exercises (custom exercises are shown as typed). A missing English string falls back to French, so adding a third language is just a new dictionary in `core.js`.

## Install on your phone

1. Publish the site over HTTPS — the easiest way is to enable **GitHub Pages** on the `main` branch (Settings → Pages → Deploy from branch).
2. Open the URL on your phone (e.g. `https://sregnie.github.io/SportLog/`).
3. On **Android/Chrome**: menu ⋮ → « Install app » (or « Add to home screen »).
4. On **iPhone/Safari**: Share button → « Add to Home Screen ».

Once installed, the app works offline, and there is no browser reload button anymore: to refresh the display (and pick up a new published version), pull down at the top of any screen until the spinner appears, then release.

## Local development

No build, no runtime dependencies: the site is static. A local server is enough (the service worker requires http(s)):

```bash
python3 -m http.server 8080
```

then open http://localhost:8080.

## Tests

The project follows BDD/TDD: every behavior is specified first as a failing test (`describe`/`it` specs written like user stories), then implemented until the suite is green. New features must start with their specs.

The business logic lives in `core.js` (pure functions, no DOM and no direct `localStorage` access) so it can be tested with Node's built-in runner — no test dependency needed:

```bash
npm test
```

## Previews

Every branch other than `main` is deployed by the `Preview` workflow to `gh-pages` under `preview/<branch>/`, so each pull request can be tried on a phone before merging:

- Production: `https://sregnie.github.io/SportLog/` (updated from `main`)
- Preview: `https://sregnie.github.io/SportLog/preview/<branch>/`

GitHub Pages must use the `gh-pages` branch as source (Settings → Pages → Deploy from a branch → `gh-pages` / `/ (root)`). Previews are removed automatically when their branch is deleted.

## Structure

- `core.js` — tested business logic (validation, session and exercise operations, timer state machine, formatting, storage)
- `index.html` — UI (four tabs and bottom sheets)
- `styles.css` — mobile-first dark theme
- `app.js` — DOM wiring, delegates all logic to `core.js`
- `sw.js` — service worker (offline cache)
- `manifest.webmanifest`, `icons/` — PWA installation
- `test/core.test.js` — BDD specs for `core.js`

Note: the interface ships in French and English; code identifiers are in English. UI strings live in the `TRANSLATIONS` dictionaries in `core.js`, keyed by translation key and applied through `data-i18n` attributes in `index.html`.
