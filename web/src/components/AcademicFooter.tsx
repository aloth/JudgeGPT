"use client";

import { useState } from "react";
import { Scale, Mail, BookOpen } from "lucide-react";
import { getTranslations } from "@/lib/i18n";
import type { LangCode } from "@/lib/judgegpt";
import { PapersModal } from "./PapersModal";

interface AcademicFooterProps {
  lang?: LangCode;
  onOpenPapers?: () => void;
}

export function AcademicFooter({ lang = "en", onOpenPapers }: AcademicFooterProps) {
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
      <footer className="mt-10 border-t border-slate-200/80 bg-white/70 py-6">
        <div className="mx-auto max-w-4xl space-y-2.5 px-4 text-xs text-slate-500 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center">
            <span className="font-semibold text-slate-700">{t.footerNonCommercial}</span>
            <span>{t.footerPrivacy}</span>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center">
            <p className="inline-flex items-start gap-1.5 leading-relaxed text-slate-500">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{t.footerOpenSources}</span>
            </p>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{t.footerTakedownLabel}</span>
              <a
                href="mailto:support@alexloth.com?subject=JudgeGPT%202.0%20Copyright%20%2F%20Takedown%20Notice"
                className="font-semibold text-cyan-800 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-950"
              >
                support@alexloth.com
              </a>
            </span>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 pt-0.5 text-[11px] text-slate-400 sm:flex-row sm:items-center">
            <span>{t.footerResearch}</span>
            <button
              type="button"
              onClick={handleOpenPapers}
              className="inline-flex items-center gap-1 font-semibold text-cyan-800 hover:text-cyan-950 hover:underline cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t.navPaper}
            </button>
          </div>
        </div>
      </footer>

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
