import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, type FragmentDoc, type PlayerStatsDoc } from "@/lib/mongodb";
import {
  computePoints,
  evaluateBadges,
  formatModelName,
  getIsoWeekKey,
  getTodayUtcDate,
  isValidScaleScore,
  normalizeScaleScore,
} from "@/lib/judgegpt";

export const dynamic = "force-dynamic";

interface SubmitResultBody {
  ParticipantID?: string;
  FragmentID?: string;
  HumanMachineScore?: number;
  LegitFakeScore?: number;
  TopicKnowledgeScore?: number;
  TimeToAnswer?: number;
  SessionCount?: number;
  ReportedAsBroken?: boolean;
  Mode?: string;
  QuizDate?: string | null;
  CurrentStreak?: number;
  PlayerTokenHash?: string;
  DisplayName?: string;
  CompletedDailyQuiz?: boolean;
  dryRun?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const body = (await request.json()) as SubmitResultBody;
    const isDryRun =
      body.dryRun === true ||
      searchParams.get("demo") === "1" ||
      searchParams.get("dryRun") === "1";

    const fragmentId = typeof body.FragmentID === "string" ? body.FragmentID.trim() : "";
    const participantId =
      typeof body.ParticipantID === "string" && body.ParticipantID.trim()
        ? body.ParticipantID.trim().slice(0, 64)
        : randomUUID().replace(/-/g, "");
    const reportedAsBroken = Boolean(body.ReportedAsBroken);

    if (!fragmentId) {
      return NextResponse.json({ error: "FragmentID is required" }, { status: 400 });
    }

    if (!reportedAsBroken) {
      if (
        !isValidScaleScore(body.HumanMachineScore) ||
        !isValidScaleScore(body.LegitFakeScore) ||
        !isValidScaleScore(body.TopicKnowledgeScore)
      ) {
        return NextResponse.json(
          { error: "Scores must be one of 0.0, 0.2, 0.4, 0.6, 0.8, 1.0" },
          { status: 400 }
        );
      }
    }

    const hmScore = isValidScaleScore(body.HumanMachineScore)
      ? normalizeScaleScore(body.HumanMachineScore)
      : 0.5;
    const lfScore = isValidScaleScore(body.LegitFakeScore)
      ? normalizeScaleScore(body.LegitFakeScore)
      : 0.5;
    const tkScore = isValidScaleScore(body.TopicKnowledgeScore)
      ? normalizeScaleScore(body.TopicKnowledgeScore)
      : 0.5;

    const timeToAnswer =
      typeof body.TimeToAnswer === "number" && body.TimeToAnswer > 0 && body.TimeToAnswer < 36000
        ? Math.round(body.TimeToAnswer * 1000) / 1000
        : 1.0;

    const sessionCount =
      typeof body.SessionCount === "number" && body.SessionCount >= 1
        ? Math.floor(body.SessionCount)
        : 1;

    const db = await getDb();
    const fragment = await db.collection<FragmentDoc>("fragments").findOne(
      { FragmentID: fragmentId },
      {
        projection: {
          _id: 0,
          FragmentID: 1,
          Origin: 1,
          IsFake: 1,
          MachineModel: 1,
          HumanOutlet: 1,
          HumanURL: 1,
          License: 1,
          LicenseURL: 1,
          Attribution: 1,
          Format: 1,
          Category: 1,
        },
      }
    );

    if (!fragment) {
      return NextResponse.json({ error: "Fragment not found" }, { status: 404 });
    }

    const origin = fragment.Origin === "Machine" ? "Machine" : "Human";
    const isFake = Boolean(fragment.IsFake);

    const hmCorrect = !reportedAsBroken && (hmScore >= 0.5) === (origin === "Machine");
    const lfCorrect = !reportedAsBroken && (lfScore >= 0.5) === isFake;

    const prevStreak =
      typeof body.CurrentStreak === "number" && body.CurrentStreak >= 0
        ? Math.floor(body.CurrentStreak)
        : 0;
    const newStreak = !reportedAsBroken && hmCorrect && lfCorrect ? prevStreak + 1 : 0;

    const pointsEarned = computePoints({
      hmCorrect,
      lfCorrect,
      hmScore,
      lfScore,
      newStreak,
      reportedAsBroken,
    });

    const mode = ["daily", "random", "challenge"].includes(String(body.Mode || ""))
      ? String(body.Mode)
      : "daily";
    const quizDate =
      typeof body.QuizDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.QuizDate)
        ? body.QuizDate
        : mode === "daily"
          ? getTodayUtcDate()
          : null;

    const resultId = randomUUID().replace(/-/g, "");
    const timestamp = new Date().toISOString().replace("Z", "");

    // 100% v1-compatible document + additive v2 fields
    const resultDoc = {
      ResultID: resultId,
      ParticipantID: participantId,
      FragmentID: fragmentId,
      HumanMachineScore: hmScore,
      LegitFakeScore: lfScore,
      TopicKnowledgeScore: tkScore,
      Timestamp: timestamp,
      TimeToAnswer: timeToAnswer,
      SessionCount: sessionCount,
      Origin: origin,
      IsFake: isFake,
      ReportedAsBroken: reportedAsBroken,
      // Additive v2 fields (ignored by v1 pandas scripts)
      Mode: mode,
      QuizDate: quizDate,
      PointsEarned: pointsEarned,
      StreakAtSubmission: newStreak,
      AppVersion: "2.0.0",
    };

    if (!isDryRun) {
      await db.collection("results").insertOne(resultDoc);

      // Update pseudonymous player_stats if PlayerTokenHash is provided
      const playerTokenHash =
        typeof body.PlayerTokenHash === "string" && /^[a-f0-9]{16,128}$/i.test(body.PlayerTokenHash)
          ? body.PlayerTokenHash.toLowerCase()
          : "";

      if (playerTokenHash && !reportedAsBroken) {
        const weekKey = getIsoWeekKey();
        const statsCol = db.collection<PlayerStatsDoc>("player_stats");
        const existing = await statsCol.findOne({ PlayerTokenHash: playerTokenHash });

        const cleanName =
          typeof body.DisplayName === "string" && body.DisplayName.trim()
            ? body.DisplayName.trim().slice(0, 28)
            : existing?.DisplayName || `Detector-${playerTokenHash.slice(0, 6).toUpperCase()}`;

        const sameWeek = existing?.WeekKey === weekKey;
        const totalResponses = (existing?.TotalResponses || 0) + 1;
        const totalHM = (existing?.TotalHMCorrect || 0) + (hmCorrect ? 1 : 0);
        const totalLF = (existing?.TotalLFCorrect || 0) + (lfCorrect ? 1 : 0);
        const totalBoth = (existing?.TotalBothCorrect || 0) + (hmCorrect && lfCorrect ? 1 : 0);
        const totalPoints = (existing?.TotalPoints || 0) + pointsEarned;
        const bestStreak = Math.max(existing?.BestStreak || 0, newStreak);

        const dailyDates = new Set(existing?.DailyQuizzesCompleted || []);
        if (body.CompletedDailyQuiz && quizDate) {
          dailyDates.add(quizDate);
        }

        const badges = evaluateBadges({
          totalResponses,
          hmAccuracy: totalResponses > 0 ? totalHM / totalResponses : 0,
          lfAccuracy: totalResponses > 0 ? totalLF / totalResponses : 0,
          bestStreak,
          dailyCompletedCount: dailyDates.size,
        });

        await statsCol.updateOne(
          { PlayerTokenHash: playerTokenHash },
          {
            $set: {
              PlayerTokenHash: playerTokenHash,
              DisplayName: cleanName,
              ParticipantID: participantId,
              TotalResponses: totalResponses,
              TotalHMCorrect: totalHM,
              TotalLFCorrect: totalLF,
              TotalBothCorrect: totalBoth,
              TotalPoints: totalPoints,
              CurrentStreak: newStreak,
              BestStreak: bestStreak,
              DailyQuizzesCompleted: Array.from(dailyDates).slice(-60),
              Badges: badges,
              LastPlayedAt: new Date().toISOString(),
              WeekKey: weekKey,
              WeeklyPoints: (sameWeek ? existing?.WeeklyPoints || 0 : 0) + pointsEarned,
              WeeklyResponses: (sameWeek ? existing?.WeeklyResponses || 0 : 0) + 1,
              WeeklyHMCorrect: (sameWeek ? existing?.WeeklyHMCorrect || 0 : 0) + (hmCorrect ? 1 : 0),
              WeeklyLFCorrect: (sameWeek ? existing?.WeeklyLFCorrect || 0 : 0) + (lfCorrect ? 1 : 0),
            },
          },
          { upsert: true }
        );
      }
    }

    // Compute live Crowd Comparison from `results` for this FragmentID
    const crowdAgg = await db
      .collection("results")
      .aggregate([
        { $match: { FragmentID: fragmentId, ReportedAsBroken: { $ne: true } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            hmCorrectCount: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      { $gte: ["$HumanMachineScore", 0.5] },
                      origin === "Machine",
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            lfCorrectCount: {
              $sum: {
                $cond: [
                  {
                    $eq: [{ $gte: ["$LegitFakeScore", 0.5] }, isFake],
                  },
                  1,
                  0,
                ],
              },
            },
            avgTime: { $avg: "$TimeToAnswer" },
          },
        },
      ])
      .toArray();

    const crowdRow = crowdAgg[0];
    const crowdTotal = crowdRow?.total || 0;
    const crowdStats = {
      totalJudgments: crowdTotal,
      hmAccuracyPct:
        crowdTotal > 0 ? Math.round((crowdRow.hmCorrectCount / crowdTotal) * 100) : null,
      lfAccuracyPct:
        crowdTotal > 0 ? Math.round((crowdRow.lfCorrectCount / crowdTotal) * 100) : null,
      avgTimeSec:
        crowdTotal > 0 && typeof crowdRow.avgTime === "number"
          ? Math.round(crowdRow.avgTime * 10) / 10
          : null,
    };

    const safeUrl =
      origin === "Human" &&
      typeof fragment.HumanURL === "string" &&
      /^https?:\/\//i.test(fragment.HumanURL.trim())
        ? fragment.HumanURL.trim()
        : "";

    const safeLicenseUrl =
      typeof fragment.LicenseURL === "string" &&
      /^https?:\/\//i.test(fragment.LicenseURL.trim())
        ? fragment.LicenseURL.trim()
        : "";

    const license =
      typeof fragment.License === "string" ? fragment.License.trim() : "";
    const attribution =
      typeof fragment.Attribution === "string" ? fragment.Attribution.trim() : "";

    return NextResponse.json({
      ok: true,
      dryRun: isDryRun,
      resultId,
      reveal: {
        fragmentId,
        origin,
        isFake,
        machineModelRaw: origin === "Machine" ? fragment.MachineModel || "" : "",
        machineModelFormatted:
          origin === "Machine" ? formatModelName(fragment.MachineModel) : "",
        humanOutlet: origin === "Human" ? fragment.HumanOutlet || "" : "",
        humanUrl: safeUrl,
        license,
        licenseUrl: safeLicenseUrl,
        attribution,
        hmCorrect,
        lfCorrect,
        pointsEarned,
        newStreak,
        reportedAsBroken,
        crowd: crowdStats,
      },
    });
  } catch (err) {
    console.error("POST /api/results error:", err);
    return NextResponse.json(
      { error: "Failed to record judgment" },
      { status: 500 }
    );
  }
}
