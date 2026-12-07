"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Flame,
  Sparkles,
  Calendar,
  Shuffle,
  Flag,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Bot,
  PenTool,
  ShieldAlert,
  BadgeCheck,
  ExternalLink,
  Users,
  Clock,
  Target,
  RefreshCw,
  Scale,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { AcademicFooter } from "./AcademicFooter";
import { ResearchProfileModal } from "./ResearchProfileModal";
import { RoundSummaryCard, type RoundRecord } from "./RoundSummaryCard";
import type { PublicFragment } from "@/lib/mongodb";
import {
  VALID_LANGUAGES,
  VALID_SCORES,
  reduceQueryParams,
  type LangCode,
  type RecruitmentRoute,
} from "@/lib/judgegpt";
import { getTranslations } from "@/lib/i18n";
import {
  createDefaultState,
  loadLocalPlayerState,
  saveLocalPlayerState,
  type LocalPlayerState,
} from "@/lib/playerStorage";

interface RevealPayload {
  fragmentId: string;
  origin: "Human" | "Machine";
  isFake: boolean;
  machineModelRaw: string;
  machineModelFormatted: string;
  humanOutlet: string;
  humanUrl: string;
  license?: string;
  licenseUrl?: string;
  attribution?: string;
  hmCorrect: boolean;
  lfCorrect: boolean;
  pointsEarned: number;
  newStreak: number;
  reportedAsBroken: boolean;
  crowd: {
    totalJudgments: number;
    hmAccuracyPct: number | null;
    lfAccuracyPct: number | null;
    avgTimeSec: number | null;
  };
}

interface GlobalStats {
  participants: number;
  results: number;
  fragments: number;
}

interface JudgeQuizClientProps {
  initialStats: GlobalStats;
  initialFragments: PublicFragment[];
  initialLang: LangCode;
  initialQuizDate: string;
}

const CATEGORIES = ["all", "fresh", "headline", "article", "tweet"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function JudgeQuizClient({
  initialStats,
  initialFragments,
  initialLang,
  initialQuizDate,
}: JudgeQuizClientProps) {
  const searchParams = useSearchParams();
  const demoMode = searchParams.get("demo") === "1" || searchParams.get("dryRun") === "1";
  const challengeParam = searchParams.get("challenge") || "";
  const urlLangParam = (searchParams.get("language") || searchParams.get("lang") || "").toLowerCase();

  const [player, setPlayer] = useState<LocalPlayerState>(() => createDefaultState(initialLang));
  const [lang, setLang] = useState<LangCode>(
    (VALID_LANGUAGES as readonly string[]).includes(urlLangParam)
      ? (urlLangParam as LangCode)
      : initialLang
  );
  const [mode, setMode] = useState<"daily" | "random" | "challenge">(
    challengeParam ? "challenge" : "daily"
  );
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [quizDate, setQuizDate] = useState<string>(initialQuizDate);
  const [creatorScore, setCreatorScore] = useState<number | null>(null);

  const [fragments, setFragments] = useState<PublicFragment[]>(initialFragments);
  const [loading, setLoading] = useState<boolean>(Boolean(challengeParam));
  const [index, setIndex] = useState<number>(0);

  // Selected 7-point 0..1 scores
  const [hmScore, setHmScore] = useState<number | null>(null);
  const [lfScore, setLfScore] = useState<number | null>(null);
  const [tkScore, setTkScore] = useState<number | null>(null);
  const [reportedBroken, setReportedBroken] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reveal, setReveal] = useState<RevealPayload | null>(null);
  const [roundRecords, setRoundRecords] = useState<RoundRecord[]>([]);
  const [roundComplete, setRoundComplete] = useState<boolean>(false);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [stats, setStats] = useState<GlobalStats>(initialStats);

  const fragmentStartRef = useRef<number>(Date.now());
  const seenIdsRef = useRef<string[]>([]);

  const recruitmentRoute: RecruitmentRoute = reduceQueryParams(
    Object.fromEntries(searchParams.entries())
  );

  // Hydrate local player state from localStorage
  useEffect(() => {
    const loaded = loadLocalPlayerState();
    setPlayer(loaded);
    if (!urlLangParam && (VALID_LANGUAGES as readonly string[]).includes(loaded.lang)) {
      if (loaded.lang !== initialLang && !challengeParam) {
        setLang(loaded.lang);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBatch = useCallback(
    async (
      targetMode: "daily" | "random" | "challenge",
      targetLang: LangCode,
      targetCat: CategoryFilter,
      challenge?: string
    ) => {
      setLoading(true);
      setErrorMsg(null);
      setReveal(null);
      setRoundComplete(false);
      setRoundRecords([]);
      setIndex(0);
      setHmScore(null);
      setLfScore(null);
      setTkScore(null);
      setReportedBroken(false);

      try {
        const params = new URLSearchParams({
          mode: targetMode,
          lang: targetLang,
          count: "5",
        });
        if (targetMode === "random") {
          params.set("category", targetCat);
          if (seenIdsRef.current.length > 0) {
            params.set("exclude", seenIdsRef.current.slice(-40).join(","));
          }
        }
        if (targetMode === "challenge" && challenge) {
          params.set("challenge", challenge);
        }
        const res = await fetch(`/api/fragments?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load fragments");
        }
        setFragments(data.fragments || []);
        if (data.quizDate) setQuizDate(data.quizDate);
        if (typeof data.creatorScore === "number") setCreatorScore(data.creatorScore);
        else setCreatorScore(null);
        fragmentStartRef.current = Date.now();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Could not load fragments");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Load challenge fragments on mount if ?challenge=... is present
  useEffect(() => {
    if (challengeParam) {
      fetchBatch("challenge", lang, "all", challengeParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challengeParam]);

  // Refetch when user changes language (after initial render)
  const handleLangChange = (nextLang: LangCode) => {
    setLang(nextLang);
    const updated = { ...player, lang: nextLang };
    setPlayer(updated);
    saveLocalPlayerState(updated);
    const nextMode = mode === "challenge" ? "daily" : mode;
    setMode(nextMode);
    fetchBatch(nextMode, nextLang, category);
  };

  const handleModeSwitch = (nextMode: "daily" | "random") => {
    setMode(nextMode);
    fetchBatch(nextMode, lang, category);
  };

  const handleCategoryChange = (nextCat: CategoryFilter) => {
    setCategory(nextCat);
    setMode("random");
    fetchBatch("random", lang, nextCat);
  };

  const t = getTranslations(lang);
  const currentFragment = fragments[index] || null;
  const totalInRound = Math.max(fragments.length, 1);

  const canSubmit = reportedBroken || (hmScore !== null && lfScore !== null && tkScore !== null);

  const handleSubmit = async () => {
    if (!currentFragment || !canSubmit || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    const elapsedSec = Math.max(0.3, (Date.now() - fragmentStartRef.current) / 1000);
    const isLastInRound = index >= fragments.length - 1;

    try {
      const url = demoMode ? "/api/results?demo=1" : "/api/results";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ParticipantID: player.participantId,
          FragmentID: currentFragment.FragmentID,
          HumanMachineScore: hmScore ?? 0.5,
          LegitFakeScore: lfScore ?? 0.5,
          TopicKnowledgeScore: tkScore ?? 0.5,
          TimeToAnswer: elapsedSec,
          SessionCount: player.sessionCount,
          ReportedAsBroken: reportedBroken,
          Mode: mode,
          QuizDate: mode === "daily" ? quizDate : null,
          CurrentStreak: player.currentStreak,
          PlayerTokenHash: player.playerTokenHash,
          DisplayName: player.displayName || undefined,
          CompletedDailyQuiz: mode === "daily" && isLastInRound,
          dryRun: demoMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit judgment");
      }

      const rev: RevealPayload = data.reveal;
      setReveal(rev);
      seenIdsRef.current.push(currentFragment.FragmentID);

      // Update local stats
      const dailyDates = new Set(player.dailyCompletedDates);
      if (mode === "daily" && isLastInRound && quizDate) {
        dailyDates.add(quizDate);
      }

      const nextPlayer: LocalPlayerState = {
        ...player,
        sessionCount: player.sessionCount + 1,
        totalResponses: player.totalResponses + (rev.reportedAsBroken ? 0 : 1),
        totalHMCorrect: player.totalHMCorrect + (rev.hmCorrect ? 1 : 0),
        totalLFCorrect: player.totalLFCorrect + (rev.lfCorrect ? 1 : 0),
        totalBothCorrect: player.totalBothCorrect + (rev.hmCorrect && rev.lfCorrect ? 1 : 0),
        totalPoints: player.totalPoints + rev.pointsEarned,
        currentStreak: rev.newStreak,
        bestStreak: Math.max(player.bestStreak, rev.newStreak),
        dailyCompletedDates: Array.from(dailyDates),
      };
      setPlayer(nextPlayer);
      saveLocalPlayerState(nextPlayer);

      if (!demoMode) {
        setStats((prev) => ({ ...prev, results: prev.results + 1 }));
      }

      setRoundRecords((prev) => [
        ...prev,
        {
          fragmentId: rev.fragmentId,
          hmCorrect: rev.hmCorrect,
          lfCorrect: rev.lfCorrect,
          pointsEarned: rev.pointsEarned,
          origin: rev.origin,
          isFake: rev.isFake,
          reportedAsBroken: rev.reportedAsBroken,
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit judgment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (index + 1 >= fragments.length) {
      setReveal(null);
      setRoundComplete(true);
      return;
    }
    setIndex((i) => i + 1);
    setReveal(null);
    setHmScore(null);
    setLfScore(null);
    setTkScore(null);
    setReportedBroken(false);
    setErrorMsg(null);
    fragmentStartRef.current = Date.now();
  };

  const estimatedReadSec = currentFragment
    ? Math.max(5, Math.round((currentFragment.Content.split(/\s+/).length / 220) * 60))
    : 10;

  const progressPct = Math.round(((index + (reveal ? 1 : 0)) / totalInRound) * 100);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        lang={lang}
        onLangChange={handleLangChange}
        onOpenProfile={() => setProfileModalOpen(true)}
        profileSaved={player.profileSubmitted}
        stats={stats}
        demoMode={demoMode}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Compact Hero + Mode Selector (Zero friction before Q1) */}
        <section className="mb-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 shadow-2xs">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>
                  <strong className="text-slate-900">{stats.participants.toLocaleString()}</strong>{" "}
                  {t.statParticipants}
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  <strong className="text-slate-900">{stats.results.toLocaleString()}</strong>{" "}
                  {t.statJudgments}
                </span>
                <span className="hidden text-slate-300 sm:inline">·</span>
                <span className="hidden sm:inline">
                  <strong className="text-slate-900">{stats.fragments.toLocaleString()}</strong>{" "}
                  {t.statFragments}
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                {t.heroTitle}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">{t.heroSubtitle}</p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleModeSwitch("daily")}
              className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                mode === "daily"
                  ? "border-cyan-700 bg-white shadow-sm ring-2 ring-cyan-700/15"
                  : "border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    mode === "daily"
                      ? "bg-cyan-700 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">{t.playDaily}</span>
                    <span className="rounded-md bg-cyan-50 px-1.5 py-0.5 text-[10px] font-bold text-cyan-800">
                      {quizDate}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{t.playDailyDesc}</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch("random")}
              className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                mode === "random"
                  ? "border-cyan-700 bg-white shadow-sm ring-2 ring-cyan-700/15"
                  : "border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    mode === "random"
                      ? "bg-cyan-700 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Shuffle className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-sm font-extrabold text-slate-900">{t.playEndless}</span>
                  <p className="text-xs text-slate-500">{t.playEndlessDesc}</p>
                </div>
              </div>
            </button>
          </div>

          {/* Category Filter Chips (when in Endless / Practice mode) */}
          {mode === "random" && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const labelMap: Record<CategoryFilter, string> = {
                  all: t.filterAll,
                  fresh: t.filterFresh,
                  headline: t.filterHeadline,
                  article: t.filterArticle,
                  tweet: t.filterTweet,
                };
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      category === cat
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {labelMap[cat]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Challenge Mode Banner */}
          {mode === "challenge" && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950">
              <Target className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>{t.challengeBanner}:</strong>{" "}
                {creatorScore !== null
                  ? t.challengeBeatTarget.replace("{score}", String(Math.round(creatorScore)))
                  : t.playDailyDesc}
              </span>
            </div>
          )}
        </section>

        {/* Main Quiz Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-center shadow-xs">
            <RefreshCw className="h-7 w-7 animate-spin text-cyan-700" />
            <p className="mt-3 text-sm font-semibold text-slate-600">{t.loadingFragments}</p>
          </div>
        ) : roundComplete ? (
          <RoundSummaryCard
            lang={lang}
            mode={mode}
            records={roundRecords}
            bestStreak={player.bestStreak}
            profileSaved={player.profileSubmitted}
            demoMode={demoMode}
            onPlayAgain={() => fetchBatch("random", lang, category)}
            onSwitchToEndless={() => handleModeSwitch("random")}
            onOpenProfile={() => setProfileModalOpen(true)}
          />
        ) : !currentFragment ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <p className="text-sm font-semibold text-slate-600">{t.noFragments}</p>
            <button
              type="button"
              onClick={() => fetchBatch(mode === "challenge" ? "daily" : mode, lang, "all")}
              className="mt-4 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-800 cursor-pointer"
            >
              {t.tryAgain}
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            {/* Progress & Gamification Header */}
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                    {index + 1} / {totalInRound}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {t.questionProgress
                      .replace("{current}", String(index + 1))
                      .replace("{total}", String(totalInRound))}
                  </span>
                  {currentFragment.Format && (
                    <span className="hidden rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-600 sm:inline-block">
                      {currentFragment.Format}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200/80">
                    <Flame
                      className={`h-3.5 w-3.5 ${
                        player.currentStreak > 0 ? "text-amber-500 fill-amber-400" : "text-slate-400"
                      }`}
                    />
                    {player.currentStreak}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-900 ring-1 ring-cyan-200/80">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                    {player.totalPoints.toLocaleString()} {t.pointsLabel}
                  </span>
                  <span className="hidden items-center gap-1 text-xs font-medium text-slate-400 sm:inline-flex">
                    <Clock className="h-3.5 w-3.5" />
                    {t.readingTime.replace("{sec}", String(estimatedReadSec))}
                  </span>
                </div>
              </div>

              {/* Thin Progress Bar */}
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 transition-all duration-300"
                  style={{ width: `${Math.max(8, progressPct)}%` }}
                />
              </div>
            </div>

            {/* News Fragment Editorial Display */}
            <div className="px-5 py-6 sm:px-8 sm:py-7">
              <div className="relative rounded-xl border-l-4 border-cyan-700 bg-[#faf9f6] px-5 py-5 sm:px-6 sm:py-6">
                <p className="editorial-quote text-lg leading-relaxed text-slate-900 sm:text-[21px] sm:leading-[1.65] whitespace-pre-line">
                  {currentFragment.Content}
                </p>
              </div>

              {/* Post-Response Reveal OR Rating Controls */}
              {reveal ? (
                <div className="mt-6 space-y-5 animate-in fade-in duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold uppercase tracking-wider text-slate-900">
                      {t.revealTitle}
                    </h2>
                    <div className="flex items-center gap-2">
                      {reveal.pointsEarned > 0 && (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                          {t.revealPointsEarned.replace("{pts}", String(reveal.pointsEarned))}
                        </span>
                      )}
                      {reveal.newStreak >= 2 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                          <Flame className="h-3.5 w-3.5 text-amber-600 fill-amber-500" />
                          {t.revealStreakActive.replace("{streak}", String(reveal.newStreak))}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Two Truth Cards */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {/* Origin Reveal */}
                    <div
                      className={`rounded-2xl border p-4 ${
                        reveal.hmCorrect
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-rose-200 bg-rose-50/45"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {t.revealSource}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            reveal.hmCorrect
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {reveal.hmCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {reveal.hmCorrect ? t.revealCorrect : t.revealMissed}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-200">
                          {reveal.origin === "Machine" ? (
                            <Bot className="h-5 w-5 text-cyan-700" />
                          ) : (
                            <PenTool className="h-5 w-5 text-slate-800" />
                          )}
                        </div>
                        <div>
                          <div className="text-base font-extrabold text-slate-900">
                            {reveal.origin === "Machine" ? t.revealMachine : t.revealHuman}
                          </div>
                          {reveal.origin === "Machine" && reveal.machineModelFormatted && (
                            <div className="text-xs font-semibold text-cyan-800">
                              {t.revealModel}: {reveal.machineModelFormatted}
                            </div>
                          )}
                          {reveal.origin === "Human" && reveal.humanOutlet && (
                            <div className="text-xs font-semibold text-slate-600">
                              {t.revealOutlet}: {reveal.humanOutlet}
                            </div>
                          )}
                        </div>
                      </div>

                      {reveal.origin === "Human" &&
                        (reveal.humanOutlet ||
                          reveal.attribution ||
                          reveal.license ||
                          reveal.humanUrl) && (
                          <div
                            className="mt-3 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2.5 text-xs text-slate-600"
                            data-testid="reveal-license-attribution"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <Scale className="h-3 w-3 text-slate-400" />
                                {t.revealAttributionLabel}
                              </span>
                              {reveal.license &&
                                (reveal.licenseUrl ? (
                                  <a
                                    href={reveal.licenseUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-bold text-cyan-900 ring-1 ring-cyan-200/80 transition-colors hover:bg-cyan-100"
                                    title={`${t.revealLicenseLabel}: ${reveal.license}`}
                                  >
                                    {reveal.license}
                                    <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
                                    {reveal.license}
                                  </span>
                                ))}
                            </div>

                            {(reveal.attribution || reveal.humanOutlet) && (
                              <div className="mt-1.5 leading-snug text-slate-700">
                                {reveal.humanOutlet && (
                                  <span className="font-bold text-slate-900">
                                    {reveal.humanOutlet}
                                  </span>
                                )}
                                {reveal.humanOutlet && reveal.attribution && (
                                  <span className="mx-1.5 text-slate-300">·</span>
                                )}
                                {reveal.attribution && (
                                  <span>{reveal.attribution}</span>
                                )}
                              </div>
                            )}

                            {reveal.humanUrl && (
                              <a
                                href={reveal.humanUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center gap-1 font-bold text-cyan-800 underline decoration-cyan-400 underline-offset-2 hover:text-cyan-950"
                              >
                                {t.revealReadSource} ↗
                              </a>
                            )}
                          </div>
                        )}
                    </div>

                    {/* Veracity Reveal */}
                    <div
                      className={`rounded-2xl border p-4 ${
                        reveal.lfCorrect
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-rose-200 bg-rose-50/45"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {t.revealVeracity}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            reveal.lfCorrect
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {reveal.lfCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {reveal.lfCorrect ? t.revealCorrect : t.revealMissed}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-200">
                          {reveal.isFake ? (
                            <ShieldAlert className="h-5 w-5 text-rose-600" />
                          ) : (
                            <BadgeCheck className="h-5 w-5 text-emerald-600" />
                          )}
                        </div>
                        <div>
                          <div className="text-base font-extrabold text-slate-900">
                            {reveal.isFake ? t.revealFake : t.revealLegit}
                          </div>
                          <div className="text-xs text-slate-500">
                            {t.revealYourGuess}:{" "}
                            <strong className="text-slate-700">
                              {(lfScore ?? 0.5) >= 0.5 ? t.revealFake : t.revealLegit}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Crowd Comparison Card */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                        <Users className="h-4 w-4 text-cyan-700" />
                        {t.crowdTitle}
                      </div>
                      {reveal.crowd.totalJudgments > 0 && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                          {t.crowdResponses.replace("{n}", String(reveal.crowd.totalJudgments))}
                        </span>
                      )}
                    </div>

                    {reveal.crowd.totalJudgments > 0 &&
                    reveal.crowd.hmAccuracyPct !== null &&
                    reveal.crowd.lfAccuracyPct !== null ? (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span>{t.crowdGuessedOrigin}</span>
                            <span className="font-extrabold text-slate-900">
                              {reveal.crowd.hmAccuracyPct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-cyan-600"
                              style={{ width: `${reveal.crowd.hmAccuracyPct}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span>{t.crowdGuessedVeracity}</span>
                            <span className="font-extrabold text-slate-900">
                              {reveal.crowd.lfAccuracyPct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-emerald-600"
                              style={{ width: `${reveal.crowd.lfAccuracyPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">{t.crowdNoData}</p>
                    )}
                  </div>

                  {/* Continue Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-slate-800 transition-all cursor-pointer sm:w-auto"
                    >
                      {index + 1 >= fragments.length ? t.viewRoundSummary : t.nextFragment}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  {/* Axis 1: Human vs Machine */}
                  <fieldset disabled={reportedBroken} className={reportedBroken ? "opacity-45" : ""}>
                    <div className="flex items-baseline justify-between gap-2">
                      <legend className="text-sm font-extrabold text-slate-900">
                        {t.axisHMTitle}
                      </legend>
                      <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                        {t.axisHMLeft} ←→ {t.axisHMRight}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-6">
                      {VALID_SCORES.map((val, i) => {
                        const selected = hmScore === val;
                        const isMachineSide = val >= 0.5;
                        return (
                          <button
                            key={val}
                            type="button"
                            data-testid={`hm-${val}`}
                            onClick={() => setHmScore(val)}
                            className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold leading-snug transition-all active:scale-[0.98] cursor-pointer ${
                              selected
                                ? isMachineSide
                                  ? "border-cyan-700 bg-cyan-700 text-white shadow-sm ring-2 ring-cyan-700/20"
                                  : "border-slate-900 bg-slate-900 text-white shadow-sm ring-2 ring-slate-900/15"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            {t.hmOptions[i]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Axis 2: Legit vs Fake */}
                  <fieldset disabled={reportedBroken} className={reportedBroken ? "opacity-45" : ""}>
                    <div className="flex items-baseline justify-between gap-2">
                      <legend className="text-sm font-extrabold text-slate-900">
                        {t.axisLFTitle}
                      </legend>
                      <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                        {t.axisLFLeft} ←→ {t.axisLFRight}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-6">
                      {VALID_SCORES.map((val, i) => {
                        const selected = lfScore === val;
                        const isFakeSide = val >= 0.5;
                        return (
                          <button
                            key={val}
                            type="button"
                            data-testid={`lf-${val}`}
                            onClick={() => setLfScore(val)}
                            className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold leading-snug transition-all active:scale-[0.98] cursor-pointer ${
                              selected
                                ? isFakeSide
                                  ? "border-rose-600 bg-rose-600 text-white shadow-sm ring-2 ring-rose-600/20"
                                  : "border-emerald-700 bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700/20"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            {t.lfOptions[i]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Axis 3: Topic Knowledge */}
                  <fieldset disabled={reportedBroken} className={reportedBroken ? "opacity-45" : ""}>
                    <div className="flex items-baseline justify-between gap-2">
                      <legend className="text-sm font-extrabold text-slate-900">
                        {t.axisTKTitle}
                      </legend>
                      <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                        {t.axisTKLeft} ←→ {t.axisTKRight}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {VALID_SCORES.map((val, i) => {
                        const selected = tkScore === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            data-testid={`tk-${val}`}
                            onClick={() => setTkScore(val)}
                            className={`rounded-xl border px-2 py-2 text-center text-xs font-bold leading-snug transition-all active:scale-[0.98] cursor-pointer ${
                              selected
                                ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            {t.tkOptions[i]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {errorMsg && (
                    <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                      {errorMsg}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => setReportedBroken((v) => !v)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        reportedBroken
                          ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      {reportedBroken ? t.reportBrokenActive : t.reportBroken}
                    </button>

                    <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
                      {!canSubmit && (
                        <span className="text-center text-[11px] font-medium text-slate-400 sm:text-right">
                          {t.selectAllPrompt}
                        </span>
                      )}
                      <button
                        type="button"
                        data-testid="submit-judgment"
                        disabled={!canSubmit || submitting}
                        onClick={handleSubmit}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-all hover:bg-cyan-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                      >
                        {submitting ? t.submitting : t.submitJudgment}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <AcademicFooter lang={lang} />

      <ResearchProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        lang={lang}
        participantId={player.participantId}
        playerTokenHash={player.playerTokenHash}
        initialDisplayName={player.displayName}
        recruitmentRoute={recruitmentRoute}
        demoMode={demoMode}
        onSaved={(name) => {
          const next = {
            ...player,
            displayName: name || player.displayName,
            profileSubmitted: true,
          };
          setPlayer(next);
          saveLocalPlayerState(next);
        }}
      />
    </div>
  );
}
