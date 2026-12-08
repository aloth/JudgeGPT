"use client";

import { useEffect, useState } from "react";
import {
  X,
  BookOpen,
  Copy,
  Check,
  ExternalLink,
  Database,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { PUBLICATIONS, ALL_PUBLICATIONS_LINKS } from "@/lib/publications";
import { getTranslations } from "@/lib/i18n";
import type { LangCode } from "@/lib/judgegpt";

interface PapersModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
}

export function PapersModal({ open, onClose, lang }: PapersModalProps) {
  const t = getTranslations(lang);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    loth2026eroding: true,
  });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    }
  };

  const toggleBibtex = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const papers = PUBLICATIONS.filter((p) => p.kind === "paper");
  const datasets = PUBLICATIONS.filter((p) => p.kind === "dataset");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="papers-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#faf9f6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200/80">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="papers-modal-title"
                className="text-lg font-extrabold tracking-tight text-slate-900"
              >
                {t.papersModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{t.papersModalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label={t.papersClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Peer-Reviewed Papers */}
          <section aria-label={t.papersSectionTitle} className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <FileText className="h-3.5 w-3.5 text-cyan-700" />
              <span>{t.papersSectionTitle}</span>
            </div>

            {papers.map((pub) => {
              const isExpanded = Boolean(expandedIds[pub.id]);
              const isCopied = copiedId === pub.id;
              return (
                <article
                  key={pub.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-bold text-cyan-800 ring-1 ring-cyan-200/70">
                      {pub.badge}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={pub.doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-900"
                      >
                        DOI
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      {pub.arxivUrl && (
                        <a
                          href={pub.arxivUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-900"
                        >
                          arXiv
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(pub.id, pub.bibtex)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          isCopied
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" />
                            {t.papersCopied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t.papersCopyBibtex}
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-slate-900">
                    {pub.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-600">{pub.authors}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pub.venue} ·{" "}
                    <span className="font-mono text-[11px] text-slate-600">DOI: {pub.doi}</span>
                  </p>

                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => toggleBibtex(pub.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-800 hover:text-cyan-950 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          {t.papersHideBibtex}
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          {t.papersShowBibtex}
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                        <code>{pub.bibtex}</code>
                      </pre>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {/* Open Dataset */}
          <section aria-label={t.papersDatasetTitle} className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Database className="h-3.5 w-3.5 text-emerald-700" />
              <span>{t.papersDatasetTitle}</span>
            </div>

            {datasets.map((pub) => {
              const isExpanded = Boolean(expandedIds[pub.id]);
              const isCopied = copiedId === pub.id;
              return (
                <article
                  key={pub.id}
                  className="rounded-xl border border-emerald-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                      {pub.badge}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={pub.doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        Zenodo DOI
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(pub.id, pub.bibtex)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          isCopied
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" />
                            {t.papersCopied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t.papersCopyBibtex}
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-slate-900">
                    {pub.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-600">{pub.authors}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pub.venue} ·{" "}
                    <span className="font-mono text-[11px] text-slate-600">DOI: {pub.doi}</span>
                  </p>

                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => toggleBibtex(pub.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          {t.papersHideBibtex}
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          {t.papersShowBibtex}
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                        <code>{pub.bibtex}</code>
                      </pre>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        </div>

        {/* Footer links */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-5 py-3.5 text-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={ALL_PUBLICATIONS_LINKS.publicationsPage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan-800 hover:text-cyan-950 hover:underline"
            >
              {t.papersAllPublications}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={ALL_PUBLICATIONS_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950 hover:underline"
            >
              {t.papersGithubRepo}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
          >
            {t.papersClose}
          </button>
        </div>
      </div>
    </div>
  );
}
