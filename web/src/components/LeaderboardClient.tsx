"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Trophy,
  Award,
  Eye,
  Flame,
  Calendar,
  Sparkles,
  ArrowLeft,
  Medal,
  BarChart3,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { AcademicFooter } from "./AcademicFooter";
import { BADGE_DEFS, evaluateBadges, type LangCode } from "@/lib/judgegpt";
import { getTranslations } from "@/lib/i18n";
import {
  createDefaultState,
  loadLocalPlayerState,
  saveLocalPlayerState,
  type LocalPlayerState,
} from "@/lib/playerStorage";
import type { LeaderboardEntry } from "@/app/api/leaderboard/route";

interface LeaderboardPayload {
  weekKey: string;
  counts: { participants: number; results: number; fragments: number };
  globalBenchmarks: { hmAccuracyPct: number; lfAccuracyPct: number };
  weekly: LeaderboardEntry[];
  allTime: LeaderboardEntry[];
}

export function LeaderboardClient() {
  const searchParams = useSearchParams();
  const demoMode = searchParams.get("demo") === "1" || searchParams.get("dryRun") === "1";

  const [player, setPlayer] = useState<LocalPlayerState>(() => createDefaultState("en"));
  const [lang, setLang] = useState<LangCode>("en");
  const [tab, setTab] = useState<"allTime" | "weekly">("allTime");
  const [data, setData] = useState<LeaderboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loaded = loadLocalPlayerState();
    setPlayer(loaded);
    setLang(loaded.lang);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/leaderboard?limit=20")
      .then((r) => r.json())
      .then((json: LeaderboardPayload) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLangChange = (nextLang: LangCode) => {
    setLang(nextLang);
    const updated = { ...player, lang: nextLang };
    setPlayer(updated);
    saveLocalPlayerState(updated);
  };

  const t = getTranslations(lang);

  const hmAcc =
    player.totalResponses > 0
      ? Math.round((player.totalHMCorrect / player.totalResponses) * 100)
      : 0;
  const lfAcc =
    player.totalResponses > 0
      ? Math.round((player.totalLFCorrect / player.totalResponses) * 100)
      : 0;
  const earnedBadges = evaluateBadges({
    totalResponses: player.totalResponses,
    hmAccuracy: player.totalResponses > 0 ? player.totalHMCorrect / player.totalResponses : 0,
    lfAccuracy: player.totalResponses > 0 ? player.totalLFCorrect / player.totalResponses : 0,
    bestStreak: player.bestStreak,
    dailyCompletedCount: player.dailyCompletedDates.length,
  });

  const rows = tab === "weekly" ? data?.weekly || [] : data?.allTime || [];

  const renderBadgeIcon = (icon: string, unlocked: boolean) => {
    const cls = `h-5 w-5 ${unlocked ? "text-cyan-700" : "text-slate-400"}`;
    if (icon === "eye") return <Eye className={cls} />;
    if (icon === "flame") return <Flame className={cls} />;
    if (icon === "calendar") return <Calendar className={cls} />;
    return <Award className={cls} />;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        lang={lang}
        onLangChange={handleLangChange}
        stats={data?.counts || null}
        demoMode={demoMode}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={demoMode ? "/?demo=1" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-800 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.navPlay}
            </Link>
            <h1 className="mt-1.5 flex items-center gap-2.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              <Trophy className="h-7 w-7 text-amber-500" />
              {t.leaderboardTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{t.leaderboardSub}</p>
          </div>

          {data?.globalBenchmarks && (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
              <BarChart3 className="h-5 w-5 text-cyan-700" />
              <div className="text-xs">
                <div className="font-bold uppercase tracking-wider text-slate-400">
                  Global Crowd Avg
                </div>
                <div className="mt-0.5 font-extrabold text-slate-900">
                  AI {data.globalBenchmarks.hmAccuracyPct}% · Fake News{" "}
                  {data.globalBenchmarks.lfAccuracyPct}%
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Personal Stats & Badges Row */}
        <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Personal Stats Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                {t.yourStatsTitle}
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                {player.displayName || `Detector-${player.playerTokenHash.slice(0, 6).toUpperCase()}`}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-cyan-50/70 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-800">
                  {t.colPoints}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-2xl font-black text-slate-900">
                  <Sparkles className="h-4 w-4 text-cyan-600" />
                  {player.totalPoints.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-amber-50/80 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  {t.bestStreak}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-2xl font-black text-slate-900">
                  <Flame className="h-4 w-4 text-amber-500" />
                  {player.bestStreak}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t.aiDetectionAcc}
                </div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">
                  {player.totalResponses > 0 ? `${hmAcc}%` : "—"}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t.fakeNewsAcc}
                </div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">
                  {player.totalResponses > 0 ? `${lfAcc}%` : "—"}
                </div>
              </div>
            </div>
          </div>

          {/* Badges Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                {t.badgesTitle}
              </h2>
              <span className="text-xs font-bold text-cyan-700">
                {earnedBadges.length} / {BADGE_DEFS.length}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BADGE_DEFS.map((b) => {
                const unlocked = earnedBadges.includes(b.id);
                const label = t[b.labelKey as keyof typeof t] as string;
                const desc = t[b.descKey as keyof typeof t] as string;
                return (
                  <div
                    key={b.id}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 transition-all ${
                      unlocked
                        ? "border-cyan-200 bg-cyan-50/50"
                        : "border-slate-200/80 bg-slate-50/60 opacity-65"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        unlocked ? "bg-white shadow-xs ring-1 ring-cyan-200" : "bg-slate-200/60"
                      }`}
                    >
                      {renderBadgeIcon(b.icon, unlocked)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-slate-900">{label}</span>
                        {unlocked && (
                          <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Leaderboard Table */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTab("allTime")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  tab === "allTime"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.tabAllTime}
              </button>
              <button
                type="button"
                onClick={() => setTab("weekly")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  tab === "weekly"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.tabWeekly}
                {data?.weekKey ? ` (${data.weekKey})` : ""}
              </button>
            </div>

            {data?.counts && (
              <div className="text-xs font-medium text-slate-500">
                {data.counts.results.toLocaleString()} {t.statJudgments} ·{" "}
                {data.counts.participants.toLocaleString()} {t.statParticipants}
              </div>
            )}
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading leaderboard…</div>
          ) : rows.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No scores recorded for this period yet — play a round to claim #1!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">{t.colRank}</th>
                    <th className="px-5 py-3">{t.colPlayer}</th>
                    <th className="px-5 py-3 text-right">{t.colPoints}</th>
                    <th className="px-5 py-3 text-right">{t.colAccuracy}</th>
                    <th className="px-5 py-3 text-right">{t.colStreak}</th>
                    <th className="px-5 py-3 text-right">{t.colJudgments}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((entry) => (
                    <tr key={`${entry.rank}-${entry.displayName}`} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-extrabold text-slate-900">
                        {entry.rank <= 3 ? (
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                              entry.rank === 1
                                ? "bg-amber-100 text-amber-800"
                                : entry.rank === 2
                                  ? "bg-slate-200 text-slate-700"
                                  : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            <Medal className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="pl-2 text-slate-500">#{entry.rank}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{entry.displayName}</span>
                          {entry.badges.includes("sharp_eye") && (
                            <span
                              className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-800"
                              title={t.badge_sharpeye}
                            >
                              Sharp Eye
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-cyan-800">
                        {entry.points.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="font-bold text-slate-900">{entry.accuracyPct}%</span>
                        <span className="ml-1.5 hidden text-[11px] text-slate-400 sm:inline">
                          ({entry.hmAccuracyPct}% / {entry.lfAccuracyPct}%)
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-amber-700">
                        {entry.bestStreak > 0 ? `🔥 ${entry.bestStreak}` : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-600">{entry.responses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <AcademicFooter lang={lang} />
    </div>
  );
}
