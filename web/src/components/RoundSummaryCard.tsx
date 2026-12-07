"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Copy,
  Check,
  Trophy,
  RotateCcw,
  Sparkles,
  UserPlus,
  Flame,
  ShieldCheck,
  MessageCircle,
  Linkedin,
} from "lucide-react";
import { encodeChallengeToken, type LangCode } from "@/lib/judgegpt";
import { getTranslations } from "@/lib/i18n";

export interface RoundRecord {
  fragmentId: string;
  hmCorrect: boolean;
  lfCorrect: boolean;
  pointsEarned: number;
  origin: "Human" | "Machine";
  isFake: boolean;
  reportedAsBroken: boolean;
}

interface RoundSummaryCardProps {
  lang: LangCode;
  mode: "daily" | "random" | "challenge";
  records: RoundRecord[];
  bestStreak: number;
  profileSaved: boolean;
  demoMode: boolean;
  onPlayAgain: () => void;
  onSwitchToEndless: () => void;
  onOpenProfile: () => void;
}

function makeGridBar(pct: number): string {
  const filled = Math.round(pct / 10);
  return "🟩".repeat(filled) + "⬜".repeat(10 - filled);
}

export function RoundSummaryCard({
  lang,
  mode,
  records,
  bestStreak,
  profileSaved,
  demoMode,
  onPlayAgain,
  onSwitchToEndless,
  onOpenProfile,
}: RoundSummaryCardProps) {
  const t = getTranslations(lang);
  const [copied, setCopied] = useState(false);

  const valid = records.filter((r) => !r.reportedAsBroken);
  const n = Math.max(valid.length, 1);
  const hmPct = Math.round((valid.filter((r) => r.hmCorrect).length / n) * 100);
  const lfPct = Math.round((valid.filter((r) => r.lfCorrect).length / n) * 100);
  const avgPct = Math.round((hmPct + lfPct) / 2);
  const roundPoints = records.reduce((acc, r) => acc + r.pointsEarned, 0);

  const token = encodeChallengeToken({
    f: records.map((r) => r.fragmentId),
    s: avgPct,
    hm: hmPct,
    lf: lfPct,
    n: valid.length || records.length,
    st: bestStreak,
    m: mode,
    lang,
  });

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "https://judgegpt.alexloth.com";

  const sharePageUrl = `${origin}/share/${token}`;
  const challengeUrl = `${origin}/?challenge=${token}`;

  const rowEmojis = records
    .map((r) => {
      if (r.reportedAsBroken) return "⏭️";
      if (r.hmCorrect && r.lfCorrect) return "🟩";
      if (r.hmCorrect || r.lfCorrect) return "🟨";
      return "🟥";
    })
    .join("");

  const shareText = [
    `⚖️ JudgeGPT 2.0 — ${mode === "daily" ? t.dailyBadge : t.endlessBadge}`,
    `${rowEmojis}  (${avgPct}%)`,
    `🤖 ${t.aiDetectionAcc}: ${makeGridBar(hmPct)} ${hmPct}%`,
    `📰 ${t.fakeNewsAcc}: ${makeGridBar(lfPct)} ${lfPct}%`,
    bestStreak >= 2 ? `🔥 ${t.bestStreak}: ${bestStreak}` : "",
    ``,
    `Can you beat my score on these exact ${records.length} news fragments?`,
    challengeUrl,
  ]
    .filter(Boolean)
    .join("\n");

  const encodedShortText = encodeURIComponent(
    `I scored ${avgPct}% on JudgeGPT 2.0 (${rowEmojis}) spotting AI-generated fake news! Can you beat my score on these exact ${records.length} fragments?`
  );
  const encodedSharePage = encodeURIComponent(sharePageUrl);

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedSharePage}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodedShortText}&url=${encodedSharePage}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Top banner */}
        <div className="bg-gradient-to-br from-slate-900 via-[#0f293a] to-[#155e75] px-6 py-7 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-bold text-cyan-200 ring-1 ring-cyan-300/30">
                <Sparkles className="h-3.5 w-3.5" />
                {mode === "daily" ? t.dailyBadge : mode === "challenge" ? t.challengeBadge : t.endlessBadge}
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t.roundCompleteTitle}
              </h2>
              <p className="mt-1 text-sm text-cyan-100/80">{t.roundCompleteSub}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-5 py-3 text-center backdrop-blur-xs ring-1 ring-white/15">
              <div className="text-[11px] font-bold uppercase tracking-widest text-cyan-200">
                {t.overallAcc}
              </div>
              <div className="text-4xl font-black tracking-tight text-white">{avgPct}%</div>
              <div className="mt-0.5 text-xs font-semibold text-amber-200">+{roundPoints} {t.pointsLabel}</div>
            </div>
          </div>

          {/* Per-fragment Wordle squares */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {records.map((r, idx) => {
              const bg = r.reportedAsBroken
                ? "bg-slate-600/60 border-slate-400/40"
                : r.hmCorrect && r.lfCorrect
                  ? "bg-emerald-500/90 border-emerald-300/60"
                  : r.hmCorrect || r.lfCorrect
                    ? "bg-amber-400/90 border-amber-200/60 text-slate-950"
                    : "bg-rose-500/85 border-rose-300/60";
              return (
                <div
                  key={`${r.fragmentId}-${idx}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-extrabold shadow-xs ${bg}`}
                  title={`#${idx + 1}: ${r.origin} · ${r.isFake ? "Fake" : "Legit"}`}
                >
                  {idx + 1}
                </div>
              );
            })}
            {bestStreak >= 2 && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-300/30">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                {t.bestStreak}: {bestStreak}
              </span>
            )}
          </div>
        </div>

        {/* Metrics & Share */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>{t.aiDetectionAcc}</span>
                <span className="text-base font-extrabold text-cyan-800">{hmPct}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-cyan-600 transition-all duration-500"
                  style={{ width: `${hmPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>{t.fakeNewsAcc}</span>
                <span className="text-base font-extrabold text-emerald-700">{lfPct}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${lfPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Share Box */}
          <div className="rounded-xl border border-slate-200 bg-[#faf9f6] p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Share2 className="h-4 w-4 text-cyan-700" />
              {t.shareResults}
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 font-mono whitespace-pre-wrap">
              {shareText}
            </pre>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <a
                href={linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A66C2] px-3 py-2.5 text-xs font-bold text-white shadow-xs hover:brightness-110 transition-all"
              >
                <Linkedin className="h-3.5 w-3.5" />
                {t.shareLinkedIn}
              </a>
              <a
                href={xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition-all"
              >
                <span className="font-black">𝕏</span>
                {t.shareX}
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 text-xs font-bold text-slate-950 shadow-xs hover:brightness-105 transition-all"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.shareWhatsApp}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.copied : t.copyShareText}
              </button>
            </div>
          </div>

          {/* Optional Research Profile CTA */}
          {!profileSaved ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-cyan-200 bg-cyan-50/70 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-cyan-700/10 p-2 text-cyan-800">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{t.profileCtaTitle}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{t.profileCtaDesc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenProfile}
                className="shrink-0 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-cyan-800 transition-colors cursor-pointer"
              >
                {t.openProfile}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              {t.profileSaved}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {mode === "daily" ? (
              <button
                type="button"
                onClick={onSwitchToEndless}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.switchToEndless}
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlayAgain}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.playAnotherRound}
              </button>
            )}
            <Link
              href={demoMode ? "/leaderboard?demo=1" : "/leaderboard"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              {t.viewLeaderboard}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
