import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, type PlayerStatsDoc } from "@/lib/mongodb";
import {
  VALID_EDUCATION,
  VALID_GENDERS,
  VALID_LANGUAGES,
  VALID_RECRUITMENT_ROUTES,
  VALID_SUBSCRIPTIONS,
  getIsoWeekKey,
  isValidScaleScore,
  normalizeScaleScore,
  reduceQueryParams,
  sanitizeGeo,
} from "@/lib/judgegpt";

export const dynamic = "force-dynamic";

interface ParticipantBody {
  ParticipantID?: string;
  ISOLanguage?: string;
  Age?: number;
  Gender?: string;
  PoliticalView?: number;
  IsNativeSpeaker?: string;
  EducationLevel?: string;
  NewspaperSubscription?: number;
  FNewsExperience?: number;
  RecruitmentRoute?: string;
  QueryKeys?: Record<string, string | undefined>;
  IpCountry?: string;
  IpContinent?: string;
  PlayerTokenHash?: string;
  DisplayName?: string;
  Consent?: boolean;
  dryRun?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const body = (await request.json()) as ParticipantBody;
    const isDryRun =
      body.dryRun === true ||
      searchParams.get("demo") === "1" ||
      searchParams.get("dryRun") === "1";

    if (!body.Consent) {
      return NextResponse.json({ error: "Consent is required" }, { status: 400 });
    }

    const lang = (VALID_LANGUAGES as readonly string[]).includes(String(body.ISOLanguage))
      ? String(body.ISOLanguage)
      : "en";

    const age = Number(body.Age);
    if (!Number.isFinite(age) || age < 13 || age > 120) {
      return NextResponse.json({ error: "Valid Age (13-120) is required" }, { status: 400 });
    }

    if (!(VALID_GENDERS as readonly string[]).includes(String(body.Gender))) {
      return NextResponse.json({ error: "Valid Gender is required" }, { status: 400 });
    }

    if (!isValidScaleScore(body.PoliticalView)) {
      return NextResponse.json({ error: "Valid PoliticalView is required" }, { status: 400 });
    }

    if (body.IsNativeSpeaker !== "Yes" && body.IsNativeSpeaker !== "No") {
      return NextResponse.json({ error: "Valid IsNativeSpeaker is required" }, { status: 400 });
    }

    if (!(VALID_EDUCATION as readonly string[]).includes(String(body.EducationLevel))) {
      return NextResponse.json({ error: "Valid EducationLevel is required" }, { status: 400 });
    }

    const subs = Number(body.NewspaperSubscription);
    if (!(VALID_SUBSCRIPTIONS as readonly number[]).includes(subs)) {
      return NextResponse.json({ error: "Valid NewspaperSubscription is required" }, { status: 400 });
    }

    if (!isValidScaleScore(body.FNewsExperience)) {
      return NextResponse.json({ error: "Valid FNewsExperience is required" }, { status: 400 });
    }

    const participantId =
      typeof body.ParticipantID === "string" && body.ParticipantID.trim()
        ? body.ParticipantID.trim().slice(0, 64)
        : randomUUID().replace(/-/g, "");

    // Privacy-by-Design: strictly reduce to coarse RecruitmentRoute + country/continent only.
    // Raw IP, User-Agent, screen resolution, and raw query params are NEVER read or persisted.
    const recruitmentRoute = (VALID_RECRUITMENT_ROUTES as readonly string[]).includes(
      String(body.RecruitmentRoute)
    )
      ? String(body.RecruitmentRoute)
      : reduceQueryParams(body.QueryKeys);

    // Optional coarse geo from reverse-proxy country header (e.g. Cloudflare/Azure Front Door)
    // or explicit sanitized country/continent, NEVER raw IP.
    const headerCountry = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || "";
    const { IpCountry, IpContinent } = sanitizeGeo({
      country: body.IpCountry || headerCountry,
      continent: body.IpContinent || "",
    });

    const playerTokenHash =
      typeof body.PlayerTokenHash === "string" && /^[a-f0-9]{16,128}$/i.test(body.PlayerTokenHash)
        ? body.PlayerTokenHash.toLowerCase()
        : undefined;

    const cleanDisplayName =
      typeof body.DisplayName === "string" && body.DisplayName.trim()
        ? body.DisplayName.trim().replace(/[<>]/g, "").slice(0, 28)
        : undefined;

    // 100% compatible with v1 `participants` schema
    const participantDoc: Record<string, unknown> = {
      ParticipantID: participantId,
      ISOLanguage: lang,
      Age: age,
      Gender: body.Gender,
      PoliticalView: normalizeScaleScore(body.PoliticalView),
      IsNativeSpeaker: body.IsNativeSpeaker,
      EducationLevel: body.EducationLevel,
      NewspaperSubscription: subs,
      FNewsExperience: normalizeScaleScore(body.FNewsExperience),
      IpCountry,
      IpContinent,
      RecruitmentRoute: recruitmentRoute,
      AppVersion: "2.0.0",
      CreatedAt: new Date().toISOString(),
    };

    if (playerTokenHash) {
      participantDoc.PlayerTokenHash = playerTokenHash;
    }

    if (!isDryRun) {
      const db = await getDb();
      await db.collection("participants").updateOne(
        { ParticipantID: participantId },
        { $setOnInsert: participantDoc },
        { upsert: true }
      );

      if (playerTokenHash && cleanDisplayName) {
        const statsCol = db.collection<PlayerStatsDoc>("player_stats");
        const weekKey = getIsoWeekKey();
        await statsCol.updateOne(
          { PlayerTokenHash: playerTokenHash },
          {
            $set: {
              DisplayName: cleanDisplayName,
              ParticipantID: participantId,
              LastPlayedAt: new Date().toISOString(),
            },
            $setOnInsert: {
              PlayerTokenHash: playerTokenHash,
              TotalResponses: 0,
              TotalHMCorrect: 0,
              TotalLFCorrect: 0,
              TotalBothCorrect: 0,
              TotalPoints: 0,
              CurrentStreak: 0,
              BestStreak: 0,
              DailyQuizzesCompleted: [],
              Badges: [],
              WeeklyPoints: 0,
              WeeklyResponses: 0,
              WeeklyHMCorrect: 0,
              WeeklyLFCorrect: 0,
              WeekKey: weekKey,
            },
          },
          { upsert: true }
        );
      }
    }

    return NextResponse.json({
      ok: true,
      dryRun: isDryRun,
      ParticipantID: participantId,
      DisplayName: cleanDisplayName || null,
    });
  } catch (err) {
    console.error("POST /api/participants error:", err);
    return NextResponse.json(
      { error: "Failed to save participant profile" },
      { status: 500 }
    );
  }
}
