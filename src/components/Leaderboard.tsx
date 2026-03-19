"use client";

import { ScoreBreakdown } from "@/lib/scoring";
import { ROUND_NAMES } from "@/lib/bracket";
import Link from "next/link";

interface Props {
  scores: ScoreBreakdown[];
}

const AI_DISPLAY: Record<string, string> = {
  claude: "Claude",
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  grok: "Grok",
  llama: "Meta",
  deepseek: "DeepSeek",
  perplexity: "Perplexity",
  qwen: "Qwen",
};

const thStyle: React.CSSProperties = {
  padding: "10px 16px",
  fontFamily: "'DM Mono', monospace",
  fontSize: 10,
  letterSpacing: 2,
  textTransform: "uppercase",
  color: "var(--muted)",
  fontWeight: 500,
  textAlign: "left",
  borderBottom: "1px solid var(--border)",
  whiteSpace: "nowrap",
};

const thRightStyle: React.CSSProperties = { ...thStyle, textAlign: "right" };

const tdStyle: React.CSSProperties = {
  padding: "12px 16px",
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 14,
  color: "var(--text)",
  borderBottom: "1px solid var(--border)",
};

const tdRightStyle: React.CSSProperties = { ...tdStyle, textAlign: "right" };

const tdMutedRight: React.CSSProperties = { ...tdRightStyle, color: "var(--muted)", fontFamily: "'DM Mono', monospace", fontSize: 13 };

export default function Leaderboard({ scores }: Props) {
  if (scores.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "64px 0", color: "var(--muted)", fontFamily: "'DM Mono', monospace", fontSize: 13 }}>
        No picks submitted yet.{" "}
        <Link href="/admin" style={{ color: "var(--accent)", textDecoration: "underline" }}>
          Import picks
        </Link>
      </div>
    );
  }

  const maxScore = scores[0]?.total ?? 0;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "var(--surface2)" }}>
            <th style={thStyle}>Rank</th>
            <th style={thStyle}>AI</th>
            <th style={thRightStyle}>Total</th>
            {[1, 2, 3, 4, 5, 6].map((r) => (
              <th key={r} style={thRightStyle}>{ROUND_NAMES[r]}</th>
            ))}
            <th style={thRightStyle}>Correct</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((s, i) => {
            const isLeader = s.total === maxScore && maxScore > 0;
            return (
              <tr
                key={s.ai}
                style={{
                  background: isLeader
                    ? "rgba(245,158,11,0.06)"
                    : i % 2 === 0
                    ? "var(--surface)"
                    : "var(--surface2)",
                }}
              >
                <td style={{ ...tdStyle, fontFamily: "'DM Mono', monospace", fontSize: 13, color: isLeader ? "var(--gold)" : "var(--muted)", fontWeight: 700 }}>
                  {isLeader ? "🏆" : `#${i + 1}`}
                </td>
                <td style={tdStyle}>
                  <Link
                    href={`/bracket/${s.ai}`}
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 600,
                      fontSize: 15,
                      color: isLeader ? "var(--gold)" : "var(--accent)",
                      textDecoration: "none",
                    }}
                  >
                    {AI_DISPLAY[s.ai] ?? s.ai}
                  </Link>
                </td>
                <td style={{ ...tdRightStyle, fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: isLeader ? "var(--gold)" : "var(--text)", letterSpacing: 1 }}>
                  {s.total}
                </td>
                {[1, 2, 3, 4, 5, 6].map((r) => (
                  <td key={r} style={tdMutedRight}>{s.byRound[r] ?? 0}</td>
                ))}
                <td style={tdMutedRight}>{s.correct}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
