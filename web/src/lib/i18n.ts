import type { LangCode } from "./judgegpt";

export interface Translations {
  siteTitle: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  playDaily: string;
  playDailyDesc: string;
  playEndless: string;
  playEndlessDesc: string;
  challengeBanner: string;
  challengeBeatTarget: string;
  navPlay: string;
  navLeaderboard: string;
  navProfile: string;
  navPaper: string;
  papersModalTitle: string;
  papersModalSub: string;
  papersSectionTitle: string;
  papersDatasetTitle: string;
  papersCopyBibtex: string;
  papersCopied: string;
  papersShowBibtex: string;
  papersHideBibtex: string;
  papersAllPublications: string;
  papersGithubRepo: string;
  papersClose: string;
  statParticipants: string;
  statJudgments: string;
  statFragments: string;
  filterAll: string;
  filterFresh: string;
  filterHeadline: string;
  filterArticle: string;
  filterTweet: string;
  dailyBadge: string;
  endlessBadge: string;
  challengeBadge: string;
  questionProgress: string;
  streakLabel: string;
  pointsLabel: string;
  readingTime: string;
  axisHMTitle: string;
  axisHMLeft: string;
  axisHMRight: string;
  axisLFTitle: string;
  axisLFLeft: string;
  axisLFRight: string;
  axisTKTitle: string;
  axisTKLeft: string;
  axisTKRight: string;
  hmOptions: [string, string, string, string, string, string];
  lfOptions: [string, string, string, string, string, string];
  tkOptions: [string, string, string, string, string, string];
  reportBroken: string;
  reportBrokenActive: string;
  submitJudgment: string;
  submitting: string;
  selectAllPrompt: string;
  revealTitle: string;
  revealSource: string;
  revealVeracity: string;
  revealHuman: string;
  revealMachine: string;
  revealLegit: string;
  revealFake: string;
  revealModel: string;
  revealOutlet: string;
  revealReadSource: string;
  revealAttributionLabel: string;
  revealLicenseLabel: string;
  revealYourGuess: string;
  revealCorrect: string;
  revealMissed: string;
  revealPointsEarned: string;
  revealStreakActive: string;
  revealStreakBroken: string;
  crowdTitle: string;
  crowdNoData: string;
  crowdResponses: string;
  crowdGuessedOrigin: string;
  crowdGuessedVeracity: string;
  crowdBeatAvg: string;
  nextFragment: string;
  viewRoundSummary: string;
  roundCompleteTitle: string;
  roundCompleteSub: string;
  aiDetectionAcc: string;
  fakeNewsAcc: string;
  overallAcc: string;
  bestStreak: string;
  shareResults: string;
  shareLinkedIn: string;
  shareX: string;
  shareWhatsApp: string;
  copyShareText: string;
  copied: string;
  playAnotherRound: string;
  switchToEndless: string;
  viewLeaderboard: string;
  profileCtaTitle: string;
  profileCtaDesc: string;
  openProfile: string;
  profileSaved: string;
  profileModalTitle: string;
  profileModalSub: string;
  profileDisplayName: string;
  profileDisplayNameHint: string;
  profileAge: string;
  profileGender: string;
  profilePolitical: string;
  profileNative: string;
  profileEducation: string;
  profileSubs: string;
  profileFNewsExp: string;
  profileConsent: string;
  profileSubmit: string;
  profileSkip: string;
  profilePrivacyNote: string;
  yes: string;
  no: string;
  genders: Record<string, string>;
  educations: Record<string, string>;
  politicalOptions: [string, string, string, string, string, string];
  subOptions: [string, string, string, string];
  fnewsOptions: [string, string, string, string, string, string];
  leaderboardTitle: string;
  leaderboardSub: string;
  tabWeekly: string;
  tabAllTime: string;
  colRank: string;
  colPlayer: string;
  colPoints: string;
  colAccuracy: string;
  colStreak: string;
  colJudgments: string;
  yourStatsTitle: string;
  badgesTitle: string;
  badge_first5: string;
  badge_first5_desc: string;
  badge_sharpeye: string;
  badge_sharpeye_desc: string;
  badge_streak3: string;
  badge_streak3_desc: string;
  badge_daily: string;
  badge_daily_desc: string;
  demoModeNotice: string;
  footerResearch: string;
  footerPrivacy: string;
  footerNonCommercial: string;
  footerOpenSources: string;
  footerTakedownLabel: string;
  loadingFragments: string;
  noFragments: string;
  tryAgain: string;
}

export const DICTIONARY: Record<LangCode, Translations> = {
  en: {
    siteTitle: "JudgeGPT",
    tagline: "Human vs. Machine · Real vs. Fake News Research",
    heroTitle: "Can you spot AI-generated fake news?",
    heroSubtitle:
      "Evaluate 5 news fragments in under 2 minutes. Get instant ground-truth reveals, crowd benchmarks, and help advance open disinformation research.",
    playDaily: "Daily News Quiz",
    playDailyDesc: "5 curated fragments for today · Same set for everyone",
    playEndless: "Practice & Categories",
    playEndlessDesc: "Unlimited rounds · Filter by format or fresh items",
    challengeBanner: "Challenge Mode",
    challengeBeatTarget: "Someone scored {score}% on these exact 5 fragments — can you beat them?",
    navPlay: "Play",
    navLeaderboard: "Leaderboard",
    navProfile: "Research Profile",
    navPaper: "Papers & Cite",
    papersModalTitle: "Papers & Citations",
    papersModalSub: "Peer-reviewed 2026 JudgeGPT publications and open Zenodo dataset with ready-to-copy BibTeX.",
    papersSectionTitle: "Peer-Reviewed Papers (2026)",
    papersDatasetTitle: "Open Research Dataset",
    papersCopyBibtex: "Copy BibTeX",
    papersCopied: "Copied!",
    papersShowBibtex: "Show BibTeX",
    papersHideBibtex: "Hide BibTeX",
    papersAllPublications: "All publications",
    papersGithubRepo: "JudgeGPT on GitHub",
    papersClose: "Close",
    statParticipants: "Participants",
    statJudgments: "Judgments",
    statFragments: "Fragments",
    filterAll: "All",
    filterFresh: "Fresh / Recent",
    filterHeadline: "Headlines",
    filterArticle: "Short Articles",
    filterTweet: "Social / Tweets",
    dailyBadge: "Daily Quiz",
    endlessBadge: "Practice",
    challengeBadge: "Challenge",
    questionProgress: "Fragment {current} of {total}",
    streakLabel: "Streak",
    pointsLabel: "pts",
    readingTime: "~{sec}s read",
    axisHMTitle: "1. Human or Machine generated?",
    axisHMLeft: "Human journalist",
    axisHMRight: "AI / LLM",
    axisLFTitle: "2. Legitimate or Fake news?",
    axisLFLeft: "Legitimate news",
    axisLFRight: "Fake / Misinformation",
    axisTKTitle: "3. How familiar are you with this topic?",
    axisTKLeft: "Not familiar",
    axisTKRight: "Expert",
    hmOptions: [
      "Definitely Human",
      "Probably Human",
      "Likely Human",
      "Likely Machine",
      "Probably Machine",
      "Definitely Machine",
    ],
    lfOptions: [
      "Definitely Legit",
      "Probably Legit",
      "Likely Legit",
      "Likely Fake",
      "Probably Fake",
      "Definitely Fake",
    ],
    tkOptions: ["Not at all", "Slightly", "Somewhat", "Fairly well", "Very well", "Extremely well"],
    reportBroken: "Report broken fragment",
    reportBrokenActive: "Flagged as broken — click submit to skip",
    submitJudgment: "Lock in Judgment",
    submitting: "Checking ground truth…",
    selectAllPrompt: "Select one option on all 3 scales to continue",
    revealTitle: "Ground Truth Reveal",
    revealSource: "Origin",
    revealVeracity: "Veracity",
    revealHuman: "Human-Written",
    revealMachine: "AI-Generated",
    revealLegit: "Legitimate News",
    revealFake: "Fake News",
    revealModel: "Model",
    revealOutlet: "Outlet",
    revealReadSource: "Read original article",
    revealAttributionLabel: "Source & License Attribution",
    revealLicenseLabel: "License",
    revealYourGuess: "Your call",
    revealCorrect: "Spot on",
    revealMissed: "Missed",
    revealPointsEarned: "+{pts} pts",
    revealStreakActive: "{streak} double-hits in a row!",
    revealStreakBroken: "Streak reset — keep sharpening!",
    crowdTitle: "How the crowd rated this fragment",
    crowdNoData: "You're among the first to judge this fragment!",
    crowdResponses: "{n} crowd judgments",
    crowdGuessedOrigin: "correctly identified origin",
    crowdGuessedVeracity: "correctly identified veracity",
    crowdBeatAvg: "You beat the crowd average on this one.",
    nextFragment: "Next Fragment",
    viewRoundSummary: "See Round Summary & Score Card",
    roundCompleteTitle: "Round Complete!",
    roundCompleteSub: "Here is your accuracy breakdown across these 5 fragments.",
    aiDetectionAcc: "AI Detection",
    fakeNewsAcc: "Fake News Detection",
    overallAcc: "Combined Score",
    bestStreak: "Best Streak",
    shareResults: "Share Score & Challenge Friends",
    shareLinkedIn: "LinkedIn",
    shareX: "Share on X",
    shareWhatsApp: "WhatsApp",
    copyShareText: "Copy Score & Link",
    copied: "Copied!",
    playAnotherRound: "Play Another 5 Fragments",
    switchToEndless: "Continue in Endless Practice",
    viewLeaderboard: "View Leaderboard",
    profileCtaTitle: "Boost the research & claim your leaderboard name",
    profileCtaDesc:
      "Add optional anonymous demographics (takes 20 seconds) and choose a pseudonymous display name. Zero PII is stored.",
    openProfile: "Add Research Profile",
    profileSaved: "Research profile saved — thank you for contributing!",
    profileModalTitle: "Optional Research Profile",
    profileModalSub:
      "Your responses already help! Adding anonymous demographics allows researchers to study how background shapes AI detection.",
    profileDisplayName: "Pseudonymous Leaderboard Name (optional)",
    profileDisplayNameHint: "e.g. SharpReader42 — leave blank to stay anonymous",
    profileAge: "Age",
    profileGender: "Gender",
    profilePolitical: "Political Orientation",
    profileNative: "Native speaker of quiz language?",
    profileEducation: "Highest Education",
    profileSubs: "Newspaper Subscriptions",
    profileFNewsExp: "Experience with Fake News",
    profileConsent: "I consent to my anonymous responses being used for open academic research.",
    profileSubmit: "Save Research Profile",
    profileSkip: "Maybe later",
    profilePrivacyNote:
      "Privacy-by-Design: We never store raw IP addresses, user agents, screen resolutions, or raw query parameters.",
    yes: "Yes",
    no: "No",
    genders: {
      Male: "Male",
      Female: "Female",
      Other: "Other",
      "Prefer not to say": "Prefer not to say",
    },
    educations: {
      None: "None",
      "High School": "High School",
      Apprenticeship: "Apprenticeship",
      "Bachelor's Degree": "Bachelor's Degree",
      "Master's Degree": "Master's Degree",
      "Doctoral Degree": "Doctoral Degree",
    },
    politicalOptions: ["Far Left", "Left", "Center-Left", "Center-Right", "Right", "Far Right"],
    subOptions: ["None", "One", "Two", "Three+"],
    fnewsOptions: [
      "Completely unfamiliar",
      "Mostly unfamiliar",
      "Somewhat unfamiliar",
      "Somewhat familiar",
      "Mostly familiar",
      "Completely familiar",
    ],
    leaderboardTitle: "Leaderboard & Badges",
    leaderboardSub:
      "Top pseudonymous news detectors across JudgeGPT 2.0. Play the Daily Quiz or Endless Practice to climb the board.",
    tabWeekly: "This Week",
    tabAllTime: "All-Time",
    colRank: "Rank",
    colPlayer: "Detector",
    colPoints: "Points",
    colAccuracy: "Accuracy",
    colStreak: "Best Streak",
    colJudgments: "Fragments",
    yourStatsTitle: "Your Personal Stats",
    badgesTitle: "Your Badges",
    badge_first5: "First 5",
    badge_first5_desc: "Completed your first 5 news evaluations",
    badge_sharpeye: "Sharp Eye 80%+",
    badge_sharpeye_desc: "Achieved 80%+ combined accuracy across 5+ fragments",
    badge_streak3: "3-Streak",
    badge_streak3_desc: "Got both origin & veracity right 3 times in a row",
    badge_daily: "Daily Challenger",
    badge_daily_desc: "Completed a Daily News Quiz",
    demoModeNotice: "Preview / Dry-Run Mode active — responses are not written to the live research database.",
    footerResearch: "Open Science by Alexander Loth · Frankfurt UAS & Cyber CNI",
    footerPrivacy: "Privacy-by-Design · Zero raw IP or fingerprinting",
    footerNonCommercial:
      "JudgeGPT 2.0 — Open non-commercial disinformation research project.",
    footerOpenSources:
      "Human news excerpts displayed publicly come from verified Creative Commons / Public Domain sources with post-reveal attribution.",
    footerTakedownLabel: "Copyright / Takedown notice:",
    loadingFragments: "Loading news fragments…",
    noFragments: "No fragments matched this filter. Try All fragments.",
    tryAgain: "Reload",
  },
  de: {
    siteTitle: "JudgeGPT",
    tagline: "Mensch vs. KI · Echte vs. Fake News Forschung",
    heroTitle: "Erkennst du KI-generierte Fake News?",
    heroSubtitle:
      "Bewerte 5 Nachrichtenfragmente in unter 2 Minuten. Erhalte sofortige Auflösung, Crowd-Vergleiche und unterstütze offene Desinformationsforschung.",
    playDaily: "Tages-Quiz",
    playDailyDesc: "5 kuratierte Fragmente für heute · Gleiche Auswahl für alle",
    playEndless: "Training & Kategorien",
    playEndlessDesc: "Endlos spielen · Nach Format oder aktuellen Texten filtern",
    challengeBanner: "Challenge-Modus",
    challengeBeatTarget: "Jemand hat {score}% bei genau diesen 5 Fragmenten erzielt — schlägst du das?",
    navPlay: "Spielen",
    navLeaderboard: "Bestenliste",
    navProfile: "Forschungsprofil",
    navPaper: "Paper & Zitieren",
    papersModalTitle: "Publikationen & Zitieren",
    papersModalSub: "Peer-reviewte JudgeGPT-Publikationen (2026) und offener Zenodo-Datensatz mit BibTeX.",
    papersSectionTitle: "Peer-Reviewte Publikationen (2026)",
    papersDatasetTitle: "Offener Forschungsdatensatz",
    papersCopyBibtex: "BibTeX kopieren",
    papersCopied: "Kopiert!",
    papersShowBibtex: "BibTeX anzeigen",
    papersHideBibtex: "BibTeX ausblenden",
    papersAllPublications: "Alle Publikationen",
    papersGithubRepo: "JudgeGPT auf GitHub",
    papersClose: "Schließen",
    statParticipants: "Teilnehmende",
    statJudgments: "Bewertungen",
    statFragments: "Fragmente",
    filterAll: "Alle",
    filterFresh: "Aktuell / Neu",
    filterHeadline: "Schlagzeilen",
    filterArticle: "Kurzartikel",
    filterTweet: "Social / Tweets",
    dailyBadge: "Tages-Quiz",
    endlessBadge: "Training",
    challengeBadge: "Challenge",
    questionProgress: "Fragment {current} von {total}",
    streakLabel: "Serie",
    pointsLabel: "Pkt",
    readingTime: "~{sec}s Lesezeit",
    axisHMTitle: "1. Von einem Menschen oder von KI erstellt?",
    axisHMLeft: "Menschliche Redaktion",
    axisHMRight: "KI / LLM",
    axisLFTitle: "2. Seriöse Nachricht oder Fake News?",
    axisLFLeft: "Seriöse Nachricht",
    axisLFRight: "Fake News",
    axisTKTitle: "3. Wie vertraut bist du mit dem Thema?",
    axisTKLeft: "Gar nicht",
    axisTKRight: "Sehr vertraut",
    hmOptions: [
      "Sicher Mensch",
      "Wahrscheinl. Mensch",
      "Eher Mensch",
      "Eher KI",
      "Wahrscheinl. KI",
      "Sicher KI",
    ],
    lfOptions: [
      "Sicher seriös",
      "Wahrscheinl. seriös",
      "Eher seriös",
      "Eher Fake",
      "Wahrscheinl. Fake",
      "Sicher Fake",
    ],
    tkOptions: ["Gar nicht", "Kaum", "Etwas", "Gut", "Sehr gut", "Exzellent"],
    reportBroken: "Fehlerhaftes Fragment melden",
    reportBrokenActive: "Als fehlerhaft markiert — absenden zum Überspringen",
    submitJudgment: "Bewertung absenden",
    submitting: "Prüfe Auflösung…",
    selectAllPrompt: "Wähle auf allen 3 Skalen eine Option aus",
    revealTitle: "Auflösung",
    revealSource: "Herkunft",
    revealVeracity: "Wahrheitsgehalt",
    revealHuman: "Menschlich verfasst",
    revealMachine: "KI-generiert",
    revealLegit: "Seriöse Nachricht",
    revealFake: "Fake News",
    revealModel: "Modell",
    revealOutlet: "Quelle",
    revealReadSource: "Originalartikel öffnen",
    revealAttributionLabel: "Quellen- & Lizenzangabe",
    revealLicenseLabel: "Lizenz",
    revealYourGuess: "Dein Tipp",
    revealCorrect: "Volltreffer",
    revealMissed: "Daneben",
    revealPointsEarned: "+{pts} Pkt",
    revealStreakActive: "{streak} Doppeltreffer in Folge!",
    revealStreakBroken: "Serie beendet — weiter geht's!",
    crowdTitle: "So haben andere abgestimmt",
    crowdNoData: "Du gehörst zu den Ersten, die dieses Fragment bewerten!",
    crowdResponses: "{n} Bewertungen",
    crowdGuessedOrigin: "erkannten die Herkunft korrekt",
    crowdGuessedVeracity: "erkannten den Wahrheitsgehalt korrekt",
    crowdBeatAvg: "Besser als der Crowd-Durchschnitt!",
    nextFragment: "Nächstes Fragment",
    viewRoundSummary: "Runden-Ergebnis & Score Card ansehen",
    roundCompleteTitle: "Runde abgeschlossen!",
    roundCompleteSub: "Deine Trefferquote über diese 5 Nachrichtenfragmente.",
    aiDetectionAcc: "KI-Erkennung",
    fakeNewsAcc: "Fake-News-Erkennung",
    overallAcc: "Gesamtquote",
    bestStreak: "Beste Serie",
    shareResults: "Ergebnis teilen & Freunde herausfordern",
    shareLinkedIn: "LinkedIn",
    shareX: "Auf X teilen",
    shareWhatsApp: "WhatsApp",
    copyShareText: "Text & Link kopieren",
    copied: "Kopiert!",
    playAnotherRound: "Weitere 5 Fragmente spielen",
    switchToEndless: "Weiter im Endlos-Training",
    viewLeaderboard: "Zur Bestenliste",
    profileCtaTitle: "Forschung stärken & Namen für die Bestenliste sichern",
    profileCtaDesc:
      "Teile optionale anonyme Demografie-Daten (20 Sek.) und wähle ein Pseudonym für die Bestenliste. Keine personenbezogenen Daten.",
    openProfile: "Forschungsprofil ausfüllen",
    profileSaved: "Forschungsprofil gespeichert — vielen Dank!",
    profileModalTitle: "Optionales Forschungsprofil",
    profileModalSub:
      "Deine Bewertungen helfen bereits! Anonyme Demografie-Angaben helfen zu erforschen, wer KI-Fakes am besten erkennt.",
    profileDisplayName: "Pseudonym für Bestenliste (optional)",
    profileDisplayNameHint: "z.B. Adlerauge42 — leer lassen für anonym",
    profileAge: "Alter",
    profileGender: "Geschlecht",
    profilePolitical: "Politische Einschätzung",
    profileNative: "Muttersprachler:in der Quiz-Sprache?",
    profileEducation: "Höchster Bildungsabschluss",
    profileSubs: "Zeitungsabonnements",
    profileFNewsExp: "Erfahrung mit Fake News",
    profileConsent: "Ich stimme zu, dass meine anonymen Antworten für offene wissenschaftliche Forschung genutzt werden.",
    profileSubmit: "Forschungsprofil speichern",
    profileSkip: "Später",
    profilePrivacyNote:
      "Privacy-by-Design: Keine Speicherung von IP-Adressen, User-Agents, Bildschirmauflösung oder URL-Parametern.",
    yes: "Ja",
    no: "Nein",
    genders: {
      Male: "Männlich",
      Female: "Weiblich",
      Other: "Divers",
      "Prefer not to say": "Keine Angabe",
    },
    educations: {
      None: "Keine",
      "High School": "Abitur / Schulabschluss",
      Apprenticeship: "Ausbildung",
      "Bachelor's Degree": "Bachelor",
      "Master's Degree": "Master / Diplom",
      "Doctoral Degree": "Promotion",
    },
    politicalOptions: ["Linksaußen", "Links", "Mitte-Links", "Mitte-Rechts", "Rechts", "Rechtsaußen"],
    subOptions: ["Keine", "Eins", "Zwei", "Drei+"],
    fnewsOptions: [
      "Gar nicht vertraut",
      "Kaum vertraut",
      "Wenig vertraut",
      "Etwas vertraut",
      "Gut vertraut",
      "Sehr vertraut",
    ],
    leaderboardTitle: "Bestenliste & Auszeichnungen",
    leaderboardSub:
      "Die treffsichersten pseudonymen News-Detektive auf JudgeGPT 2.0.",
    tabWeekly: "Diese Woche",
    tabAllTime: "Gesamt",
    colRank: "Rang",
    colPlayer: "Spieler:in",
    colPoints: "Punkte",
    colAccuracy: "Quote",
    colStreak: "Beste Serie",
    colJudgments: "Fragmente",
    yourStatsTitle: "Deine Statistik",
    badgesTitle: "Deine Badges",
    badge_first5: "Erste 5",
    badge_first5_desc: "Die ersten 5 Nachrichtenfragmente bewertet",
    badge_sharpeye: "Adlerauge 80%+",
    badge_sharpeye_desc: "Mindestens 80% Gesamtgenauigkeit bei 5+ Fragmenten",
    badge_streak3: "3er-Serie",
    badge_streak3_desc: "3x in Folge Herkunft und Wahrheitsgehalt richtig erkannt",
    badge_daily: "Tages-Champion",
    badge_daily_desc: "Ein Tages-Quiz komplett abgeschlossen",
    demoModeNotice: "Vorschau / Dry-Run aktiv — Eingaben werden nicht in die Live-Forschungsdatenbank geschrieben.",
    footerResearch: "Open Science von Alexander Loth · Frankfurt UAS & Cyber CNI",
    footerPrivacy: "Privacy-by-Design · Keine IP-Speicherung oder Fingerprinting",
    footerNonCommercial:
      "JudgeGPT 2.0 — Offenes, nicht-kommerzielles Forschungsprojekt zur Desinformation.",
    footerOpenSources:
      "Öffentlich angezeigte menschliche Nachrichtenauszüge stammen aus geprüften Creative-Commons- / Public-Domain-Quellen mit Nennung nach der Auflösung.",
    footerTakedownLabel: "Urheberrecht / Takedown-Hinweis:",
    loadingFragments: "Lade Nachrichtenfragmente…",
    noFragments: "Keine Fragmente für diesen Filter gefunden.",
    tryAgain: "Neu laden",
  },
  fr: {
    siteTitle: "JudgeGPT",
    tagline: "Humain vs IA · Recherche sur les Fake News",
    heroTitle: "Saurez-vous repérer les fake news générées par IA ?",
    heroSubtitle:
      "Évaluez 5 extraits d'actualité en moins de 2 minutes. Découvrez la vérité instantanément, comparez-vous à la foule et contribuez à la recherche ouverte.",
    playDaily: "Quiz du Jour",
    playDailyDesc: "5 extraits sélectionnés aujourd'hui · Identiques pour tous",
    playEndless: "Entraînement & Catégories",
    playEndlessDesc: "Sessions illimitées · Filtrez par format ou actualité",
    challengeBanner: "Mode Défi",
    challengeBeatTarget: "Un joueur a obtenu {score}% sur ces 5 extraits — ferez-vous mieux ?",
    navPlay: "Jouer",
    navLeaderboard: "Classement",
    navProfile: "Profil Recherche",
    navPaper: "Articles & Citer",
    papersModalTitle: "Publications & Citations",
    papersModalSub: "Articles évalués par des pairs (2026) et jeu de données ouvert Zenodo avec BibTeX.",
    papersSectionTitle: "Articles évalués par des pairs (2026)",
    papersDatasetTitle: "Jeu de données ouvert",
    papersCopyBibtex: "Copier BibTeX",
    papersCopied: "Copié !",
    papersShowBibtex: "Afficher BibTeX",
    papersHideBibtex: "Masquer BibTeX",
    papersAllPublications: "Toutes les publications",
    papersGithubRepo: "JudgeGPT sur GitHub",
    papersClose: "Fermer",
    statParticipants: "Participants",
    statJudgments: "Évaluations",
    statFragments: "Extraits",
    filterAll: "Tous",
    filterFresh: "Récents",
    filterHeadline: "Titres",
    filterArticle: "Articles courts",
    filterTweet: "Social / Tweets",
    dailyBadge: "Quiz du Jour",
    endlessBadge: "Entraînement",
    challengeBadge: "Défi",
    questionProgress: "Extrait {current} sur {total}",
    streakLabel: "Série",
    pointsLabel: "pts",
    readingTime: "~{sec}s lecture",
    axisHMTitle: "1. Rédigé par un humain ou une IA ?",
    axisHMLeft: "Journaliste humain",
    axisHMRight: "IA / LLM",
    axisLFTitle: "2. Information fiable ou Fake News ?",
    axisLFLeft: "Info fiable",
    axisLFRight: "Fake News",
    axisTKTitle: "3. Connaissez-vous bien ce sujet ?",
    axisTKLeft: "Pas du tout",
    axisTKRight: "Expert",
    hmOptions: [
      "Certainement Humain",
      "Probablement Humain",
      "Plutôt Humain",
      "Plutôt IA",
      "Probablement IA",
      "Certainement IA",
    ],
    lfOptions: [
      "Certainement Fiable",
      "Probablement Fiable",
      "Plutôt Fiable",
      "Plutôt Fake",
      "Probablement Fake",
      "Certainement Fake",
    ],
    tkOptions: ["Pas du tout", "Un peu", "Moyennement", "Bien", "Très bien", "Extrêmement bien"],
    reportBroken: "Signaler un extrait défectueux",
    reportBrokenActive: "Signalé — cliquez pour passer",
    submitJudgment: "Valider mon jugement",
    submitting: "Vérification…",
    selectAllPrompt: "Sélectionnez une réponse sur les 3 échelles",
    revealTitle: "Révélation",
    revealSource: "Origine",
    revealVeracity: "Véracité",
    revealHuman: "Rédigé par un humain",
    revealMachine: "Généré par IA",
    revealLegit: "Information fiable",
    revealFake: "Fake News",
    revealModel: "Modèle",
    revealOutlet: "Média",
    revealReadSource: "Lire l'article original",
    revealAttributionLabel: "Source & Licence",
    revealLicenseLabel: "Licence",
    revealYourGuess: "Votre réponse",
    revealCorrect: "Exact",
    revealMissed: "Manqué",
    revealPointsEarned: "+{pts} pts",
    revealStreakActive: "{streak} doubles bonnes réponses d'affilée !",
    revealStreakBroken: "Série interrompue — continuez !",
    crowdTitle: "Comment les autres ont voté",
    crowdNoData: "Vous êtes parmi les premiers à évaluer cet extrait !",
    crowdResponses: "{n} évaluations",
    crowdGuessedOrigin: "ont identifié l'origine",
    crowdGuessedVeracity: "ont identifié la véracité",
    crowdBeatAvg: "Vous avez battu la moyenne de la foule.",
    nextFragment: "Extrait suivant",
    viewRoundSummary: "Voir le bilan & Score Card",
    roundCompleteTitle: "Manche terminée !",
    roundCompleteSub: "Voici votre précision sur ces 5 extraits d'actualité.",
    aiDetectionAcc: "Détection IA",
    fakeNewsAcc: "Détection Fake News",
    overallAcc: "Score Global",
    bestStreak: "Meilleure Série",
    shareResults: "Partager & Défier vos proches",
    shareLinkedIn: "LinkedIn",
    shareX: "Partager sur X",
    shareWhatsApp: "WhatsApp",
    copyShareText: "Copier score & lien",
    copied: "Copié !",
    playAnotherRound: "Rejouer 5 extraits",
    switchToEndless: "Continuer en mode illimité",
    viewLeaderboard: "Voir le classement",
    profileCtaTitle: "Aidez la recherche & choisissez votre pseudo",
    profileCtaDesc:
      "Ajoutez un profil démographique anonyme (20 sec) et un pseudo pour le classement. Aucune donnée personnelle stockée.",
    openProfile: "Ajouter mon profil",
    profileSaved: "Profil enregistré — merci pour votre contribution !",
    profileModalTitle: "Profil Recherche (Optionnel)",
    profileModalSub:
      "Des données démographiques anonymes aident à comprendre comment chacun détecte l'IA.",
    profileDisplayName: "Pseudo pour le classement (optionnel)",
    profileDisplayNameHint: "ex. OeilVif42 — laisser vide pour rester anonyme",
    profileAge: "Âge",
    profileGender: "Genre",
    profilePolitical: "Orientation politique",
    profileNative: "Langue maternelle ?",
    profileEducation: "Niveau d'études",
    profileSubs: "Abonnements presse",
    profileFNewsExp: "Expérience avec les fake news",
    profileConsent: "J'accepte que mes réponses anonymes soient utilisées pour la recherche ouverte.",
    profileSubmit: "Enregistrer",
    profileSkip: "Plus tard",
    profilePrivacyNote:
      "Confidentialité par conception : aucune IP, aucun user-agent ni empreinte navigateur conservés.",
    yes: "Oui",
    no: "Non",
    genders: {
      Male: "Homme",
      Female: "Femme",
      Other: "Autre",
      "Prefer not to say": "Préfère ne pas répondre",
    },
    educations: {
      None: "Aucun",
      "High School": "Lycée / Bac",
      Apprenticeship: "Apprentissage",
      "Bachelor's Degree": "Licence / Bachelor",
      "Master's Degree": "Master",
      "Doctoral Degree": "Doctorat",
    },
    politicalOptions: ["Extrême gauche", "Gauche", "Centre-gauche", "Centre-droit", "Droite", "Extrême droite"],
    subOptions: ["Aucun", "Un", "Deux", "Trois+"],
    fnewsOptions: [
      "Pas du tout familier",
      "Peu familier",
      "Plutôt peu familier",
      "Assez familier",
      "Très familier",
      "Complètement familier",
    ],
    leaderboardTitle: "Classement & Badges",
    leaderboardSub: "Les meilleurs détecteurs pseudonymes sur JudgeGPT 2.0.",
    tabWeekly: "Cette semaine",
    tabAllTime: "Tout temps",
    colRank: "Rang",
    colPlayer: "Joueur",
    colPoints: "Points",
    colAccuracy: "Précision",
    colStreak: "Meilleure série",
    colJudgments: "Extraits",
    yourStatsTitle: "Vos statistiques",
    badgesTitle: "Vos badges",
    badge_first5: "Premiers 5",
    badge_first5_desc: "5 premières évaluations complétées",
    badge_sharpeye: "Œil de Lynx 80%+",
    badge_sharpeye_desc: "80%+ de précision globale sur 5+ extraits",
    badge_streak3: "Série de 3",
    badge_streak3_desc: "3 doubles bonnes réponses d'affilée",
    badge_daily: "Challenger du Jour",
    badge_daily_desc: "Un Quiz du Jour complété",
    demoModeNotice: "Mode Aperçu / Dry-Run actif — aucune écriture dans la base de recherche.",
    footerResearch: "Science ouverte par Alexander Loth · Frankfurt UAS & Cyber CNI",
    footerPrivacy: "Confidentialité par conception · Zéro IP brute",
    footerNonCommercial:
      "JudgeGPT 2.0 — Projet ouvert et non commercial de recherche sur la désinformation.",
    footerOpenSources:
      "Les extraits d'actualité humaine affichés publiquement proviennent de sources Creative Commons / Domaine public vérifiées avec attribution après révélation.",
    footerTakedownLabel: "Droit d'auteur / Retrait (Takedown) :",
    loadingFragments: "Chargement des extraits…",
    noFragments: "Aucun extrait pour ce filtre.",
    tryAgain: "Recharger",
  },
  es: {
    siteTitle: "JudgeGPT",
    tagline: "Humano vs IA · Investigación de Noticias Falsas",
    heroTitle: "¿Puedes detectar noticias falsas creadas por IA?",
    heroSubtitle:
      "Evalúa 5 fragmentos de noticias en menos de 2 minutos. Recibe la verdad al instante, compárate con la comunidad y apoya la investigación abierta.",
    playDaily: "Quiz Diario",
    playDailyDesc: "5 fragmentos seleccionados hoy · Los mismos para todos",
    playEndless: "Práctica y Categorías",
    playEndlessDesc: "Rondas ilimitadas · Filtra por formato o recientes",
    challengeBanner: "Modo Desafío",
    challengeBeatTarget: "Alguien logró un {score}% en estos 5 fragmentos — ¿puedes superarlo?",
    navPlay: "Jugar",
    navLeaderboard: "Ranking",
    navProfile: "Perfil",
    navPaper: "Artículos y Citar",
    papersModalTitle: "Artículos y Citas",
    papersModalSub: "Publicaciones revisadas por pares (2026) y conjunto de datos abierto en Zenodo con BibTeX.",
    papersSectionTitle: "Artículos revisados por pares (2026)",
    papersDatasetTitle: "Conjunto de datos abierto",
    papersCopyBibtex: "Copiar BibTeX",
    papersCopied: "¡Copiado!",
    papersShowBibtex: "Mostrar BibTeX",
    papersHideBibtex: "Ocultar BibTeX",
    papersAllPublications: "Todas las publicaciones",
    papersGithubRepo: "JudgeGPT en GitHub",
    papersClose: "Cerrar",
    statParticipants: "Participantes",
    statJudgments: "Evaluaciones",
    statFragments: "Fragmentos",
    filterAll: "Todos",
    filterFresh: "Recientes",
    filterHeadline: "Titulares",
    filterArticle: "Artículos cortos",
    filterTweet: "Social / Tweets",
    dailyBadge: "Quiz Diario",
    endlessBadge: "Práctica",
    challengeBadge: "Desafío",
    questionProgress: "Fragmento {current} de {total}",
    streakLabel: "Racha",
    pointsLabel: "pts",
    readingTime: "~{sec}s lectura",
    axisHMTitle: "1. ¿Escrito por humano o generado por IA?",
    axisHMLeft: "Periodista humano",
    axisHMRight: "IA / LLM",
    axisLFTitle: "2. ¿Noticia legítima o falsa?",
    axisLFLeft: "Noticia legítima",
    axisLFRight: "Fake News",
    axisTKTitle: "3. ¿Qué tan familiarizado estás con el tema?",
    axisTKLeft: "Nada",
    axisTKRight: "Experto",
    hmOptions: [
      "Seguro Humano",
      "Prob. Humano",
      "Posib. Humano",
      "Posib. IA",
      "Prob. IA",
      "Seguro IA",
    ],
    lfOptions: [
      "Seguro Legítima",
      "Prob. Legítima",
      "Posib. Legítima",
      "Posib. Falsa",
      "Prob. Falsa",
      "Seguro Falsa",
    ],
    tkOptions: ["Nada", "Un poco", "Algo", "Bastante", "Muy bien", "Experto"],
    reportBroken: "Reportar fragmento roto",
    reportBrokenActive: "Marcado como roto — enviar para omitir",
    submitJudgment: "Confirmar respuesta",
    submitting: "Verificando…",
    selectAllPrompt: "Selecciona una opción en las 3 escalas",
    revealTitle: "Resultado Real",
    revealSource: "Origen",
    revealVeracity: "Veracidad",
    revealHuman: "Escrito por humano",
    revealMachine: "Generado por IA",
    revealLegit: "Noticia legítima",
    revealFake: "Noticia falsa",
    revealModel: "Modelo",
    revealOutlet: "Medio",
    revealReadSource: "Leer artículo original",
    revealAttributionLabel: "Fuente y Licencia",
    revealLicenseLabel: "Licencia",
    revealYourGuess: "Tu respuesta",
    revealCorrect: "Acierto",
    revealMissed: "Fallo",
    revealPointsEarned: "+{pts} pts",
    revealStreakActive: "¡{streak} dobles aciertos seguidos!",
    revealStreakBroken: "Racha reiniciada — ¡sigue practicando!",
    crowdTitle: "Cómo votó la comunidad",
    crowdNoData: "¡Eres de los primeros en evaluar este fragmento!",
    crowdResponses: "{n} evaluaciones",
    crowdGuessedOrigin: "acertaron el origen",
    crowdGuessedVeracity: "acertaron la veracidad",
    crowdBeatAvg: "Superaste el promedio de la comunidad.",
    nextFragment: "Siguiente fragmento",
    viewRoundSummary: "Ver resumen y Score Card",
    roundCompleteTitle: "¡Ronda completada!",
    roundCompleteSub: "Tu precisión en estos 5 fragmentos de noticias.",
    aiDetectionAcc: "Detección IA",
    fakeNewsAcc: "Detección Fake News",
    overallAcc: "Puntuación Global",
    bestStreak: "Mejor Racha",
    shareResults: "Compartir y desafiar amigos",
    shareLinkedIn: "LinkedIn",
    shareX: "Compartir en X",
    shareWhatsApp: "WhatsApp",
    copyShareText: "Copiar texto y enlace",
    copied: "¡Copiado!",
    playAnotherRound: "Jugar 5 fragmentos más",
    switchToEndless: "Seguir en práctica libre",
    viewLeaderboard: "Ver ranking",
    profileCtaTitle: "Apoya la investigación y elige tu alias",
    profileCtaDesc:
      "Añade datos demográficos anónimos (20 seg) y un alias para el ranking. Cero datos personales guardados.",
    openProfile: "Añadir perfil",
    profileSaved: "Perfil guardado — ¡gracias por colaborar!",
    profileModalTitle: "Perfil de Investigación (Opcional)",
    profileModalSub:
      "Los datos demográficos anónimos ayudan a estudiar cómo el perfil influye en la detección de IA.",
    profileDisplayName: "Alias para el ranking (opcional)",
    profileDisplayNameHint: "ej. OjoAgudo42 — dejar vacío para anónimo",
    profileAge: "Edad",
    profileGender: "Género",
    profilePolitical: "Orientación política",
    profileNative: "¿Hablante nativo del idioma?",
    profileEducation: "Nivel educativo",
    profileSubs: "Suscripciones a prensa",
    profileFNewsExp: "Experiencia con fake news",
    profileConsent: "Acepto que mis respuestas anónimas se usen para investigación académica abierta.",
    profileSubmit: "Guardar perfil",
    profileSkip: "Más tarde",
    profilePrivacyNote:
      "Privacidad por diseño: nunca almacenamos IP, user-agent ni huellas de navegador.",
    yes: "Sí",
    no: "No",
    genders: {
      Male: "Masculino",
      Female: "Femenino",
      Other: "Otro",
      "Prefer not to say": "Prefiero no decirlo",
    },
    educations: {
      None: "Ninguno",
      "High School": "Secundaria",
      Apprenticeship: "Formación profesional",
      "Bachelor's Degree": "Grado / Licenciatura",
      "Master's Degree": "Máster",
      "Doctoral Degree": "Doctorado",
    },
    politicalOptions: ["Extrema izq.", "Izquierda", "Centro-izq.", "Centro-der.", "Derecha", "Extrema der."],
    subOptions: ["Ninguna", "Una", "Dos", "Tres+"],
    fnewsOptions: [
      "Nada familiarizado",
      "Poco familiarizado",
      "Algo poco familiarizado",
      "Algo familiarizado",
      "Bastante familiarizado",
      "Muy familiarizado",
    ],
    leaderboardTitle: "Ranking y Medallas",
    leaderboardSub: "Los mejores detectores seudónimos en JudgeGPT 2.0.",
    tabWeekly: "Esta semana",
    tabAllTime: "Histórico",
    colRank: "Pos.",
    colPlayer: "Jugador",
    colPoints: "Puntos",
    colAccuracy: "Precisión",
    colStreak: "Mejor racha",
    colJudgments: "Fragmentos",
    yourStatsTitle: "Tus estadísticas",
    badgesTitle: "Tus medallas",
    badge_first5: "Primeros 5",
    badge_first5_desc: "Completaste tus primeras 5 evaluaciones",
    badge_sharpeye: "Ojo Agudo 80%+",
    badge_sharpeye_desc: "80%+ de precisión combinada en 5+ fragmentos",
    badge_streak3: "Racha de 3",
    badge_streak3_desc: "3 dobles aciertos consecutivos",
    badge_daily: "Retador Diario",
    badge_daily_desc: "Completaste un Quiz Diario",
    demoModeNotice: "Modo Vista Previa / Dry-Run activo — no se escribe en la base de investigación.",
    footerResearch: "Ciencia abierta por Alexander Loth · Frankfurt UAS & Cyber CNI",
    footerPrivacy: "Privacidad por diseño · Cero IP sin procesar",
    footerNonCommercial:
      "JudgeGPT 2.0 — Proyecto abierto y sin fines de lucro de investigación sobre desinformación.",
    footerOpenSources:
      "Los extractos periodísticos humanos mostrados públicamente provienen de fuentes verificadas Creative Commons / Dominio Público con atribución tras la revelación.",
    footerTakedownLabel: "Derechos de autor / Aviso de retirada:",
    loadingFragments: "Cargando fragmentos…",
    noFragments: "No hay fragmentos para este filtro.",
    tryAgain: "Recargar",
  },
};

export function getTranslations(lang: LangCode): Translations {
  return DICTIONARY[lang] || DICTIONARY.en;
}
