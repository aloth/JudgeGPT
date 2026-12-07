import { NextRequest, NextResponse } from "next/server";
import { getDb, type PlayerStatsDoc } from "@/lib/mongodb";
import { evaluateBadges, getIsoWeekKey } from "@/lib/judgegpt";

export const dynamic = "force-dynamic";

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  points: number;
  accuracyPct: number;
  hmAccuracyPct: number;
  lfAccuracyPct: number;
  bestStreak: number;
  responses: number;
  badges: string[];
  isLegacy?: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") || 20), 5), 50);

    const db = await getDb();
    const weekKey = getIsoWeekKey();

    const [participantsCount, resultsCount, fragmentsCount, statsDocs] = await Promise.all([
      db.collection("participants").estimatedDocumentCount(),
      db.collection("results").estimatedDocumentCount(),
      db.collection("fragments").estimatedDocumentCount(),
      db
        .collection<PlayerStatsDoc>("player_stats")
        .find({ TotalResponses: { $gte: 1 } }, { projection: { _id: 0 } })
        .sort({ TotalPoints: -1 })
        .limit(100)
        .toArray(),
    ]);

    let allTime: LeaderboardEntry[] = [];
    let weekly: LeaderboardEntry[] = [];

    if (statsDocs.length > 0) {
      allTime = statsDocs
        .sort((a, b) => b.TotalPoints - a.TotalPoints)
        .slice(0, limit)
        .map((doc, idx) => {
          const n = Math.max(doc.TotalResponses, 1);
          const hm = Math.round((doc.TotalHMCorrect / n) * 100);
          const lf = Math.round((doc.TotalLFCorrect / n) * 100);
          return {
            rank: idx + 1,
            displayName: doc.DisplayName || `Detector-${doc.PlayerTokenHash.slice(0, 6).toUpperCase()}`,
            points: doc.TotalPoints,
            accuracyPct: Math.round((hm + lf) / 2),
            hmAccuracyPct: hm,
            lfAccuracyPct: lf,
            bestStreak: doc.BestStreak || 0,
            responses: doc.TotalResponses,
            badges: doc.Badges || [],
          };
        });

      weekly = statsDocs
        .filter((d) => d.WeekKey === weekKey && (d.WeeklyResponses || 0) > 0)
        .sort((a, b) => (b.WeeklyPoints || 0) - (a.WeeklyPoints || 0))
        .slice(0, limit)
        .map((doc, idx) => {
          const n = Math.max(doc.WeeklyResponses || 1, 1);
          const hm = Math.round(((doc.WeeklyHMCorrect || 0) / n) * 100);
          const lf = Math.round(((doc.WeeklyLFCorrect || 0) / n) * 100);
          return {
            rank: idx + 1,
            displayName: doc.DisplayName || `Detector-${doc.PlayerTokenHash.slice(0, 6).toUpperCase()}`,
            points: doc.WeeklyPoints || 0,
            accuracyPct: Math.round((hm + lf) / 2),
            hmAccuracyPct: hm,
            lfAccuracyPct: lf,
            bestStreak: doc.BestStreak || 0,
            responses: doc.WeeklyResponses || 0,
            badges: doc.Badges || [],
          };
        });
    }

    // Graceful fallback: live pseudonymous aggregation from `results` if player_stats has < 5 players
    if (allTime.length < 5) {
      const legacyAgg = await db
        .collection("results")
        .aggregate([
          { $match: { ReportedAsBroken: { $ne: true } } },
          {
            $project: {
              ParticipantID: 1,
              hmOk: {
                $cond: [
                  {
                    $eq: [
                      { $gte: ["$HumanMachineScore", 0.5] },
                      { $eq: ["$Origin", "Machine"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
              lfOk: {
                $cond: [
                  {
                    $eq: [{ $gte: ["$LegitFakeScore", 0.5] }, { $eq: ["$IsFake", true] }],
                  },
                  1,
                  0,
                ],
              },
            },
          },
          {
            $group: {
              _id: "$ParticipantID",
              responses: { $sum: 1 },
              hmCorrect: { $sum: "$hmOk" },
              lfCorrect: { $sum: "$lfOk" },
              bothCorrect: {
                $sum: { $cond: [{ $and: [{ $eq: ["$hmOk", 1] }, { $eq: ["$lfOk", 1] }] }, 1, 0] },
              },
            },
          },
          { $match: { responses: { $gte: 5 } } },
          {
            $addFields: {
              points: {
                $add: [
                  { $multiply: ["$hmCorrect", 50] },
                  { $multiply: ["$lfCorrect", 50] },
                  { $multiply: ["$bothCorrect", 25] },
                ],
              },
            },
          },
          { $sort: { points: -1 } },
          { $limit: limit },
        ])
        .toArray();

      const existingNames = new Set(allTime.map((e) => e.displayName));
      const fallbackEntries: LeaderboardEntry[] = [];
      for (const row of legacyAgg) {
        const pid = String(row._id || "anon");
        const alias = `Researcher-${pid.slice(0, 4).toUpperCase()}`;
        if (existingNames.has(alias)) continue;
        const n = Math.max(row.responses || 1, 1);
        const hm = Math.round(((row.hmCorrect || 0) / n) * 100);
        const lf = Math.round(((row.lfCorrect || 0) / n) * 100);
        const estStreak = Math.min(row.bothCorrect || 0, Math.max(1, Math.round((row.bothCorrect || 0) / 2)));
        const badges = evaluateBadges({
          totalResponses: n,
          hmAccuracy: (row.hmCorrect || 0) / n,
          lfAccuracy: (row.lfCorrect || 0) / n,
          bestStreak: estStreak,
          dailyCompletedCount: 0,
        });
        fallbackEntries.push({
          rank: 0,
          displayName: alias,
          points: row.points || 0,
          accuracyPct: Math.round((hm + lf) / 2),
          hmAccuracyPct: hm,
          lfAccuracyPct: lf,
          bestStreak: estStreak,
          responses: n,
          badges,
          isLegacy: true,
        });
      }

      const merged = [...allTime, ...fallbackEntries]
        .sort((a, b) => b.points - a.points)
        .slice(0, limit)
        .map((e, i) => ({ ...e, rank: i + 1 }));
      allTime = merged;
    }

    if (weekly.length === 0) {
      // Show top recent players or top all-time slice labeled clearly for weekly view
      const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
      const recentAgg = await db
        .collection("results")
        .aggregate([
          { $match: { ReportedAsBroken: { $ne: true }, Timestamp: { $gte: sevenDaysAgo } } },
          {
            $project: {
              ParticipantID: 1,
              hmOk: {
                $cond: [
                  {
                    $eq: [
                      { $gte: ["$HumanMachineScore", 0.5] },
                      { $eq: ["$Origin", "Machine"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
              lfOk: {
                $cond: [
                  {
                    $eq: [{ $gte: ["$LegitFakeScore", 0.5] }, { $eq: ["$IsFake", true] }],
                  },
                  1,
                  0,
                ],
              },
            },
          },
          {
            $group: {
              _id: "$ParticipantID",
              responses: { $sum: 1 },
              hmCorrect: { $sum: "$hmOk" },
              lfCorrect: { $sum: "$lfOk" },
              bothCorrect: {
                $sum: { $cond: [{ $and: [{ $eq: ["$hmOk", 1] }, { $eq: ["$lfOk", 1] }] }, 1, 0] },
              },
            },
          },
          {
            $addFields: {
              points: {
                $add: [
                  { $multiply: ["$hmCorrect", 50] },
                  { $multiply: ["$lfCorrect", 50] },
                  { $multiply: ["$bothCorrect", 25] },
                ],
              },
            },
          },
          { $sort: { points: -1 } },
          { $limit: limit },
        ])
        .toArray();

      weekly = recentAgg.map((row, idx) => {
        const pid = String(row._id || "anon");
        const n = Math.max(row.responses || 1, 1);
        const hm = Math.round(((row.hmCorrect || 0) / n) * 100);
        const lf = Math.round(((row.lfCorrect || 0) / n) * 100);
        return {
          rank: idx + 1,
          displayName: `Detector-${pid.slice(0, 4).toUpperCase()}`,
          points: row.points || 0,
          accuracyPct: Math.round((hm + lf) / 2),
          hmAccuracyPct: hm,
          lfAccuracyPct: lf,
          bestStreak: Math.min(row.bothCorrect || 0, 5),
          responses: n,
          badges: evaluateBadges({
            totalResponses: n,
            hmAccuracy: (row.hmCorrect || 0) / n,
            lfAccuracy: (row.lfCorrect || 0) / n,
            bestStreak: Math.min(row.bothCorrect || 0, 5),
            dailyCompletedCount: 0,
          }),
          isLegacy: true,
        };
      });
    }

    // Global baseline accuracy from results
    const globalAgg = await db
      .collection("results")
      .aggregate([
        { $match: { ReportedAsBroken: { $ne: true } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            hmOk: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      { $gte: ["$HumanMachineScore", 0.5] },
                      { $eq: ["$Origin", "Machine"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            lfOk: {
              $sum: {
                $cond: [
                  {
                    $eq: [{ $gte: ["$LegitFakeScore", 0.5] }, { $eq: ["$IsFake", true] }],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray();

    const g = globalAgg[0];
    const globalBenchmarks = g?.total
      ? {
          hmAccuracyPct: Math.round((g.hmOk / g.total) * 100),
          lfAccuracyPct: Math.round((g.lfOk / g.total) * 100),
        }
      : { hmAccuracyPct: 58, lfAccuracyPct: 62 };

    return NextResponse.json({
      weekKey,
      counts: {
        participants: participantsCount,
        results: resultsCount,
        fragments: fragmentsCount,
      },
      globalBenchmarks,
      weekly,
      allTime,
    });
  } catch (err) {
    console.error("GET /api/leaderboard error:", err);
    return NextResponse.json(
      { error: "Failed to load leaderboard" },
      { status: 500 }
    );
  }
}
