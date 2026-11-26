# AlgoTN — entraînement 3ème Informatique

Plateforme d'entraînement algorithmique **100 % front-end** (pas de serveur, pas de compte) pour la 3ème année Sciences de l'Informatique (Tunisie). Python + NumPy s'exécutent dans le navigateur (Pyodide, WebAssembly), hors ligne après le premier chargement.

## Démarrer

```
npm install
npm run setup      # copie Pyodide dans public/pyodide et télécharge la roue NumPy (une seule fois)
npm run dev        # http://localhost:5173
npm run build      # build de production + service worker (PWA)
npm run validate   # exécute TOUTES les solutions de référence contre leurs tests
```

## Architecture

| Dossier | Rôle |
|---|---|
| `src/engine/` | exécution Python : `pyWorker.ts` (Web Worker + Pyodide), `runner.ts` (timeout → le worker est tué et relancé), `pyBootstrap.ts` (espace de noms neuf par exécution, sortie bornée, `input()` simulé), `evaluate.ts` (comparaison, diagnostics sans révéler la solution) |
| `src/data/` | `curriculum.ts` (26 chapitres), `ex1..ex5.ts` + `daily.ts` (exercices, format compact `ex()`), `exams.ts`, `pseudocode.ts` |
| `src/lib/` | `store.ts` (localStorage, export/import JSON), `progress.ts`, `xp.ts`, `adaptive.ts` (recommandations locales par notion), `achievements.ts`, `daily.ts` (défi déterministe selon la date locale) |
| `src/pages/`, `src/components/` | interface (CodeMirror 6, espace de travail d'exercice, tableau de bord…) |

Ajouter un exercice = ajouter un objet `ex({...})` dans `src/data/ex*.ts`, puis `npm run validate`.

## Choix à connaître

- **Tests** : `[entrée, sortie attendue]`. Les 2 premiers sont des exemples visibles, les suivants sont « cachés » dans l'interface (mais lisibles dans le code : tout est local).
- **Exercices de fonctions** : un `harness` Python est ajouté après le code de l'élève pour appeler sa fonction.
- **Avec `from numpy import *`**, `max(a, b)` / `min(a, b)` lèvent une erreur (versions NumPy) : c'est le comportement réel, signalé dans le cours.
- **Pseudo-code** : éditeur libre enregistré séparément. Il n'est **pas** traduit ni exécuté.
- **Enregistrements** : représentés par une classe vide (`class Eleve: pass`). À confirmer avec l'enseignant.
- Chapitres 25 et 26 (optimisation, approximation) : marqués « complément ».
- Le nom de dossier contenant une apostrophe casse la génération Workbox par défaut : le service worker est donc écrit à la main (`src/sw.ts`, stratégie `injectManifest`).
