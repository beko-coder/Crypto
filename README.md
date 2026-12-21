# CryptoFSA — Plateforme Interactive d’Apprentissage de la Cryptographie

Plateforme universitaire interactive construite exclusivement à partir du cours **Cryptographie** du **Pr. A. Farchane** (FSA — Beni Mellal, 2026–2027, 272 diapositives).

## Installation et lancement local

Prérequis : **Node.js 18+** et **npm 9+**.

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`.

## Tests unitaires et build de production

```bash
# Exécuter la suite Vitest (arithmétique modulaire, classiques, LFSR, DES, AES-128, RSA, ElGamal, DH, SHA-1, CBC-MAC)
npm test

# Compiler et vérifier les types TypeScript + bundle Vite
npm run build
npm run preview
```

## Architecture fonctionnelle

* **Tableau de bord (`HomeDashboard`)** : scène 3D WebGL (Three.js), progression réelle (`localStorage`), objectif quotidien configurable, graphique Recharts par chapitre et recommandations.
* **Cours complet (`CoursePage`)** : 10 chapitres fidèles aux 272 diapositives, 12 sections par chapitre, méthodologie pédagogique en 7 étapes, formules KaTeX et exemples résolus.
* **Laboratoire Crypto (`CryptoLabPage`)** : 15 outils exécutables pas à pas (César + force brute, Affine, Vigenère & Vernam, Playfair 5×5, Transposition simple/complexe, Fréquences & Friedman, LFSR & BBS, 5 Modes opératoires, DES 64 bits, AES-128, RSA, Diffie-Hellman & ElGamal, Signatures RSA/ElGamal, SHA-1 80 tours, CBC-MAC).
* **Explorateur Visuel (`VisualExplorerPage`)** : 6 animations pas à pas contrôlables (Lecture/Pause/Pas/Reset) + topologie 3D.
* **Mathématiques (`MathSectionPage`)** : 6 calculateurs interactifs (Euclide, Euclide étendu, φ(n) & Z_n*, générateurs de Z_p*, exponentiation rapide, corps fini GF(2⁸)).
* **Exercices guidés (`ExercisesPage`)** : 36 exercices en 6 catégories avec système d'indice progressif avant correction.
* **Centre d’Examen (`ExamCenterPage`)** : 38 questions (QCM, Vrai/Faux, Calcul, Algorithme, Théorie), minuteur, correction automatique et diagnostic des chapitres faibles.
* **Flashcards (`FlashcardsPage`)** : 44 cartes de révision espacée (Difficile / À réviser / Comprise).
* **Analytique (`ProgressAnalyticsPage`)** : suivi consolidé et export JSON.
