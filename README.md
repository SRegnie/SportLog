# SportLog

Petite application mobile (PWA) pour journaliser vos séances de **circuit training** : date, numéro de séance, exercices choisis dans une banque, durée, nombre de tours, temps d'exercice et temps de repos.

Toutes les données restent sur votre téléphone (stockage local du navigateur). Aucun compte, aucun serveur.

## Fonctions

- **Séances** : historique des séances enregistrées, modification et suppression.
- **+ Séance** : formulaire avec date (aujourd'hui par défaut), numéro de séance (incrémenté automatiquement), nombre de tours, durée, temps d'exercice et temps de repos, et sélection des exercices.
- **Exercices** : banque de 20 exercices pré-remplis, que vous pouvez renommer, supprimer ou compléter.

## Installation sur téléphone

1. Publiez le site en HTTPS — le plus simple est d'activer **GitHub Pages** sur la branche `main` (Settings → Pages → Deploy from branch).
2. Ouvrez l'URL sur votre téléphone (par ex. `https://sregnie.github.io/SportLog/`).
3. Sur **Android/Chrome** : menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
4. Sur **iPhone/Safari** : bouton Partager → « Sur l'écran d'accueil ».

Une fois installée, l'application fonctionne hors ligne.

## Développement local

Aucun build, aucune dépendance : le site est statique. Un serveur local suffit (le service worker exige http(s)) :

```bash
python3 -m http.server 8080
```

puis ouvrez http://localhost:8080.

## Structure

- `index.html` — interface (3 onglets)
- `styles.css` — thème sombre mobile-first
- `app.js` — logique et stockage localStorage
- `sw.js` — service worker (cache hors ligne)
- `manifest.webmanifest`, `icons/` — installation PWA
