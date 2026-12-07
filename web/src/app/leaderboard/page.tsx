import { Suspense } from "react";
import { LeaderboardClient } from "@/components/LeaderboardClient";

export const dynamic = "force-dynamic";

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading leaderboard…</div>}>
      <LeaderboardClient />
    </Suspense>
  );
}
