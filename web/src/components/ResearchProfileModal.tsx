"use client";

import { useState } from "react";
import { X, ShieldCheck, CheckCircle2, Lock } from "lucide-react";
import {
  VALID_EDUCATION,
  VALID_GENDERS,
  VALID_SCORES,
  VALID_SUBSCRIPTIONS,
  type LangCode,
  type RecruitmentRoute,
} from "@/lib/judgegpt";
import { getTranslations } from "@/lib/i18n";

interface ResearchProfileModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  participantId: string;
  playerTokenHash: string;
  initialDisplayName: string;
  recruitmentRoute: RecruitmentRoute;
  demoMode: boolean;
  onSaved: (displayName: string) => void;
}

export function ResearchProfileModal({
  open,
  onClose,
  lang,
  participantId,
  playerTokenHash,
  initialDisplayName,
  recruitmentRoute,
  demoMode,
  onSaved,
}: ResearchProfileModalProps) {
  const t = getTranslations(lang);

  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [age, setAge] = useState<string>("32");
  const [gender, setGender] = useState<string>("");
  const [political, setPolitical] = useState<number | null>(null);
  const [nativeSpeaker, setNativeSpeaker] = useState<string>("");
  const [education, setEducation] = useState<string>("");
  const [subs, setSubs] = useState<number | null>(null);
  const [fnewsExp, setFnewsExp] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 120) {
      setError("Please enter a valid age (13–120).");
      return;
    }
    if (!gender || political === null || !nativeSpeaker || !education || subs === null || fnewsExp === null) {
      setError("Please complete all research fields before saving.");
      return;
    }
    if (!consent) {
      setError("Please confirm research consent to submit.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(demoMode ? "/api/participants?demo=1" : "/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ParticipantID: participantId,
          ISOLanguage: lang,
          Age: parsedAge,
          Gender: gender,
          PoliticalView: political,
          IsNativeSpeaker: nativeSpeaker,
          EducationLevel: education,
          NewspaperSubscription: subs,
          FNewsExperience: fnewsExp,
          RecruitmentRoute: recruitmentRoute,
          PlayerTokenHash: playerTokenHash,
          DisplayName: displayName.trim() || undefined,
          Consent: consent,
          dryRun: demoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save profile.");
      } else {
        setSuccess(true);
        onSaved(displayName.trim());
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 900);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{t.profileModalTitle}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.profileModalSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <p className="mt-3 text-base font-bold text-slate-900">{t.profileSaved}</p>
            </div>
          ) : (
            <>
              {/* Display Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  {t.profileDisplayName}
                </label>
                <input
                  type="text"
                  maxLength={28}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.profileDisplayNameHint}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Age & Gender */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t.profileAge}
                  </label>
                  <input
                    type="number"
                    min={13}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t.profileGender}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none"
                  >
                    <option value="">—</option>
                    {VALID_GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {t.genders[g] || g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Native Speaker & Education */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t.profileNative}
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(["Yes", "No"] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setNativeSpeaker(opt)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                          nativeSpeaker === opt
                            ? "border-cyan-700 bg-cyan-700 text-white shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {opt === "Yes" ? t.yes : t.no}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t.profileEducation}
                  </label>
                  <select
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none"
                  >
                    <option value="">—</option>
                    {VALID_EDUCATION.map((ed) => (
                      <option key={ed} value={ed}>
                        {t.educations[ed] || ed}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Political View */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  {t.profilePolitical}
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {VALID_SCORES.map((val, i) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPolitical(val)}
                      className={`rounded-lg border px-2 py-2 text-[11px] font-semibold leading-tight transition-all cursor-pointer ${
                        political === val
                          ? "border-cyan-700 bg-cyan-700 text-white shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {t.politicalOptions[i]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subscriptions */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  {t.profileSubs}
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {VALID_SUBSCRIPTIONS.map((val, i) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSubs(val)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        subs === val
                          ? "border-cyan-700 bg-cyan-700 text-white shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {t.subOptions[i]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fake News Experience */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  {t.profileFNewsExp}
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {VALID_SCORES.map((val, i) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFnewsExp(val)}
                      className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold leading-tight transition-all cursor-pointer ${
                        fnewsExp === val
                          ? "border-cyan-700 bg-cyan-700 text-white shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {t.fnewsOptions[i]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Consent */}
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-cyan-700"
                />
                <span className="text-xs font-medium text-slate-700">{t.profileConsent}</span>
              </label>

              <div className="flex items-start gap-2 rounded-lg bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>{t.profilePrivacyNote}</span>
              </div>

              {error && (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {t.profileSkip}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-cyan-800 disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {saving ? "…" : t.profileSubmit}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
