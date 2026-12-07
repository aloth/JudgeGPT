import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Flame, Trophy } from "lucide-react";
import { decodeChallengeToken, VALID_LANGUAGES, type LangCode } from "@/lib/judgegpt";
import { AcademicFooter } from "@/components/AcademicFooter";

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { token } = await params;
  const payload = decodeChallengeToken(token);
  const hm = payload?.hm ?? (payload?.s ? Math.round(payload.s) : 80);
  const lf = payload?.lf ?? (payload?.s ? Math.round(payload.s) : 80);
  const avg = payload?.s ? Math.round(payload.s) : Math.round((hm + lf) / 2);
  const n = payload?.n ?? (payload?.f?.length || 5);
  const streak = payload?.st ?? 0;
  const mode = payload?.m === "daily" ? "Daily Quiz" : "Challenge";

  const ogUrl = `/api/og?hm=${hm}&lf=${lf}&n=${n}&streak=${streak}&mode=${encodeURIComponent(mode)}`;
  const title = `I scored ${avg}% on JudgeGPT 2.0 — Can you beat me?`;
  const description = `AI Detection ${hm}% · Fake News Detection ${lf}% across ${n} news fragments. Take the exact same challenge now.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function ShareScorePage({ params }: SharePageProps) {
  const { token } = await params;
  const payload = decodeChallengeToken(token);
  const hm = payload?.hm ?? (payload?.s ? Math.round(payload.s) : 80);
  const lf = payload?.lf ?? (payload?.s ? Math.round(payload.s) : 80);
  const avg = payload?.s ? Math.round(payload.s) : Math.round((hm + lf) / 2);
  const n = payload?.n ?? (payload?.f?.length || 5);
  const streak = payload?.st ?? 0;
  const modeLabel = payload?.m === "daily" ? "Daily News Quiz" : "JudgeGPT Challenge";

  const ogPreviewUrl = `/api/og?hm=${hm}&lf=${lf}&n=${n}&streak=${streak}&mode=${encodeURIComponent(modeLabel)}`;
  const playHref = payload?.f?.length ? `/?challenge=${encodeURIComponent(token)}` : "/";
  const shareLang: LangCode =
    payload?.lang && (VALID_LANGUAGES as readonly string[]).includes(payload.lang)
      ? (payload.lang as LangCode)
      : "en";

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f6]">
      <div className="flex-1 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="JudgeGPT" width={40} height={40} className="h-10 w-10 rounded-xl" />
          <span className="text-xl font-black tracking-tight text-slate-900">JudgeGPT 2.0</span>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ogPreviewUrl}
            alt={`JudgeGPT Score Card: ${avg}%`}
            className="w-full border-b border-slate-100"
          />

          <div className="p-6 text-center sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3.5 py-1 text-xs font-bold text-cyan-800">
              {streak > 0 && <Flame className="h-3.5 w-3.5 text-amber-500" />}
              {modeLabel} · {n} News Fragments
            </div>

            <h1 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              Can you beat {avg}% on these exact fragments?
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Test your eye for AI-generated journalism and misinformation in under 2 minutes —
              zero signup required.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={playHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-cyan-800 transition-colors"
              >
                Accept Challenge
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Trophy className="h-4 w-4 text-amber-500" />
                View Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>
      <AcademicFooter lang={shareLang} />
    </div>
  );
}
