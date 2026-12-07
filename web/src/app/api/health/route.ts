import { NextResponse } from "next/server";
import {
  getDb,
  getLicensedHumanFilter,
  getPublicDisplayFilter,
  includeLegacyHumanFragments,
} from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    const fragmentsCol = db.collection("fragments");

    const [
      participants,
      results,
      fragments,
      eligiblePublicFragments,
      licensedHumanFragments,
      totalHumanFragments,
    ] = await Promise.all([
      db.collection("participants").estimatedDocumentCount(),
      db.collection("results").estimatedDocumentCount(),
      fragmentsCol.estimatedDocumentCount(),
      fragmentsCol.countDocuments(getPublicDisplayFilter()),
      fragmentsCol.countDocuments(getLicensedHumanFilter()),
      fragmentsCol.countDocuments({ Origin: "Human" }),
    ]);

    const legacyIncluded = includeLegacyHumanFragments();
    const excludedLegacyHumanFragments = legacyIncluded
      ? 0
      : Math.max(0, totalHumanFragments - licensedHumanFragments);

    return NextResponse.json({
      ok: true,
      db: "connected",
      counts: {
        participants,
        results,
        fragments,
      },
      corpusCompliance: {
        includeLegacyHuman: legacyIncluded,
        eligiblePublicFragments,
        licensedHumanFragments,
        excludedLegacyHumanFragments,
      },
    });
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json(
      { ok: false, db: "error", error: "Database connection failed" },
      { status: 503 }
    );
  }
}
