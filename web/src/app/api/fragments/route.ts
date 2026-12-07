import { NextRequest, NextResponse } from "next/server";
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
  decodeChallengeToken,
  deterministicScore,
  getTodayUtcDate,
} from "@/lib/judgegpt";

export const dynamic = "force-dynamic";

function toPublicFragment(doc: FragmentDoc): PublicFragment {
  return {
    FragmentID: doc.FragmentID,
    Content: cleanFragmentText(doc.Content),
    ISOLanguage: doc.ISOLanguage,
    Format: doc.Format || undefined,
    Category: doc.Category || undefined,
    Style: doc.Style || undefined,
    CreationDate: doc.CreationDate ? new Date(doc.CreationDate).toISOString() : null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = (searchParams.get("mode") || "daily").toLowerCase();
    const rawLang = (searchParams.get("lang") || "en").toLowerCase();
    const lang: LangCode = (VALID_LANGUAGES as readonly string[]).includes(rawLang)
      ? (rawLang as LangCode)
      : "en";
    const category = (searchParams.get("category") || "all").toLowerCase();
    const challengeToken = searchParams.get("challenge") || "";
    const count = Math.min(Math.max(Number(searchParams.get("count") || 5), 1), 20);
    const excludeParam = searchParams.get("exclude") || "";
    const excludeIds = excludeParam
      ? excludeParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 100)
      : [];

    const db = await getDb();
    const col = db.collection<FragmentDoc>("fragments");

    // 1. Challenge mode (v1 & v2 compatible Base64url token)
    if (mode === "challenge" || challengeToken) {
      const payload = decodeChallengeToken(challengeToken);
      if (payload && payload.f.length > 0) {
        const docs = await col
          .find(
            withPublicDisplayFilter({ FragmentID: { $in: payload.f } }),
            {
              projection: {
                _id: 0,
                FragmentID: 1,
                Content: 1,
                ISOLanguage: 1,
                Format: 1,
                Category: 1,
                Style: 1,
                CreationDate: 1,
              },
            }
          )
          .toArray();
        const byId = new Map(docs.map((d) => [d.FragmentID, d]));
        const ordered = payload.f
          .map((id) => byId.get(id))
          .filter((d): d is NonNullable<typeof d> => Boolean(d))
          .map(toPublicFragment);

        if (ordered.length > 0) {
          return NextResponse.json({
            mode: "challenge",
            lang: ordered[0].ISOLanguage || lang,
            creatorScore: payload.s ?? null,
            fragments: ordered,
          });
        }
      }
    }

    // 2. Daily News Quiz: deterministic 5 fragments per YYYY-MM-DD + language
    // Balanced mix: try to pick across Human/Machine & Real/Fake buckets deterministically
    if (mode === "daily") {
      const quizDate = searchParams.get("date") || getTodayUtcDate();
      const seed = `judgegpt-daily:${quizDate}:${lang}`;

      const candidates = await col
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
        .toArray();

      // Partition into 4 quadrants so every Daily Quiz has a rich, fair mix
      const buckets: Record<string, FragmentDoc[]> = {
        human_real: [],
        human_fake: [],
        machine_real: [],
        machine_fake: [],
      };

      for (const doc of candidates) {
        const text = typeof doc.Content === "string" ? doc.Content.trim() : "";
        if (text.length < 40) continue;
        const key = `${doc.Origin === "Human" ? "human" : "machine"}_${doc.IsFake ? "fake" : "real"}`;
        buckets[key].push(doc);
      }

      const pickFrom = (arr: FragmentDoc[], salt: string, n: number): FragmentDoc[] => {
        const sorted = [...arr].sort((a, b) =>
          deterministicScore(`${seed}:${salt}`, a.FragmentID).localeCompare(
            deterministicScore(`${seed}:${salt}`, b.FragmentID)
          )
        );
        return sorted.slice(0, n);
      };

      const selected: FragmentDoc[] = [];
      const seen = new Set<string>();
      const addUnique = (items: FragmentDoc[]) => {
        for (const item of items) {
          if (!seen.has(item.FragmentID)) {
            seen.add(item.FragmentID);
            selected.push(item);
          }
        }
      };

      // Pick up to 2 licensed Human fragments + 2 Machine fragments (50/50 mix once licensed human items exist),
      // falling back cleanly across all eligible candidates so Daily Quiz always returns 5 valid fragments.
      addUnique(pickFrom(buckets.human_real, "hr", 1));
      addUnique(pickFrom(buckets.human_fake, "hf", 1));
      if (selected.length < 2) {
        addUnique(
          pickFrom(
            [...buckets.human_real, ...buckets.human_fake].filter((c) => !seen.has(c.FragmentID)),
            "h_extra",
            2 - selected.length
          )
        );
      }
      addUnique(pickFrom(buckets.machine_real, "mr", 1));
      addUnique(pickFrom(buckets.machine_fake, "mf", 1));
      addUnique(
        pickFrom(
          candidates.filter(
            (c) => !seen.has(c.FragmentID) && typeof c.Content === "string" && c.Content.trim().length >= 40
          ),
          "wild",
          5
        )
      );

      const finalFive = selected
        .slice(0, 5)
        .sort((a, b) =>
          deterministicScore(`${seed}:order`, a.FragmentID).localeCompare(
            deterministicScore(`${seed}:order`, b.FragmentID)
          )
        )
        .map(toPublicFragment);

      return NextResponse.json({
        mode: "daily",
        lang,
        quizDate,
        fragments: finalFive,
      });
    }

    // 3. Random / Category / Endless Practice mode
    const match: Record<string, unknown> = {
      ISOLanguage: lang,
      Content: { $type: "string", $ne: "" },
    };

    if (excludeIds.length > 0) {
      match.FragmentID = { $nin: excludeIds };
    }

    if (category === "headline") {
      match.Format = { $regex: /^headline$/i };
    } else if (category === "article" || category === "short article") {
      match.Format = { $regex: /article/i };
    } else if (category === "tweet") {
      match.Format = { $regex: /tweet/i };
    } else if (category === "fresh") {
      // Pick from the most recently created eligible fragments in this language
      const recent = await col
        .find(withPublicDisplayFilter(match), {
          projection: {
            _id: 0,
            FragmentID: 1,
            Content: 1,
            ISOLanguage: 1,
            Format: 1,
            Category: 1,
            Style: 1,
            CreationDate: 1,
          },
        })
        .sort({ CreationDate: -1 })
        .limit(60)
        .toArray();

      // Shuffle top 60 recent items and take `count`
      for (let i = recent.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [recent[i], recent[j]] = [recent[j], recent[i]];
      }
      return NextResponse.json({
        mode: "random",
        lang,
        category,
        fragments: recent.slice(0, count).map(toPublicFragment),
      });
    } else if (category !== "all" && category !== "") {
      match.$or = [
        { Category: { $regex: category, $options: "i" } },
        { Style: { $regex: category, $options: "i" } },
        { Format: { $regex: category, $options: "i" } },
      ];
    }

    let docs = await col
      .aggregate<FragmentDoc>([
        { $match: withPublicDisplayFilter(match) },
        { $sample: { size: count } },
        {
          $project: {
            _id: 0,
            FragmentID: 1,
            Content: 1,
            ISOLanguage: 1,
            Format: 1,
            Category: 1,
            Style: 1,
            CreationDate: 1,
          },
        },
      ])
      .toArray();

    // Fallback if filter yielded too few fragments (still enforcing public display compliance!)
    if (docs.length === 0 && category !== "all") {
      docs = await col
        .aggregate<FragmentDoc>([
          { $match: withPublicDisplayFilter({ ISOLanguage: lang, Content: { $type: "string", $ne: "" } }) },
          { $sample: { size: count } },
          {
            $project: {
              _id: 0,
              FragmentID: 1,
              Content: 1,
              ISOLanguage: 1,
              Format: 1,
              Category: 1,
              Style: 1,
              CreationDate: 1,
            },
          },
        ])
        .toArray();
    }

    return NextResponse.json({
      mode: "random",
      lang,
      category,
      fragments: docs.map(toPublicFragment),
    });
  } catch (err) {
    console.error("GET /api/fragments error:", err);
    return NextResponse.json(
      { error: "Failed to load news fragments" },
      { status: 500 }
    );
  }
}
