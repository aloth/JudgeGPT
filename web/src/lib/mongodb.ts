import { MongoClient, Db, ServerApiVersion } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _judgeGptMongoPromise: Promise<MongoClient> | undefined;
}

const DB_NAME = process.env.MONGODB_DB || "realorfake";

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!global._judgeGptMongoPromise) {
    const client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: false,
        deprecationErrors: false,
      },
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    global._judgeGptMongoPromise = client.connect();
  }
  return global._judgeGptMongoPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(DB_NAME);
}

export interface FragmentDoc {
  FragmentID: string;
  Content: string;
  Origin: "Human" | "Machine";
  ISOLanguage: "en" | "de" | "fr" | "es";
  IsFake: boolean;
  CreationDate?: Date | string;
  HumanOutlet?: string;
  HumanURL?: string;
  MachineModel?: string;
  MachinePrompt?: string;
  Format?: string;
  Style?: string;
  Category?: string;
  SeedPhrase?: string;
  // Open-license & copyright compliance metadata
  License?: string;
  LicenseURL?: string;
  Attribution?: string;
  PublicDisplayAllowed?: boolean;
}

export const APPROVED_LICENSE_REGEX = /CC\s*BY|CC0|Public Domain|\bPD\b/i;

/**
 * Copyright-compliant public display filter for `realorfake.fragments`.
 *
 * By default (`JUDGEGPT_INCLUDE_LEGACY_HUMAN !== "true"`):
 *  - All `Origin: "Machine"` fragments are eligible (synthetic AI text).
 *  - `Origin: "Human"` fragments are eligible ONLY if explicitly cleared via
 *    `PublicDisplayAllowed: true` OR an approved open `License` (CC BY / CC0 / Public Domain / PD).
 *
 * Legacy Human fragments without verified open-license metadata remain safely
 * stored in MongoDB for academic reproducibility and are excluded from public
 * quiz rotation unless explicitly opted in.
 */
export function includeLegacyHumanFragments(): boolean {
  return process.env.JUDGEGPT_INCLUDE_LEGACY_HUMAN === "true";
}

export function getLicensedHumanFilter(): Record<string, unknown> {
  return {
    Origin: "Human",
    $or: [
      { PublicDisplayAllowed: true },
      { License: { $regex: APPROVED_LICENSE_REGEX } },
    ],
  };
}

export function getPublicDisplayFilter(): Record<string, unknown> {
  if (includeLegacyHumanFragments()) {
    return {};
  }
  return {
    $or: [
      { Origin: "Machine" },
      getLicensedHumanFilter(),
    ],
  };
}

export function withPublicDisplayFilter(
  baseQuery: Record<string, unknown>
): Record<string, unknown> {
  const compliance = getPublicDisplayFilter();
  if (Object.keys(compliance).length === 0) {
    return baseQuery;
  }
  if (Object.keys(baseQuery).length === 0) {
    return compliance;
  }
  return { $and: [baseQuery, compliance] };
}

export interface PublicFragment {
  FragmentID: string;
  Content: string;
  ISOLanguage: string;
  Format?: string;
  Category?: string;
  Style?: string;
  CreationDate?: string | null;
}

export interface PlayerStatsDoc {
  PlayerTokenHash: string;
  DisplayName: string;
  ParticipantID?: string;
  TotalResponses: number;
  TotalHMCorrect: number;
  TotalLFCorrect: number;
  TotalBothCorrect: number;
  TotalPoints: number;
  CurrentStreak: number;
  BestStreak: number;
  DailyQuizzesCompleted: string[];
  Badges: string[];
  LastPlayedAt: string;
  WeeklyPoints: number;
  WeeklyResponses: number;
  WeeklyHMCorrect: number;
  WeeklyLFCorrect: number;
  WeekKey: string;
}
