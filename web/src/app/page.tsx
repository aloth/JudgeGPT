import { Suspense } from "react";
import {
  getDb,
  withPublicDisplayFilter,
  type FragmentDoc,
  type PublicFragment,
} from "@/lib/mongodb";
import {
  VALID_LANGUAGES,
  type LangCode,
  cleanFragmentText,
  deterministicScore,
  getTodayUtcDate,
} from "@/lib/judgegpt";
import { JudgeQuizClient } from "@/components/JudgeQuizClient";

export const dynamic = "force-dynamic";

async function loadInitialDailyData(lang: LangCode) {
  const quizDate = getTodayUtcDate();
  try {
    const db = await getDb();
    const [participants, results, fragmentsCount, candidates] = await Promise.all([
      db.collection("participants").estimatedDocumentCount(),
      db.collection("results").estimatedDocumentCount(),
      db.collection("fragments").estimatedDocumentCount(),
      db
        .collection<FragmentDoc>("fragments")
        .find(
          withPublicDisplayFilter({
            ISOLanguage: lang,
            Content: { $type: "string", $ne: "" },
          }),
          {
            projection: {
              _id: 0,
              FragmentID: 1,
              Content: 1,
              Origin: 1,
              IsFake: 1,
              ISOLanguage: 1,
              Format: 1,
              Category: 1,
              Style: 1,
              CreationDate: 1,
            },
          }
        )
        .toArray(),
    ]);

    const seed = `judgegpt-daily:${quizDate}:${lang}`;
    const buckets: Record<string, FragmentDoc[]> = {
      human_real: [],
      human_fake: [],
      machine_real: [],
      machine_fake: [],
    };
    for (const doc of candidates) {
      if (typeof doc.Content !== "string" || doc.Content.trim().length < 40) continue;
      const key = `${doc.Origin === "Human" ? "human" : "machine"}_${doc.IsFake ? "fake" : "real"}`;
      buckets[key].push(doc);
    }
    const pick = (arr: FragmentDoc[], salt: string, n: number) =>
      [...arr]
        .sort((a, b) =>
          deterministicScore(`${seed}:${salt}`, a.FragmentID).localeCompare(
            deterministicScore(`${seed}:${salt}`, b.FragmentID)
          )
        )
        .slice(0, n);

    const selected: FragmentDoc[] = [];
    const seen = new Set<string>();
    const push = (list: FragmentDoc[]) => {
      for (const item of list) {
        if (!seen.has(item.FragmentID)) {
          seen.add(item.FragmentID);
          selected.push(item);
        }
      }
    };
    push(pick(buckets.human_real, "hr", 1));
    push(pick(buckets.human_fake, "hf", 1));
    if (selected.length < 2) {
      push(
        pick(
          [...buckets.human_real, ...buckets.human_fake].filter((c) => !seen.has(c.FragmentID)),
          "h_extra",
          2 - selected.length
        )
      );
    }
    push(pick(buckets.machine_real, "mr", 1));
    push(pick(buckets.machine_fake, "mf", 1));
    push(
      pick(
        candidates.filter(
          (c) => !seen.has(c.FragmentID) && typeof c.Content === "string" && c.Content.trim().length >= 40
        ),
        "wild",
        5
      )
    );

    const dailyFive: PublicFragment[] = selected
      .slice(0, 5)
      .sort((a, b) =>
        deterministicScore(`${seed}:order`, a.FragmentID).localeCompare(
          deterministicScore(`${seed}:order`, b.FragmentID)
        )
      )
      .map((doc) => ({
        FragmentID: doc.FragmentID,
        Content: cleanFragmentText(doc.Content),
        ISOLanguage: doc.ISOLanguage,
        Format: doc.Format || undefined,
        Category: doc.Category || undefined,
        Style: doc.Style || undefined,
        CreationDate: doc.CreationDate ? new Date(doc.CreationDate).toISOString() : null,
      }));

    return {
      stats: { participants, results, fragments: fragmentsCount },
      fragments: dailyFive,
      quizDate,
    };
  } catch (err) {
    console.error("Initial SSR load error:", err);
    return {
      stats: { participants: 612, results: 2861, fragments: 3278 },
      fragments: [] as PublicFragment[],
      quizDate,
    };
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawLang = String(sp.language || sp.lang || "en").toLowerCase();
  const lang: LangCode = (VALID_LANGUAGES as readonly string[]).includes(rawLang)
    ? (rawLang as LangCode)
    : "en";

  const { stats, fragments, quizDate } = await loadInitialDailyData(lang);

  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading JudgeGPT…</div>}>
      <JudgeQuizClient
        initialStats={stats}
        initialFragments={fragments}
        initialLang={lang}
        initialQuizDate={quizDate}
      />
    </Suspense>
  );
}
