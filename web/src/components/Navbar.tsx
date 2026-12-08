"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy, UserCheck, BookOpen, ShieldCheck, Globe } from "lucide-react";
import { VALID_LANGUAGES, type LangCode } from "@/lib/judgegpt";
import { getTranslations } from "@/lib/i18n";
import { PapersModal } from "./PapersModal";

interface NavbarProps {
  lang: LangCode;
  onLangChange: (lang: LangCode) => void;
  onOpenProfile?: () => void;
  onOpenPapers?: () => void;
  profileSaved?: boolean;
  stats?: {
    participants: number;
    results: number;
    fragments: number;
  } | null;
  demoMode?: boolean;
}

export function Navbar({
  lang,
  onLangChange,
  onOpenProfile,
  onOpenPapers,
  profileSaved,
  demoMode,
}: NavbarProps) {
  const pathname = usePathname();
  const t = getTranslations(lang);
  const [internalPapersOpen, setInternalPapersOpen] = useState(false);

  const handleOpenPapers = () => {
    if (onOpenPapers) {
      onOpenPapers();
    } else {
      setInternalPapersOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#faf9f6]/95 backdrop-blur-md">
        {demoMode && (
          <div className="bg-amber-100 border-b border-amber-200 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
            {t.demoModeNotice}
          </div>
        )}
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          {/* Brand */}
          <Link href={demoMode ? "/?demo=1" : "/"} className="flex items-center gap-2 group shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt="JudgeGPT logo"
              width={34}
              height={34}
              className="h-8 w-8 rounded-xl shadow-sm transition-transform group-hover:scale-105 sm:h-9 sm:w-9"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                  {t.siteTitle}
                </span>
                <span className="hidden rounded-full bg-cyan-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-800 sm:inline-block">
                  2.0
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 md:block">
                {t.tagline}
              </p>
            </div>
          </Link>

          {/* Right Nav + Language Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <nav className="flex items-center gap-1">
              <Link
                href={demoMode ? "/?demo=1" : "/"}
                className={`hidden rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:inline-flex sm:text-sm ${
                  pathname === "/"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                {t.navPlay}
              </Link>
              <Link
                href={demoMode ? "/leaderboard?demo=1" : "/leaderboard"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:px-3 sm:text-sm ${
                  pathname?.startsWith("/leaderboard")
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
                title={t.navLeaderboard}
              >
                <Trophy className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">{t.navLeaderboard}</span>
              </Link>

              {onOpenProfile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap sm:px-3 sm:text-sm cursor-pointer"
                  title={t.navProfile}
                >
                  {profileSaved ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-600 sm:h-3.5 sm:w-3.5" />
                  ) : (
                    <UserCheck className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  )}
                  <span className="hidden md:inline">{t.navProfile}</span>
                </button>
              )}

              <button
                type="button"
                data-testid="open-papers-modal"
                onClick={handleOpenPapers}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap sm:px-2.5 sm:text-sm cursor-pointer"
                title={t.navPaper}
              >
                <BookOpen className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-cyan-700" />
                <span className="hidden lg:inline">{t.navPaper}</span>
              </button>
            </nav>

            {/* Language Switcher */}
            <div
              className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs shrink-0"
              role="group"
              aria-label="Language"
            >
              <Globe className="ml-1.5 mr-0.5 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
              {VALID_LANGUAGES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange(code)}
                  className={`rounded-md px-1.5 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors cursor-pointer sm:px-2 ${
                    lang === code
                      ? "bg-cyan-700 text-white"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {!onOpenPapers && (
        <PapersModal
          open={internalPapersOpen}
          onClose={() => setInternalPapersOpen(false)}
          lang={lang}
        />
      )}
    </>
  );
}
