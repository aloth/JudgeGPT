import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

function clampPct(raw: string | null, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function buildBlocks(pct: number): boolean[] {
  const filled = Math.round(pct / 10);
  return Array.from({ length: 10 }, (_, i) => i < filled);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const hm = clampPct(searchParams.get("hm"), 80);
  const lf = clampPct(searchParams.get("lf"), 80);
  const avg = Math.round((hm + lf) / 2);
  const n = Math.max(1, Math.min(500, Math.round(Number(searchParams.get("n") || 5) || 5)));
  const streak = Math.max(0, Math.min(99, Math.round(Number(searchParams.get("streak") || 0) || 0)));
  const mode = (searchParams.get("mode") || "Daily Quiz").slice(0, 24);

  const hmBlocks = buildBlocks(hm);
  const lfBlocks = buildBlocks(lf);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0b1724 0%, #0f293a 55%, #155e75 100%)",
          color: "#f8fafc",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #0891b2, #155e75)",
                border: "2px solid #67e8f9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              ⚖
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "32px", fontWeight: 800, letterSpacing: "-0.02em" }}>
                JudgeGPT 2.0
              </span>
              <span style={{ fontSize: "17px", color: "#a5f3fc", letterSpacing: "0.02em" }}>
                Human vs. AI · Real vs. Fake News Challenge
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(165,243,252,0.35)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: "19px",
              fontWeight: 700,
              color: "#cffafe",
            }}
          >
            <span>{mode}</span>
            <span>·</span>
            <span>{n} fragments</span>
          </div>
        </div>

        {/* Center Score Card */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            justifyContent: "space-between",
            gap: "36px",
            background: "rgba(15, 23, 42, 0.72)",
            border: "1px solid rgba(148, 163, 184, 0.28)",
            borderRadius: "28px",
            padding: "40px 44px",
          }}
        >
          {/* Left combined badge */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              minWidth: "260px",
              borderRight: "1px solid rgba(148, 163, 184, 0.24)",
              paddingRight: "36px",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "#67e8f9",
                fontWeight: 700,
              }}
            >
              Combined Score
            </span>
            <span
              style={{
                fontSize: "104px",
                fontWeight: 900,
                lineHeight: 1.02,
                color: "#ffffff",
                marginTop: "8px",
              }}
            >
              {avg}%
            </span>
            {streak > 0 ? (
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  alignItems: "center",
                  background: "rgba(245, 158, 11, 0.18)",
                  border: "1px solid rgba(251, 191, 36, 0.45)",
                  color: "#fde68a",
                  borderRadius: "999px",
                  padding: "6px 16px",
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                🔥 {streak}-Streak
              </div>
            ) : null}
          </div>

          {/* Right bars */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              gap: "28px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: "24px", fontWeight: 700, color: "#e2e8f0" }}>
                  AI vs. Human Detection
                </span>
                <span style={{ fontSize: "30px", fontWeight: 800, color: "#67e8f9" }}>{hm}%</span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {hmBlocks.map((filled, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: "28px",
                      borderRadius: "7px",
                      background: filled ? "#22d3ee" : "rgba(148, 163, 184, 0.22)",
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: "24px", fontWeight: 700, color: "#e2e8f0" }}>
                  Legit vs. Fake News Detection
                </span>
                <span style={{ fontSize: "30px", fontWeight: 800, color: "#34d399" }}>{lf}%</span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {lfBlocks.map((filled, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: "28px",
                      borderRadius: "7px",
                      background: filled ? "#10b981" : "rgba(148, 163, 184, 0.22)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px" }}>
          <span style={{ fontSize: "21px", fontWeight: 700, color: "#ffffff" }}>
            Can you beat my score on these exact fragments? →
          </span>
          <span style={{ fontSize: "18px", color: "#a5f3fc", fontWeight: 600 }}>
            Open Disinformation Research · Frankfurt UAS
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
