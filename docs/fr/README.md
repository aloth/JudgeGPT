# JudgeGPT - Évaluation des Nouvelles (Fausses)

JudgeGPT est une plateforme empirique de recherche consacrée à l'évaluation de la perception humaine des articles générés par IA par rapport au journalisme rédigé par des humains. Les participants évaluent des fragments d'actualités selon deux axes (origine : humain ou machine ; authenticité : authentique ou faux) et reçoivent un retour immédiat indiquant le modèle utilisé.

La plateforme en ligne **JudgeGPT 2.0** est accessible sur [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/). La documentation complète en anglais (incluant les DOI des jeux de données, les citations et les détails d'architecture) figure dans le [README en anglais](../../README.md).

## Aperçu du Projet

JudgeGPT 2.0 déploie l'interface web publique dans `web/` avec **Next.js 15** (React 19, TypeScript, Tailwind CSS v4), tout en conservant le schéma MongoDB partagé et le protocole scientifique d'évaluation. La plateforme propose des quiz quotidiens de 5 fragments (Daily Quiz), le suivi de séries (streaks), des liens de défi partageables et des cartes Open Graph `/api/og` générées côté serveur.

Ce projet complète le projet frère [RogueGPT](https://github.com/aloth/RogueGPT), dédié à la génération contrôlée et multilingue de fragments d'actualités à partir de plusieurs grands modèles de langage.

Pour la reproductibilité exacte des articles publiés en 2026, l'application Streamlit d'origine reste figée sur la branche [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit) (tag [`v1.3.3`](https://github.com/aloth/JudgeGPT/releases/tag/v1.3.3)).

## À propos du Nom : JudgeGPT

Le nom JudgeGPT reflète l'objectif principal du projet. Le terme "GPT" est employé par *pars pro toto* pour désigner l'ensemble des grands modèles de langage (LLM) de différents fournisseurs, et non uniquement les modèles d'OpenAI. Le mot "Judge" fait directement référence à la tâche confiée aux participants : juger l'origine et l'authenticité de chaque fragment.

### Composants Clés

- `web/` : L'application web actuelle JudgeGPT 2.0 (Next.js 15, React 19, TypeScript), comprenant le Daily Quiz, le mode défi, les cartes `/api/og` et `web/Dockerfile`.
- `data_analysis/` : Outils d'exportation et d'analyse des données de participants, de fragments et de réponses stockées dans MongoDB.
- Branche `v1-streamlit` (`v1.3.3`) : Version Streamlit figée (`app.py`, `requirements.txt`) permettant de reproduire les études publiées en 2026.

## Installation

### JudgeGPT 2.0 (Next.js 15, recommandé)

```bash
git clone https://github.com/aloth/JudgeGPT.git
cd JudgeGPT/web
npm ci
# Définir MONGODB_URI dans web/.env.local
npm run dev
```

Ou via Docker :

```bash
docker build -t judgegpt-web ./web
docker run -p 3000:3000 -e MONGODB_URI="mongodb+srv://..." judgegpt-web
```

### Version figée de l'étude 2026 (`v1-streamlit` / `v1.3.3`)

Les instructions d'installation de l'application Streamlit d'origine sont disponibles dans le [README en anglais](../../README.md) et sur la branche [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit).

## Utilisation

Sur [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/), les utilisateurs consultent une série de fragments d'actualités issus de MongoDB et :

1. lisent chaque fragment,
2. évaluent sur des échelles en 7 points l'origine (humain vs. machine), la véracité (vrai vs. faux) et leur familiarité avec le sujet,
3. soumettent leur réponse, découvrent immédiatement la vérité terrain (y compris le modèle) et contribuent au jeu de données ouvert.

### Support Linguistique et Paramètres d'URL

JudgeGPT détecte automatiquement la langue préférée du navigateur tout en permettant de la changer dans l'interface ou via des paramètres d'URL, par exemple [https://judgegpt.alexloth.com/?language=fr](https://judgegpt.alexloth.com/?language=fr) pour le français ou [https://judgegpt.alexloth.com/?language=de](https://judgegpt.alexloth.com/?language=de) pour l'allemand.

Langues prises en charge :
- Anglais (`en`)
- Allemand (`de`)
- Français (`fr`)
- Espagnol (`es`)

## Jeux de Données et Publications

Les données de perception humaine (539 participants, 2 546 évaluations) et le corpus de stimuli RogueGPT sont archivés sur Zenodo :

- JudgeGPT Human Perception Data : [doi:10.5281/zenodo.18703384](https://doi.org/10.5281/zenodo.18703384) (v1.2.1 : `10.5281/zenodo.23054089`)
- RogueGPT Stimulus Corpus : [doi:10.5281/zenodo.18703137](https://doi.org/10.5281/zenodo.18703137) (v1.2.1 : `10.5281/zenodo.23053786`)

Les références BibTeX complètes et les liens vers les publications (WWW '26 Companion, WebSci '26 Companion, INFORMATIK 2026) sont regroupés dans le [README en anglais](../../README.md#citation).

## Contribuer

Les contributions à JudgeGPT sont les bienvenues, qu'il s'agisse d'améliorations du code, de traductions ou d'outils d'analyse. Forkez le dépôt et soumettez une Pull Request.

## Licence

JudgeGPT est distribué sous licence GNU GPLv3. Consultez le fichier [`LICENSE`](../../LICENSE) pour plus de détails.

## Avertissement

JudgeGPT est un projet de recherche indépendant et n'est ni affilié ni approuvé par OpenAI. L'utilisation de "GPT" dans le nom du projet est purement descriptive et renvoie par *pars pro toto* aux modèles de langage génératifs pré-entraînés.
