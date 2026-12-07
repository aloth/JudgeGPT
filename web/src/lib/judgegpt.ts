export const VALID_LANGUAGES = ["en", "de", "fr", "es"] as const;
export type LangCode = (typeof VALID_LANGUAGES)[number];

export const VALID_SCORES = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0] as const;

export const VALID_GENDERS = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
] as const;

export const VALID_EDUCATION = [
  "None",
  "High School",
  "Apprenticeship",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctoral Degree",
] as const;

export const VALID_SUBSCRIPTIONS = [0.0, 1.0, 2.0, 3.0] as const;

export const VALID_RECRUITMENT_ROUTES = [
  "direct",
  "age-restricted",
  "challenge-link",
  "campaign",
  "language-preset",
  "other",
] as const;

export type RecruitmentRoute = (typeof VALID_RECRUITMENT_ROUTES)[number];

/**
 * Privacy-by-Design: mirrors app.py `reduce_query_params`.
 * Raw query parameters are NEVER persisted.
 */
export function reduceQueryParams(
  params: Record<string, string | undefined> | null | undefined
): RecruitmentRoute {
  if (!params) return "direct";
  const keys = Object.keys(params).filter((k) => params[k] !== undefined && params[k] !== "");
  if (keys.length === 0) return "direct";
  if ("min_age" in params || "max_age" in params) return "age-restricted";
  if ("challenge" in params) return "challenge-link";
  if ("source" in params || "utm_source" in params) return "campaign";
  if ("language" in params || "lang" in params) return "language-preset";
  return "other";
}

/**
 * Privacy-by-Design: accept only coarse country & continent strings (never IP, city, lat/lon, UA).
 */
export function sanitizeGeo(input?: { country?: unknown; continent?: unknown }): {
  IpCountry: string;
  IpContinent: string;
} {
  const clean = (v: unknown, maxLen: number): string => {
    if (typeof v !== "string") return "";
    return v.trim().replace(/[^\p{L}\p{N}\s\-']/gu, "").slice(0, maxLen);
  };
  return {
    IpCountry: clean(input?.country, 64),
    IpContinent: clean(input?.continent, 32),
  };
}

/**
 * Validate 7-point 0..1 scale values (excluding 0.5 placeholder).
 */
export function isValidScaleScore(val: unknown): val is number {
  if (typeof val !== "number" || Number.isNaN(val)) return false;
  return VALID_SCORES.some((s) => Math.abs(s - val) < 1e-6);
}

export function normalizeScaleScore(val: number): number {
  const found = VALID_SCORES.find((s) => Math.abs(s - val) < 1e-6);
  return found ?? val;
}

/**
 * Format MachineModel names nicely, e.g.
 * "openai_gpt-5.2" -> "GPT-5.2 (OpenAI)"
 * "openai_gpt-4o_2024-08-06" -> "GPT-4o (OpenAI)"
 * "anthropic_claude-opus-4-6" -> "Claude Opus 4.6 (Anthropic)"
 */
export function formatModelName(raw?: string | null): string {
  if (!raw || !raw.trim()) return "";
  const trimmed = raw.trim();
  const providerMap: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
    google: "Google",
    meta: "Meta",
    mistralai: "Mistral AI",
    microsoft: "Microsoft",
    deepseek: "DeepSeek",
    cohere: "Cohere",
    xai: "xAI",
  };

  const parts = trimmed.split("_");
  if (parts.length >= 2) {
    const providerKey = parts[0].toLowerCase();
    const provider = providerMap[providerKey] || parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    let modelSlug = parts[1];
    // Strip trailing date suffix if parts[2] is a date like 2024-08-06
    if (parts.length >= 3 && !/^\d{4}-\d{2}-\d{2}$/.test(parts[2])) {
      modelSlug = parts.slice(1).join(" ");
    }

    const formattedModel = modelSlug
      .replace(/^gpt-/i, "GPT-")
      .replace(/^claude-/i, "Claude ")
      .replace(/^gemini-/i, "Gemini ")
      .replace(/^gemma-/i, "Gemma ")
      .replace(/^llama-/i, "Llama ")
      .replace(/^mistral-/i, "Mistral ")
      .replace(/^phi-/i, "Phi-")
      .replace(/-(\d+)-(\d+)$/, " $1.$2")
      .replace(/\b(\w)/g, (m, c, offset) => {
        if (offset === 0) return m.toUpperCase();
        return m;
      });

    return `${formattedModel} (${provider})`;
  }
  return trimmed;
}

/**
 * Base64url Challenge Token — 100% compatible with JudgeGPT v1 app.py encode_challenge / decode_challenge.
 * Format: {"f":["fragId1",...],"s":80.0,"hm":80,"lf":80,"n":5,"st":3,"m":"daily"}
 */
export interface ChallengePayload {
  f: string[];
  s?: number;
  hm?: number;
  lf?: number;
  n?: number;
  st?: number;
  m?: string;
  lang?: string;
}

export function encodeChallengeToken(payload: ChallengePayload): string {
  const clean: ChallengePayload = {
    f: payload.f.slice(0, 10),
  };
  if (typeof payload.s === "number") clean.s = Math.round(payload.s * 10) / 10;
  if (typeof payload.hm === "number") clean.hm = Math.round(payload.hm);
  if (typeof payload.lf === "number") clean.lf = Math.round(payload.lf);
  if (typeof payload.n === "number") clean.n = Math.round(payload.n);
  if (typeof payload.st === "number") clean.st = Math.round(payload.st);
  if (payload.m) clean.m = payload.m;
  if (payload.lang) clean.lang = payload.lang;

  const json = JSON.stringify(clean);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeChallengeToken(token: string): ChallengePayload | null {
  try {
    if (!token || token.length > 2048) return null;
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) b64 += "=";
    let jsonStr: string;
    if (typeof Buffer !== "undefined") {
      jsonStr = Buffer.from(b64, "base64").toString("utf8");
    } else {
      jsonStr = decodeURIComponent(escape(atob(b64)));
    }
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object") return null;
    const f = Array.isArray(parsed.f)
      ? parsed.f.filter((x: unknown): x is string => typeof x === "string" && x.length > 0).slice(0, 20)
      : [];
    return {
      f,
      s: typeof parsed.s === "number" ? parsed.s : undefined,
      hm: typeof parsed.hm === "number" ? parsed.hm : undefined,
      lf: typeof parsed.lf === "number" ? parsed.lf : undefined,
      n: typeof parsed.n === "number" ? parsed.n : undefined,
      st: typeof parsed.st === "number" ? parsed.st : undefined,
      m: typeof parsed.m === "string" ? parsed.m : undefined,
      lang: typeof parsed.lang === "string" ? parsed.lang : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Deterministic daily seed hash for selecting the exact same 5 curated fragments
 * for everyone playing on a given YYYY-MM-DD + language.
 */
export function getTodayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

/**
 * Pure deterministic hash (FNV-1a 64-bit splitmix) that works identically in
 * Node.js, Edge, and browser runtimes with zero Node-only imports.
 */
export function deterministicScore(seed: string, id: string): string {
  const input = `${seed}:${id}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((h1 >>> 0) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x85ebca6b);
  h1 ^= h1 >>> 13;
  h2 ^= h2 >>> 16;
  h2 = Math.imul(h2, 0xc2b2ae35);
  h2 ^= h2 >>> 16;
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

/**
 * Compute points earned for a single judgment.
 * - +50 pts for correct Human/Machine axis (+15 confidence bonus if strongly right: 0.0 or 1.0)
 * - +50 pts for correct Legit/Fake axis (+15 confidence bonus if strongly right)
 * - +25 pts double-accuracy synergy bonus if both correct
 * - +10 * min(streak, 5) streak bonus
 */
export function computePoints(params: {
  hmCorrect: boolean;
  lfCorrect: boolean;
  hmScore: number;
  lfScore: number;
  newStreak: number;
  reportedAsBroken: boolean;
}): number {
  if (params.reportedAsBroken) return 0;
  let pts = 0;
  if (params.hmCorrect) {
    pts += 50;
    if (params.hmScore === 0 || params.hmScore === 1) pts += 15;
  }
  if (params.lfCorrect) {
    pts += 50;
    if (params.lfScore === 0 || params.lfScore === 1) pts += 15;
  }
  if (params.hmCorrect && params.lfCorrect) {
    pts += 25;
    pts += Math.min(params.newStreak, 5) * 10;
  }
  return pts;
}

export interface BadgeDef {
  id: string;
  icon: string;
  labelKey: string;
  descKey: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: "first_5", icon: "award", labelKey: "badge_first5", descKey: "badge_first5_desc" },
  { id: "sharp_eye", icon: "eye", labelKey: "badge_sharpeye", descKey: "badge_sharpeye_desc" },
  { id: "streak_3", icon: "flame", labelKey: "badge_streak3", descKey: "badge_streak3_desc" },
  { id: "daily_challenger", icon: "calendar", labelKey: "badge_daily", descKey: "badge_daily_desc" },
];

export function evaluateBadges(stats: {
  totalResponses: number;
  hmAccuracy: number;
  lfAccuracy: number;
  bestStreak: number;
  dailyCompletedCount: number;
}): string[] {
  const earned: string[] = [];
  if (stats.totalResponses >= 5) earned.push("first_5");
  if (stats.totalResponses >= 5 && (stats.hmAccuracy + stats.lfAccuracy) / 2 >= 0.8) {
    earned.push("sharp_eye");
  }
  if (stats.bestStreak >= 3) earned.push("streak_3");
  if (stats.dailyCompletedCount >= 1) earned.push("daily_challenger");
  return earned;
}

/**
 * Cleanly strip odd wrapping quotes or whitespace artifacts from corpus fragments.
 */
export function cleanFragmentText(raw: unknown): string {
  if (typeof raw !== "string" || !raw) return "";
  let s = raw
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    const inner = s.slice(1, -1).trim();
    if (inner.length > 20) s = inner;
  }
  return s;
}
