"use client";

import type { LangCode } from "./judgegpt";

export interface LocalPlayerState {
  participantId: string;
  playerTokenHash: string;
  displayName: string;
  profileSubmitted: boolean;
  lang: LangCode;
  sessionCount: number;
  totalResponses: number;
  totalHMCorrect: number;
  totalLFCorrect: number;
  totalBothCorrect: number;
  totalPoints: number;
  currentStreak: number;
  bestStreak: number;
  dailyCompletedDates: string[];
}

const STORAGE_KEY = "judgegpt_v2_player";

function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback deterministic hex if subtle crypto unavailable
  return randomHex(32);
}

export function createDefaultState(lang: LangCode = "en"): LocalPlayerState {
  return {
    participantId: randomHex(16),
    playerTokenHash: randomHex(32),
    displayName: "",
    profileSubmitted: false,
    lang,
    sessionCount: 1,
    totalResponses: 0,
    totalHMCorrect: 0,
    totalLFCorrect: 0,
    totalBothCorrect: 0,
    totalPoints: 0,
    currentStreak: 0,
    bestStreak: 0,
    dailyCompletedDates: [],
  };
}

export function loadLocalPlayerState(): LocalPlayerState {
  if (typeof window === "undefined") return createDefaultState("en");
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultState("en");
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      // Upgrade token to SHA-256 asynchronously
      sha256Hex(`judgegpt-v2:${fresh.participantId}:${randomHex(16)}`).then((hash) => {
        const cur = loadLocalPlayerState();
        cur.playerTokenHash = hash;
        saveLocalPlayerState(cur);
      });
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<LocalPlayerState>;
    return {
      ...createDefaultState((parsed.lang as LangCode) || "en"),
      ...parsed,
    };
  } catch {
    return createDefaultState("en");
  }
}

export function saveLocalPlayerState(state: LocalPlayerState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private mode errors
  }
}
