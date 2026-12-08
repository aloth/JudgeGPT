# JudgeGPT - (Fake) News Evaluation

JudgeGPT ist eine empirische Forschungsplattform zur Bewertung der Wahrnehmung KI-generierter Nachrichten im Vergleich zu menschlich verfasstem Journalismus. Teilnehmerinnen und Teilnehmer bewerten Nachrichtenfragmente auf zwei Achsen (Herkunft: Mensch vs. Maschine; Authentizität: echt vs. gefälscht) und erhalten unmittelbares Feedback zum verwendeten Modell.

Die aktuelle Live-Plattform **JudgeGPT 2.0** ist unter [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/) erreichbar. Die vollständige englische Dokumentation (inklusive Datensatz-DOIs, Zitationen und Architekturdetails) befindet sich in der [englischen README](../../README.md).

## Projektübersicht

JudgeGPT 2.0 setzt die öffentliche Webplattform in `web/` auf **Next.js 15** (React 19, TypeScript, Tailwind CSS v4) um und nutzt dasselbe MongoDB-Datenmodell sowie dasselbe wissenschaftliche Erhebungsinstrument wie die frühere Studie. Neue Funktionen umfassen tägliche 5-Fragen-Quizzes (Daily Quiz), Serienzähler (Streaks), teilbare Challenge-Links sowie serverseitig gerenderte `/api/og`-Vorschaukarten.

Das Projekt ergänzt das Schwesterprojekt [RogueGPT](https://github.com/aloth/RogueGPT), das kontrollierte, mehrsprachige Nachrichtenfragmente über mehrere Sprachmodelle hinweg für empirische Authentizitätsstudien erzeugt.

Für die exakte Reproduktion der 2026 veröffentlichten Studien bleibt der ursprüngliche Streamlit-Stand eingefroren auf dem Branch [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit) (Tag [`v1.3.3`](https://github.com/aloth/JudgeGPT/releases/tag/v1.3.3)).

## Über den Namen: JudgeGPT

Der Name JudgeGPT spiegelt das zentrale Ziel des Forschungsprojekts wider. Der Begriff "GPT" wird im Sinne von *pars pro toto* für moderne große Sprachmodelle (LLMs) verschiedener Anbieter verwendet, nicht ausschließlich für Modelle von OpenAI. "Judge" verweist auf die Aufgabe der Teilnehmenden, Nachrichtenfragmente hinsichtlich Herkunft und Authentizität einzuschätzen.

### Hauptkomponenten

- `web/`: Die aktuelle JudgeGPT-2.0-Webanwendung (Next.js 15, React 19, TypeScript) inklusive Daily Quiz, Challenge-Modus, `/api/og`-Share-Cards und `web/Dockerfile`.
- `data_analysis/`: Skripte zum Export und zur Auswertung der in MongoDB gespeicherten Teilnehmenden-, Fragment- und Antwortdaten.
- Branch `v1-streamlit` (`v1.3.3`): Die eingefrorene Streamlit-Studienversion (`app.py`, `requirements.txt`) für die Reproduzierbarkeit der 2026 publizierten Paper.

## Installation

### JudgeGPT 2.0 (Next.js 15, empfohlen)

```bash
git clone https://github.com/aloth/JudgeGPT.git
cd JudgeGPT/web
npm ci
# MONGODB_URI in web/.env.local setzen
npm run dev
```

Alternativ per Docker:

```bash
docker build -t judgegpt-web ./web
docker run -p 3000:3000 -e MONGODB_URI="mongodb+srv://..." judgegpt-web
```

### Eingefrorene 2026-Studienversion (`v1-streamlit` / `v1.3.3`)

Details zur lokalen Einrichtung der ursprünglichen Streamlit-Anwendung finden sich in der [englischen README](../../README.md) sowie auf dem Branch [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit).

## Nutzung

Auf [https://judgegpt.alexloth.com/](https://judgegpt.alexloth.com/) werden Nachrichtenfragmente aus der MongoDB-Datenbank ausgespielt. Teilnehmende:

1. lesen jedes Nachrichtenfragment,
2. bewerten Herkunft (Mensch vs. Maschine), Authentizität (echt vs. gefälscht) und Themenvertrautheit auf 7-stufigen Skalen,
3. senden ihre Einschätzung ab, erhalten direkt die Auflösung (einschließlich Modellname) und tragen zum offenen Forschungsdatensatz bei.

### Sprachunterstützung und URL-Parameter

JudgeGPT erkennt die bevorzugte Sprache automatisch, erlaubt aber jederzeit den manuellen Wechsel in der Oberfläche oder per URL-Parameter, etwa [https://judgegpt.alexloth.com/?language=de](https://judgegpt.alexloth.com/?language=de) für Deutsch oder [https://judgegpt.alexloth.com/?language=fr](https://judgegpt.alexloth.com/?language=fr) für Französisch.

Unterstützte Sprachen:
- Englisch (`en`)
- Deutsch (`de`)
- Französisch (`fr`)
- Spanisch (`es`)

## Datensätze und Publikationen

Die erhobenen Bewertungsdaten (539 Teilnehmende, 2.546 Bewertungen) sowie der zugrunde liegende RogueGPT-Stimuluskorpus sind über Zenodo archiviert:

- JudgeGPT Human Perception Data: [doi:10.5281/zenodo.18703384](https://doi.org/10.5281/zenodo.18703384) (v1.2.1: `10.5281/zenodo.23054089`)
- RogueGPT Stimulus Corpus: [doi:10.5281/zenodo.18703137](https://doi.org/10.5281/zenodo.18703137) (v1.2.1: `10.5281/zenodo.23053786`)

Vollständige BibTeX-Einträge und Links zu den Publikationen (WWW '26 Companion, WebSci '26 Companion, INFORMATIK 2026) stehen in der [englischen README](../../README.md#citation).

## Mitwirken

Beiträge zu JudgeGPT sind willkommen, ob als Code-Verbesserungen, Lokalisierungen oder Analyse-Skripte. Forken Sie dazu das Repository und reichen Sie einen Pull Request ein.

## Lizenz

JudgeGPT steht unter der GNU GPLv3 Lizenz. Weitere Details finden sich in der Datei [`LICENSE`](../../LICENSE).

## Haftungsausschluss

JudgeGPT ist ein unabhängiges Forschungsprojekt und steht in keiner Verbindung zu OpenAI. Die Bezeichnung "GPT" im Projektnamen wird rein beschreibend als *pars pro toto* für generative vortrainierte Sprachmodelle verwendet.
